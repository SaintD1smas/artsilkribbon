# Natalia's portrait: enlarge, clean noise, soften and darken the street behind her. Her face is not redrawn.
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, median_filter
K=3
src=Image.open('src/portrait.jpg').convert('RGB'); W=src.width*K; H=src.height*K
yc=np.asarray(src.convert('YCbCr')).astype(float)
yc[...,1:]=np.stack([G(yc[...,i],1.2) for i in (1,2)],-1)              # colour noise only
yc[...,0]=G(yc[...,0],.45)
im=Image.fromarray(np.clip(yc,0,255).astype('uint8'),'YCbCr').convert('RGB').resize((W,H),Image.LANCZOS)
a=np.asarray(im).astype(float)
L=a.mean(-1); d=.55*(L-G(L,3)); a+=np.clip(d,-12,12)[...,None]
M=np.asarray(Image.open('src/portrait-mask.png').convert('L').resize((W,H),Image.BICUBIC)).astype(float)/255
P=np.asarray(Image.open('src/portrait-person.png').convert('L').resize((W,H),Image.BICUBIC)).astype(float)/255
M*=np.clip(G(P,3)*2.2,0,1)
M[:112*K,296*K:345*K]*=np.clip((np.arange(112*K)[:,None]-(98*K+(np.arange(49*K)/K-7)*.28*K))/(4*K),0,1)   # leaf behind her hair
M=np.clip((G(M,2.2)-.32)/.6,0,1)
inv=1-np.clip(M*1.3,0,1); s=16; bg=np.stack([G(a[...,i]*inv,s)/(G(inv,s)+1e-3) for i in range(3)],-1)
tint=np.array([20,49,43.]); bg=bg*.55*.8+tint*.35
out=a*M[...,None]+bg*(1-M[...,None])
out=255*(np.clip(out,0,255)/255)**.92
rng=np.random.default_rng(4); out+=G(rng.normal(0,1,(H,W)),.7)[...,None]*4.5
out=Image.fromarray(np.clip(out,0,255).astype('uint8'))
c=lambda x0,y0,x1,y1:out.crop((x0*K,y0*K,x1*K,y1*K))
c(96,44,496,524).save('img/natalia.webp',quality=90,method=6)
c(20,20,620,637).save('img/natalia2.webp',quality=88,method=6)
