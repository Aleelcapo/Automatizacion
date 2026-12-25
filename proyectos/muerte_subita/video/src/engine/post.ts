// Postproceso: borde blanco tipo sticker, líneas oscuras de detalle, desenfoque de fondo, bloom, viñeta.
import * as THREE from 'three';
import { CHAR_LAYER } from './boxer';

const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

function rt(w: number, h: number, opts: Partial<THREE.RenderTargetOptions> = {}) {
  return new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace, ...opts });
}

export type PostParams = {
  outlinePx: number;     // grosor del borde blanco a 1920 de alto
  focus: number;         // distancia de foco (m)
  blur: number;          // desenfoque máximo de fondo (px a 1920)
  bloom: number;
  vignette: number;
  topDark: number;       // oscurecer la parte de arriba
  inkPx: number;         // grosor línea de detalle
};

export const DEFAULT_POST: PostParams = { outlinePx: 4.5, focus: 5, blur: 10, bloom: 0.35, vignette: 0.55, topDark: 0.7, inkPx: 1.6 };

export class Post {
  W: number; H: number; s: number;
  color: THREE.WebGLRenderTarget; mask: THREE.WebGLRenderTarget; normal: THREE.WebGLRenderTarget;
  half1: THREE.WebGLRenderTarget; half2: THREE.WebGLRenderTarget; bl1: THREE.WebGLRenderTarget; bl2: THREE.WebGLRenderTarget;
  quad: THREE.Mesh; qs = new THREE.Scene(); qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  blurM: THREE.ShaderMaterial; brightM: THREE.ShaderMaterial; finalM: THREE.ShaderMaterial;
  white = new THREE.MeshBasicMaterial({ color: 0xffffff }); black = new THREE.MeshBasicMaterial({ color: 0x000000 });
  normalM = new THREE.MeshNormalMaterial();

  constructor(public renderer: THREE.WebGLRenderer, W: number, H: number) {
    this.W = W; this.H = H; this.s = H / 1920;
    const depthTexture = new THREE.DepthTexture(W, H); depthTexture.type = THREE.UnsignedIntType;
    this.color = rt(W, H, { samples: 4, depthTexture });
    this.mask = rt(W, H, { type: THREE.UnsignedByteType, samples: 4 });
    this.normal = rt(W, H, { type: THREE.UnsignedByteType, depthBuffer: true });
    const hw = Math.ceil(W / 2), hh = Math.ceil(H / 2), qw = Math.ceil(W / 8), qh = Math.ceil(H / 8);
    this.half1 = rt(hw, hh); this.half2 = rt(hw, hh); this.bl1 = rt(qw, qh); this.bl2 = rt(qw, qh);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.qs.add(this.quad);
    this.blurM = new THREE.ShaderMaterial({
      uniforms: { tex: { value: null }, dir: { value: new THREE.Vector2() } }, vertexShader: VS,
      fragmentShader: `uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv;
        void main(){ vec4 c = texture2D(tex, vUv) * 0.2270270270;
          c += texture2D(tex, vUv + dir * 1.3846153846) * 0.3162162162; c += texture2D(tex, vUv - dir * 1.3846153846) * 0.3162162162;
          c += texture2D(tex, vUv + dir * 3.2307692308) * 0.0702702703; c += texture2D(tex, vUv - dir * 3.2307692308) * 0.0702702703;
          gl_FragColor = c; }` });
    this.brightM = new THREE.ShaderMaterial({
      uniforms: { tex: { value: null } }, vertexShader: VS,
      fragmentShader: `uniform sampler2D tex; varying vec2 vUv;
        void main(){ vec3 c = texture2D(tex, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(1.3, 2.4, l), 1.0); }` });
    this.finalM = new THREE.ShaderMaterial({
      uniforms: {
        tColor: { value: null }, tBlur: { value: null }, tBloom: { value: null }, tMask: { value: null }, tNormal: { value: null },
        tDepth: { value: null }, res: { value: new THREE.Vector2(W, H) }, near: { value: 0.1 }, far: { value: 100 },
        focus: { value: 5 }, outlinePx: { value: 4 }, inkPx: { value: 1.5 }, bloom: { value: 0.5 }, vignette: { value: 0.5 }, topDark: { value: 0.6 },
      },
      vertexShader: VS,
      fragmentShader: `
        uniform sampler2D tColor, tBlur, tBloom, tMask, tNormal, tDepth; uniform vec2 res;
        uniform float near, far, focus, outlinePx, inkPx, bloom, vignette, topDark; varying vec2 vUv;
        float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
        vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
        void main(){
          vec3 sharp = texture2D(tColor, vUv).rgb;
          vec3 soft = texture2D(tBlur, vUv).rgb;
          float m = texture2D(tMask, vUv).r;
          float z = lin(texture2D(tDepth, vUv).r);
          float coc = clamp((z - focus) / (focus * 1.6), 0.0, 1.0) * (1.0 - m);
          vec3 c = mix(sharp, soft, smoothstep(0.0, 1.0, coc));
          c += texture2D(tBloom, vUv).rgb * bloom;
          // líneas oscuras de detalle dentro del personaje (bordes de normales)
          vec2 px = 1.0 / res;
          vec3 n0 = texture2D(tNormal, vUv).rgb;
          vec3 nx = texture2D(tNormal, vUv + vec2(inkPx, 0.0) * px).rgb - texture2D(tNormal, vUv - vec2(inkPx, 0.0) * px).rgb;
          vec3 ny = texture2D(tNormal, vUv + vec2(0.0, inkPx) * px).rgb - texture2D(tNormal, vUv - vec2(0.0, inkPx) * px).rgb;
          float e = length(nx) + length(ny);
          float ink = smoothstep(0.55, 1.1, e) * m;
          c = mix(c, c * vec3(0.12, 0.08, 0.1), ink * 0.85);
          // borde blanco tipo sticker: dilatación de la máscara
          float d = 0.0;
          for (int i = 0; i < 24; i++) {
            float a = float(i) / 24.0 * 6.2831853;
            vec2 o = vec2(cos(a), sin(a)) * outlinePx * px;
            d = max(d, texture2D(tMask, vUv + o).r);
            d = max(d, texture2D(tMask, vUv + o * 0.5).r);
          }
          float edge = clamp(d - m, 0.0, 1.0);
          c = mix(c, vec3(0.97, 0.96, 0.93), edge);
          // viñeta y parte de arriba oscura
          vec2 q = vUv - 0.5; float v = 1.0 - vignette * smoothstep(0.35, 0.85, length(q * vec2(1.0, 0.75)));
          float top = 1.0 - topDark * smoothstep(0.62, 1.0, vUv.y);
          c *= v * top;
          // tono: curva suave tipo filmic leve
          c = c / (1.0 + c * 0.18) * 1.12;
          gl_FragColor = vec4(toSRGB(clamp(c, 0.0, 1.0)), 1.0);
        }` });
  }

