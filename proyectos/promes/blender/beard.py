# Pinta barba corta + bigote sobre la textura de piel MakeHuman (CC0) -> tex/promes_skin.png
import numpy as np, sys
from PIL import Image, ImageFilter
SRC='/root/.config/blender/4.2/extensions/.user/user_default/mpfb/data/skins/young_african_male/young_darkskinned_male_diffuse.png'
def paint(out, strength=0.97, cy=1057, mx=1867):
    im=np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
    H,W,_=im.shape
    y,x=np.mgrid[0:H,0:W].astype(np.float32)
    d=np.abs(y-cy)
    xb=1893-140*np.clip(d/285,0,1)**1.6
    jaw=(x>xb)&(d<265)&(x>1740)
    # anillo alrededor de la boca (bigote + perilla)
    r=np.sqrt(((x-mx)/34)**2+((y-cy)/52)**2)
    ring=(r>1.0)&(r<1.75)&(x>1818)
    m=(jaw|ring).astype(np.float32)
    lips=(r<1.0)
    m[lips]=0
    mi=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7))
    m=np.asarray(mi).astype(np.float32)/255
    rng=np.random.default_rng(3)
    n=rng.random((H,W)).astype(np.float32)
    ni=Image.fromarray((n*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    n=np.asarray(ni).astype(np.float32)/255
    dark=np.array([8,5,4],np.float32)
    a=(m*strength*(0.75+0.5*n))[...,None].clip(0,1)
    bg=np.all(np.abs(im-im[5,5])<6,axis=2)[...,None]
    o=im*(1-a)+dark*a
    Image.fromarray(o.clip(0,255).astype(np.uint8)).save(out)
paint(sys.argv[1] if len(sys.argv)>1 else 'tex/promes_skin.png')
