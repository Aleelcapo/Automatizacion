"""Rellena los bordes del color proyectado y hace crecer las hebras de pelo. Uso: python blender_prepara.py carpeta"""
import sys,numpy as np
from scipy.spatial import cKDTree as KD
from scipy.ndimage import distance_transform_edt as dt,binary_erosion
from skimage.io import imread,imsave
D=sys.argv[1]+'/';f=lambda n,t='f4':np.fromfile(D+n,t).reshape(-1,3);R=np.random.default_rng(3);un=lambda v:v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-9)
for q in('cris','garna'):
    for i in range(6):
        im=imread(D+f'{q}{i}.png');m=binary_erosion(im[...,3]>250,iterations=2);ix=dt(~m,return_distances=False,return_indices=True);imsave(D+f'{q}{i}_c.png',im[ix[0],ix[1]][...,:3],check_contrast=False)
    r=f(q+'2.rep').astype('f8');p=f(q+'2.pos').astype('f8');I=f(q+'2.ix','u4').astype(int)
    M=np.linalg.lstsq(np.c_[r,np.ones(len(r))],p,rcond=None)[0];mapa=lambda x:np.c_[x,np.ones(len(x))]@M
    fn=np.cross(r[I[:,1]]-r[I[:,0]],r[I[:,2]]-r[I[:,0]]);n=np.zeros_like(r);[np.add.at(n,I[:,k],fn) for k in range(3)];n=un(n)
    T=KD(r);_,V=T.query(r,k=40,workers=4);N=n[V];C=np.einsum('ijk,ijl->ikl',N,N);eje=np.linalg.eigh(C)[1][:,:,0]      # a lo largo del mechón casi no cambia la normal
    c=np.array([0,1.715,-.014]);rad=un((r-c)*[1,1,1]);arriba=r[:,1]>1.742 if q=='cris' else r[:,1]>1.722
    campo=(rad+np.array([0,.25,.35])) if q=='cris' else (rad*.5+np.array([.25,-.25,.55])*np.ones_like(rad)+np.c_[np.sign(r[:,0])*.35,np.zeros((len(r),2))])
    campo[~arriba]=rad[~arriba]*.3+np.array([0,-1,-.35]);eje*=np.sign((eje*campo).sum(1,keepdims=True)+1e-9);eje[~arriba]=campo[~arriba];eje=un(eje+.35*un(campo))
    a=np.linalg.norm(fn,axis=1);H=[]
    for cual,nh,l0,l1,ab in((1,52000,.010,.021,.16),(0,30000,.0025,.0050,.30)) if q=='cris' else ((1,52000,.014,.030,.14),(0,30000,.005,.010,.28)):
        w=a*(arriba[I[:,0]]==bool(cual));t=R.choice(len(I),nh,p=w/w.sum());u=R.random((nh,2));u=np.where(u.sum(1,keepdims=True)>1,1-u,u);A,B,G=(r[I[t,k]] for k in range(3));x=A+u[:,:1]*(B-A)+u[:,1:]*(G-A);x-=.0012*n[I[t,0]]
        K=7;L=R.uniform(l0,l1,nh)[:,None]/(K-1);P=[x];d0=R.normal(size=(nh,3))*.16
        for k in range(1,K):
            _,v=T.query(x,workers=4);d=un(eje[v]+ab*n[v]*(1+k*.25)+d0*(.4+k*.18));x=x+d*L;P.append(x)
        H.append(np.stack(P,1))
    H=np.concatenate(H);np.save(D+q+'_pelo.npy',mapa(H.reshape(-1,3)).reshape(H.shape).astype('f4'));print(q,H.shape)
