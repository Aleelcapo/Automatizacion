// Materiales cel-shading tipo cómic: 3-4 tonos, brillo suave y luz de borde.
import * as THREE from 'three';

let _grad: THREE.DataTexture | null = null;
export function gradientMap() {
  if (_grad) return _grad;
  // 4 tonos: sombra, media sombra, luz, luz plena
  const tones = [70, 135, 200, 255];
  const data = new Uint8Array(tones.length * 4);
  tones.forEach((t, i) => data.set([t, t, t, 255], i * 4));
  _grad = new THREE.DataTexture(data, tones.length, 1, THREE.RGBAFormat);
  _grad.minFilter = _grad.magFilter = THREE.NearestFilter;
  _grad.needsUpdate = true;
  return _grad;
}

export type ToonOpts = {
  color?: THREE.ColorRepresentation;
  map?: THREE.Texture | null;
  spec?: number;      // intensidad del brillo especular suave (piel, guantes)
  shininess?: number;
  rim?: number;       // luz de borde
  rimColor?: THREE.ColorRepresentation;
  shadeTint?: THREE.ColorRepresentation; // color de las sombras (cálido/frío)
  alphaTest?: number;
  emissive?: THREE.ColorRepresentation;
};

export function toonMaterial(o: ToonOpts = {}) {
  const m = new THREE.MeshToonMaterial({
    color: o.color ?? 0xffffff,
    map: o.map ?? null,
    gradientMap: gradientMap(),
    alphaTest: o.alphaTest ?? 0,
    transparent: false,
    emissive: o.emissive ?? 0x000000,
  });
  const spec = o.spec ?? 0, shin = o.shininess ?? 30, rim = o.rim ?? 0.35;
  const rimColor = new THREE.Color(o.rimColor ?? 0xffe2c0);
  const shadeTint = new THREE.Color(o.shadeTint ?? 0x6a4a5a);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSpec = { value: spec };
    sh.uniforms.uShin = { value: shin };
    sh.uniforms.uRim = { value: rim };
    sh.uniforms.uRimColor = { value: rimColor };
    sh.uniforms.uShade = { value: shadeTint };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uSpec; uniform float uShin; uniform float uRim; uniform vec3 uRimColor; uniform vec3 uShade;`)
      .replace('#include <opaque_fragment>', `
{
  vec3 N = normalize(normal);
  vec3 Vd = normalize(vViewPosition);
  // sombras teñidas (no negras): mezclar con color de sombra donde hay poca luz
  float lum = dot(outgoingLight, vec3(0.299, 0.587, 0.114));
  float base = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)) + 1e-3;
  float lit = clamp(lum / base, 0.0, 1.5);
  outgoingLight = mix(outgoingLight, outgoingLight * uShade * 1.6, smoothstep(0.75, 0.25, lit) * 0.55);
  // brillo suave tipo figura de acción (banda), con la primera luz direccional
  #if NUM_DIR_LIGHTS > 0
    vec3 L = directionalLights[0].direction;
    vec3 H = normalize(L + Vd);
    float s = pow(max(dot(N, H), 0.0), uShin);
    s = smoothstep(0.35, 0.6, s);
    outgoingLight += uSpec * s * directionalLights[0].color * 0.35;
  #endif
  // luz de borde (recorte de silueta)
  float f = 1.0 - max(dot(N, Vd), 0.0);
  float r = smoothstep(0.62, 0.8, f);
  outgoingLight += uRim * r * uRimColor;
}
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `toon-${spec}-${shin}-${rim}`;
  return m;
}
