from PIL import Image, ImageFilter, ImageEnhance, ImageChops, ImageDraw
import numpy as np, sys
S='/tmp/claude-0/s/620276504981/scratchpad/'
I=S+'img/'; A=S+'assets/'
rng=np.random.default_rng(7)
def grain(im,amt=10):
    a=np.asarray(im).astype(np.float32)
    n=rng.normal(0,amt,(a.shape[0],a.shape[1],1))
    return Image.fromarray(np.clip(a+n,0,255).astype(np.uint8))
def vignette(w,h,strength=0.75,cx=0.5,cy=0.45,power=2.2):
    y,x=np.mgrid[0:h,0:w]
    d=np.sqrt(((x/w-cx)/0.75)**2+((y/h-cy)/0.75)**2)
    return np.clip(1-strength*np.clip(d,0,1.4)**power,0,1)[...,None]
cover=Image.open(I+'p-000.png').convert('RGB')
crop=cover.crop((0,100,1587,940))  # 1587x840
W,H=2400,1350
base=np.zeros((H,W,3),np.float32); base[:]=(23,24,19)
sc=crop.resize((1900,1006),Image.LANCZOS)
a=np.asarray(sc).astype(np.float32)
# feather mask
mh,mw=a.shape[:2]
y,x=np.mgrid[0:mh,0:mw]
fx=np.clip(np.minimum(x,mw-1-x)/160,0,1); fy=np.clip((mh-1-y)/260,0,1)
m=(fx*fy)[...,None]**1.3
ox=250
base[0:mh,ox:ox+mw]=base[0:mh,ox:ox+mw]*(1-m)+a*m
# warm grade
base=base*vignette(W,H,0.55,0.5,0.38)
img=Image.fromarray(np.clip(base,0,255).astype(np.uint8))
img=ImageEnhance.Contrast(img).enhance(1.06)
img=grain(img,7)
img.save(A+'room.jpg',quality=90)
# dark version: lamp-only glow
d=np.asarray(img).astype(np.float32)
lamp=(ox+549*1900/1587, (150-100)*1006/840)
yy,xx=np.mgrid[0:H,0:W]
r=np.sqrt((xx-lamp[0])**2+((yy-lamp[1])*1.3)**2)
glow=np.clip(1-r/700,0,1)**2
k=(0.13+0.75*glow)[...,None]
Image.fromarray(np.clip(d*k,0,255).astype(np.uint8)).save(A+'room_dark.jpg',quality=90)
# wordmark from cover
wm=cover.crop((340,925,1230,1135)).convert('RGB')
g=np.asarray(wm).astype(np.float32)
lum=g.mean(axis=2)
alpha=np.clip((lum-120)/(200-120),0,1)
out=np.zeros((g.shape[0],g.shape[1],4),np.uint8)
out[...,0]=240;out[...,1]=231;out[...,2]=213;out[...,3]=(alpha*255).astype(np.uint8)
wmi=Image.fromarray(out)
bb=wmi.getbbox(); wmi=wmi.crop(bb)
wmi=wmi.resize((wmi.width*2,wmi.height*2),Image.LANCZOS)
wmi.save(A+'wordmark.png'); print('wordmark',wmi.size)
# screenshots upscale
for src,dst,f in [('p-011.png','desktop.png',2),('p-012.png','mobile.png',2),('p-008.png','order.png',2),('p-009.png','code_liquid.png',1),('p-010.png','code_css.png',1),('p-001.png','desktop_hero.png',2)]:
    im=Image.open(I+src).convert('RGB'); im=im.resize((im.width*f,im.height*f),Image.LANCZOS)
    im=im.filter(ImageFilter.UnsharpMask(1.2,40,2)) if f>1 else im
    im.save(A+dst); print(dst,im.size)
# textures
def tex(col,w=1600,h=900,amt=6,vig=0.45,glowc=None):
    a=np.zeros((h,w,3),np.float32); a[:]=col
    if glowc is not None:
        yy,xx=np.mgrid[0:h,0:w]
        r=np.sqrt((xx-glowc[0]*w)**2+((yy-glowc[1]*h)*1.4)**2)
        gl=np.clip(1-r/(0.75*w),0,1)**2
        a=a+gl[...,None]*np.array([70,48,22])
    a=a*vignette(w,h,vig,0.5,0.5)
    # subtle fibre streaks
    n=rng.normal(0,1,(h,w)); n=Image.fromarray(((n-n.min())/(n.max()-n.min())*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    a=a+ (np.asarray(n).astype(np.float32)[...,None]-128)*amt/40
    return grain(Image.fromarray(np.clip(a,0,255).astype(np.uint8)),amt)
tex((23,24,19),glowc=(0.78,0.05)).save(A+'bg_dark.jpg',quality=90)
tex((26,40,33),glowc=(0.2,0.0)).save(A+'bg_green.jpg',quality=90)
tex((240,231,213),amt=5,vig=0.18).save(A+'paper.jpg',quality=90)
# left-dark gradient overlay (PNG with alpha) for text legibility
w,h=1600,900
g=np.zeros((h,w,4),np.uint8); g[...,0]=18;g[...,1]=19;g[...,2]=15
xs=np.linspace(0,1,w)
al=np.clip(1.05-xs*1.25,0,1)**1.1*240
g[...,3]=al[None,:].astype(np.uint8)
Image.fromarray(g).save(A+'grad_left.png')
g2=np.zeros((h,w,4),np.uint8); g2[...,0]=18;g2[...,1]=19;g2[...,2]=15
ys=np.linspace(0,1,h)
g2[...,3]=(np.clip((ys-0.35)/0.55,0,1)**1.2*235)[:,None].astype(np.uint8)
Image.fromarray(g2).save(A+'grad_bottom.png')
