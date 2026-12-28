# Ritar testappens ikoner (testapp/ och android/app/src/prov/res) ur den skarpa appens. Kör från repots rot: python3 tools/testikoner.py
from PIL import Image,ImageDraw,ImageFont
import numpy as np,os,glob
font=glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True) or glob.glob('/usr/share/fonts/**/*Bold*.ttf',recursive=True)
def go(src,dst,mask=False,band=True):
    S=Image.open(src); size=S.size[0]; im=S.convert('RGBA').resize((1024,1024),Image.LANCZOS)
    a=np.array(im).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
    m=(b>r+20); out=a.copy(); L=(r+g+b)/3
    out[...,0]=np.where(m,np.clip(b*.85,0,255),r); out[...,1]=np.where(m,g*.45,g); out[...,2]=np.where(m,np.clip(b*1.15,0,255),b)
    im=Image.fromarray(out.astype('uint8'),'RGBA')
    if band:
        t,h=(660,150) if mask else (740,200)
        layer=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(layer); d.rectangle([0,t,1024,t+h],fill=(255,210,63,255))
        f=ImageFont.truetype(font[0],int(h*.8)); d.text((512,t+h/2),'TEST',font=f,fill=(27,27,27,255),anchor='mm')
        al=np.array(im)[...,3]; l=np.array(layer); l[...,3]=np.minimum(l[...,3],al); im=Image.alpha_composite(im,Image.fromarray(l,'RGBA'))
    im=im.resize((size,size),Image.LANCZOS)
    if S.mode!='RGBA': im=im.convert('RGB')
    os.makedirs(os.path.dirname(dst),exist_ok=True); im.save(dst)
for f in ['icon-192','icon-512','apple-touch-icon','favicon-32']: go(f+'.png','testapp/'+f+'.png')
go('icon-maskable-512.png','testapp/icon-maskable-512.png',True)
R='android/app/src/main/res/';P='android/app/src/prov/res/'
for f in glob.glob(R+'mipmap-*/*.png'): go(f,f.replace(R,P))
go(R+'drawable-xxhdpi/ic_launcher_background.png',P+'drawable-xxhdpi/ic_launcher_background.png',True)
go(R+'drawable-xxhdpi/splash.png',P+'drawable-xxhdpi/splash.png')
