# Turns src/ originals into img/*.webp used by index.html
import glob
from PIL import Image, ImageOps, ImageFilter
def op(i): return ImageOps.exif_transpose(Image.open(glob.glob(f'src/*{i}*')[0])).convert('RGB')
def save(im,n,m=1000,q=80): im.thumbnail((m,m),Image.LANCZOS); im.save(f'img/{n}.webp',quality=q,method=6)
names=dict(b_white=7853017304,b_white2=7927869963,b_red=7786257942,b_anem=7834187007,b_anem2=8228751455,b_plum=7870656938,b_plum2=7853032078,
b_yellow=7918608159,b_pink=6334433452,b_pink2=7918643951,b_pastel=2236943048,
p_lav=3127140467,p_lily=8328598604,p_teal=3464307463,p_silver=3127142615,p_blue=3376815699,p_gold=3394386208,
c_daisy=8953663431,c_iris=8851139992,c_iris2=8898720161,c_sun=8884587412,c_muguet=6409247329,c_pansy=6361138472,c_peony=7971263187,c_roses=6999796600,c_roses2=7047772315,
c_cardinal=8855835139,c_red=6295392042,c_lilac=6447455001,c_lilac2=6447453589,c_basket=8937439618,c_basket2=8937450928,c_bee=7305702433,c_pink=3521708306,c_cat=8029874271,
k_family=7820825043,k_mom=7938829053,k_fox=7030620296,k_ball=7141955047,v_detail=5155633468,v_hydr=5203859307)
for n,i in names.items(): save(op(i),n)
save(op(5203880945),'v_town',1588,82)
# left half of a listing photo = embroidery, right half = the real bouquet
im=op(3164294988); w,h=im.size; save(im.crop((int(w*.012),int(h*.02),int(w*.49),int(h*.98))),'b_blue')
im=op(7926577799); w,h=im.size; save(im.crop((int(w*.2),int(h*.08),int(w*.8),int(h*.88))),'b_dusty')
for n,i in dict(x1=2059359215,x2=1975534329,x3=2836878551).items():
    im=op(i); w,h=im.size; print(n,w,h)
    save(im.crop((0,0,w//2-3,h)),n+'a'); save(im.crop((w//2+3,0,w,h)),n+'b')
# logo: black line art -> white with transparency
g=ImageOps.invert(op(88065651).convert('L')); l=Image.new('RGBA',g.size,(255,255,255,0)); l.putalpha(g)
l.crop((20,120,1240,1170)).resize((610,525),Image.LANCZOS).save('img/logo.png',optimize=True)


# category tiles, 4:5, cropped inside the hoop or mount
def tile(i,n,cx,cy,k):   # centre and height as shares of the photo
    im=op(i); w,h=im.size; hh=h*k; ww=hh*.8; x=min(max(cx*w-ww/2,0),w-ww); y=min(max(cy*h-hh/2,0),h-hh)
    im.crop((int(x),int(y),int(x+ww),int(y+hh))).resize((880,1100),Image.LANCZOS).save(f'img/{n}.webp',quality=84,method=6)
tile(8394159553,'t_bouquets',.5,.5,.93)
tile(8328598604,'t_pendants',.45,.36,.7)
tile(6447453589,'t_cards',.5,.5,1)
tile(7938829053,'t_children',.42,.5,1)
tile(5155633468,'t_pictures',.34,.5,1)
# small copies for the shop grid
import os
os.makedirs('img/s',exist_ok=True)
for f in glob.glob('img/[bcpk]_*.webp'):
    im=Image.open(f); s=640/min(im.size)
    if s<1: im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    im.save('img/s/'+os.path.basename(f),quality=80,method=6)