  pass(mat: THREE.Material, target: THREE.WebGLRenderTarget | null) {
    this.quad.material = mat; this.renderer.setRenderTarget(target); this.renderer.render(this.qs, this.qc);
  }
  blur(src: THREE.WebGLRenderTarget, a: THREE.WebGLRenderTarget, b: THREE.WebGLRenderTarget, radius: number, iters = 2) {
    let cur = src;
    for (let i = 0; i < iters; i++) {
      this.blurM.uniforms.tex.value = cur.texture; this.blurM.uniforms.dir.value.set(radius / a.width, 0); this.pass(this.blurM, a);
      this.blurM.uniforms.tex.value = a.texture; this.blurM.uniforms.dir.value.set(0, radius / a.height); this.pass(this.blurM, b);
      cur = b;
    }
    return b;
  }

  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, p: PostParams) {
    const r = this.renderer;
    r.setRenderTarget(this.color); r.render(scene, cam);
    // máscara con oclusión real: personajes blancos, resto negro, sin puntos/sprites
    const saved = new Map<THREE.Object3D, any>(); const bg = scene.background, fog = scene.fog;
    scene.background = new THREE.Color(0); scene.fog = null;
    scene.traverse((o: any) => {
      if (o.isPoints || o.isSprite || (o.isMesh && o.material?.transparent && !o.layers.isEnabled(CHAR_LAYER))) { saved.set(o, { vis: o.visible }); o.visible = false; return; }
      if (o.isMesh) { saved.set(o, { mat: o.material, vis: o.visible }); o.material = o.layers.isEnabled(CHAR_LAYER) ? this.white : this.black; }
    });
    const sm = r.shadowMap.enabled; r.shadowMap.autoUpdate = false;
    r.setRenderTarget(this.mask); r.render(scene, cam);
    scene.traverse((o: any) => { if (o.isMesh && saved.get(o)?.mat) o.material = this.normalM; });
    r.setRenderTarget(this.normal); r.render(scene, cam);
    saved.forEach((v, o: any) => { if (v.mat) o.material = v.mat; o.visible = v.vis; });
    scene.background = bg; scene.fog = fog; r.shadowMap.autoUpdate = sm;
    // desenfoque (fondo) y bloom
    const blurPx = p.blur * this.s;
    this.blurM.uniforms.tex.value = this.color.texture; this.blurM.uniforms.dir.value.set(0, 0); this.pass(this.blurM, this.half1);
    const blurred = this.blur(this.half1, this.half2, this.half1, Math.max(0.5, blurPx / 4), 2);
    this.brightM.uniforms.tex.value = this.color.texture; this.pass(this.brightM, this.bl1);
    const bloom = this.blur(this.bl1, this.bl2, this.bl1, 2.0, 3);
    const u = this.finalM.uniforms;
    u.tColor.value = this.color.texture; u.tBlur.value = blurred.texture; u.tBloom.value = bloom.texture;
    u.tMask.value = this.mask.texture; u.tNormal.value = this.normal.texture; u.tDepth.value = this.color.depthTexture;
    u.near.value = cam.near; u.far.value = cam.far; u.focus.value = p.focus; u.outlinePx.value = p.outlinePx * this.s;
    u.inkPx.value = p.inkPx * this.s; u.bloom.value = p.bloom; u.vignette.value = p.vignette; u.topDark.value = p.topDark;
    this.pass(this.finalM, null);
  }
}
