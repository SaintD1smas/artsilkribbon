# Linen weave (seamless tile, white with grey alpha) and the line-drawn flowers from the logo
import glob
import numpy as np
from PIL import Image, ImageOps
from scipy.ndimage import gaussian_filter as G, zoom
n=480; p=6; rng=np.random.default_rng(7); y,x=np.mgrid[:n,:n]
wob=lambda s:G(rng.normal(0,1,(n,n)),s,mode='wrap')/G(rng.normal(0,1,(n,n)),s,mode='wrap').std()
u=x+wob((26,5))*.5; v=y+wob((5,26))*.5
warp=.5+.5*np.cos(2*np.pi*u/p); weft=.5+.5*np.cos(2*np.pi*v/p)
over=((x//p+y//p)%2).astype(float); over=G(over,1.1,mode='wrap')
slubx=wob((60,1.6)); sluby=wob((1.6,60))                       # thicker threads here and there
h=over*warp*(1+.22*slubx)+(1-over)*weft*(1+.22*sluby)+.16*slubx+.16*sluby
h=(h-h.min())/(h.max()-h.min()); a=np.clip((1-h)**1.4*255,0,255).astype('uint8')
for name,ink,k in (('linen',(40,60,54),.11),('linen-w',(255,255,255),.10)):   # for light and for dark sections
    t=Image.new('RGB',(n,n),ink); t.putalpha(Image.fromarray((a*k).astype('uint8'))); t.save(f'img/{name}.webp',quality=60,method=6)
im=ImageOps.invert(Image.open(glob.glob('src/*88065651*')[0]).convert('L')).crop((340,100,920,672))
g=zoom(np.asarray(im).astype(float)/255,2.6,order=3); g=np.clip((G(g,1.1)-.33)/.22,0,1)
H,W=g.shape; g[:int(H*.223)]=0; g[:,:int(W*.014)]=0; g[:,int(W*.986):]=0; g[int(H*.915):int(H*.96),:int(W*.1)]=0; g[int(H*.915):int(H*.96),int(W*.89):]=0; g=g[int(H*.21):]   # leave out the logo's circle and lines
m=Image.fromarray((g*255).astype('uint8')); f=Image.new('LA',m.size,255); f.putalpha(m); f.convert('RGBA').save('img/flowers.webp',quality=70,method=6); print(m.size)
