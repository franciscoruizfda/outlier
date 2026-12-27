import numpy as np,cv2,json,subprocess,re,unicodedata,sys,os,math
from PIL import Image
from txt import render as rtxt,pos
from edl import SEGS
FPS=24000/1001; W,H=1080,1920
C=json.load(open('an/cortes.json'))
def norm(s): return re.sub(r'[^a-z0-9ñ]','',unicodedata.normalize('NFKD',s.lower().replace('ñ','n')).encode('ascii','ignore').decode())
# ---------- curvas medidas en la refe ----------
PUNCH=[83.7,85.4,89.6,92.8,94.9,96.3,97.3,98.1,98.7,99.1,99.5,99.7,99.9,100]       # cada 2 cuadros, al entrar a cara despues de b-roll
OUTZ=[100,97.7,93.7,89.3,86.6,85.2,84.4,84.0,83.7,83.5,83.4,83.3]                 # cada 2 cuadros, antes de pasar a b-roll
HOOK=[139.9,139.7,139.5,139.1,138.7,137.9,137.0,135.6,132.4,128.4,119.0,109.8,107.3,105.1,103.7,102.5,101.7,101.2,100.7,100.4,100.2,100.1,100.0]  # por cuadro
SKY=[202,198,184,161,134,109,91,75,62,53,45,36,32,26,21,17,13,9,7,6,4,2,0,-2,-3,-3,-5,-4,-6,-6,-5,-5,-5,-5,-4,-4,-3,-3,-3,-3,-2,-2,-2,-2]  # dy cada 2 cuadros
SKS=[105.3,105.1,104.9,104.7,104.5,104.2,104.0,103.7,103.4,103.2,102.9,102.6,102.4,102.1,101.8,101.6,101.3,101.1,100.8,100.6,100.4,100.1,99.9,99.7,99.4,99.2,99.0,98.8,98.6,98.4,98.3,98.1,97.9,97.8,97.6,97.5,97.3,97.2,97.1,97.0,96.9,96.8,96.7,96.7]
def samp(L,step,f,tail=None):
    x=f/step
    if x>=len(L)-1: return L[-1]+(0 if tail is None else tail*(f-step*(len(L)-1)))
    i=int(x);a=x-i;return L[i]*(1-a)+L[i+1]*a
# ---------- linea de tiempo ----------
segs=[];t0=0
for k,(S,c) in enumerate(zip(SEGS,C)):
    n=int(round((c['sal']-c['ent'])*FPS)); segs.append(dict(k=k,src=S[0],ent=c['ent'],n=n,f0=t0,B=S[3],blocks=S[4],broll=S[5],centro=len(S)>6 and S[6]=='centro',w=c['w'])); t0+=n
TOT=t0
# palabras -> cuadro absoluto, alineando el texto de los bloques con lo reconocido
for s in segs:
    rec=[(norm(w),s['f0']+int(round((t+0.06)*FPS))) for t,w in s['w']]
    words=[(bi,li,wi,wd) for bi,b in enumerate(s['blocks']) for li,(ty,tx) in enumerate(b) for wi,wd in enumerate(tx.split())]
    j=0;times=[]
    for bi,li,wi,wd in words:
        m=None
        for q in range(j,min(j+4,len(rec))):
            if rec[q][0]==norm(wd) or (len(norm(wd))>3 and rec[q][0][:4]==norm(wd)[:4]): m=q;break
        if m is not None: times.append(rec[m][1]); j=m+1
        else: times.append(None)
    for i in range(len(times)):  # interpolar faltantes
        if times[i] is None:
            prev=next((times[q] for q in range(i-1,-1,-1) if times[q] is not None),s['f0'])
            times[i]=prev+3
    s['wt']={(bi,li,wi):tt for (bi,li,wi,_),tt in zip(words,times)}
    miss=[wd for (b,l,w,wd),tt in zip(words,times) if tt is None]
# brolls: rango absoluto
for s in segs:
    br=s['broll'];s['br']=None
    if br:
        f,a,b=br; rec=[(norm(w),t) for t,w in s['w']]
        fa=s['f0'] if a is None else s['f0']+int(round(next(t for w,t in rec if w.startswith(norm(a)))*FPS))
        fb=s['f0']+s['n'] if b is None else s['f0']+s['n']  # hasta el final del segmento
        if b and b!='cansado' and b!='persona': pass
        if b=='persona': fb=s['f0']+int(round((next(t for w,t in rec if w.startswith('persona'))+0.45)*FPS))
        s['br']=(f,fa,fb)
def isbr(f):
    for s in segs:
        if s['br'] and s['br'][1]<=f<s['br'][2]: return s['br']
    return None
# ---------- textos ----------
SM=dict(w='Regular',s=64,tr=-88)
def wfit(t,w,tr,target,lo,hi):
    _,_,ww=pos(t,w,100,tr); return max(lo,min(hi,int(target/ww*100)))
LAY={}
def layout(s,bi):
    key=(s['k'],bi)
    if key in LAY: return LAY[key]
    lines=s['blocks'][bi]; base=1209; out=[]; prev=None; kw=640
    for li,(ty,tx) in enumerate(lines):
        if ty=='S': w,sz,tr,col='Regular',64,-88,(255,255,255)
        elif ty=='K': w,tr,col='Bold',-88,(255,255,255); sz=wfit(tx,w,tr,640,90,150)
        elif ty=='C': w,tr,col='Bold',-84,(255,255,255); sz=wfit(tx,w,tr,min(kw,720),70,115)
        else: w,tr,col='Bold',-88,(22,255,231); sz=wfit(tx,w,tr,860,110,160)
        if prev is None: y=base if ty=='S' else base+int(.76*sz)-64
        elif ty=='S': y=prev+56
        elif ty in 'KE': y=prev+int(.76*sz)
        else: y=prev+int(.93*sz)+6
        pad=30; f,P,ww=pos(tx,w,sz,tr)
        full=rtxt(tx,w,sz,tr,pad)
        cols=np.where(full.max(0)>40)[0]; ink0,ink1=cols[0],cols[-1]
        if ty=='K': kw=ink1-ink0
        x0=(540-(ink0+ink1)/2) if (s['centro'] or ty=='E') else 110-ink0
        if ty=='E' or (s['centro']): pass
        # palabras
        ws=[];ci=0
        for wi,wd in enumerate(tx.split()):
            ci=tx.index(wd,ci); a=int(pad+P[ci]-4); e=int(pad+(P[ci+len(wd)] if ci+len(wd)<len(P) else ww)+6); ci+=len(wd)
            m=np.zeros_like(full); m[:,a:e]=full[:,a:e]; ws.append((wi,m))
        top=y-int(pad+1.1*sz)
        out.append(dict(ty=ty,col=col,x0=int(round(x0)),top=top,full=full,ws=ws,li=li))
        prev=y
    # centrar bloque entero si es 'centro': cada linea centrada (ya)
    LAY[key]=out;return out
for s in segs: s.setdefault('k',s['k'])
def blocks_at(f):
    res=[]
    allb=[(s,bi,min(s['wt'][(bi,li,wi)] for li,(ty,tx) in enumerate(b) for wi,_ in enumerate(tx.split()))) for s in segs for bi,b in enumerate(s['blocks'])]
    for i,(s,bi,st) in enumerate(allb):
        en=allb[i+1][2] if i+1<len(allb) else TOT+99
        if st<=f<en: res.append((s,bi,st,en))
    return res
def blur(a,sg):
    return cv2.GaussianBlur(a,(0,0),sg) if sg>0.3 else a
def comp_text(img,f):
    acc=np.zeros((H,W),np.float32); colimg=None; shadow=np.zeros((H,W),np.float32)
    layers=[]
    for s,bi,st,en in blocks_at(f):
        fo=1.0 if en-f>2 else max(0,(en-f)/3)
        for L in layout(s,bi):
            if L['ty']=='S':
                for wi,m in L['ws']:
                    tw=s['wt'][(bi,L['li'],wi)]; p=f-tw
                    if p<0: continue
                    a=min(1,(p+1)/9)*fo; dx=120*math.exp(-p/12); sg=8*max(0,1-p/9)
                    layers.append((m,L['x0']+dx,L['top'],a,sg,L['col']))
            else:
                tw=min(s['wt'][(bi,L['li'],wi)] for wi,_ in L['ws']); p=f-tw
                if p<0: continue
                a=min(1,(p+1)/3)*fo; dy=90*math.exp(-p/1.4); sg=8*max(0,1-p/4)
                layers.append((L['full'],L['x0'],L['top']+dy,a,sg,L['col']))
    out=img.astype(np.float32)
    for m,x,y,a,sg,col in layers:
        mm=blur(m.astype(np.float32)/255,sg)
        M=np.float32([[1,0,x],[0,1,y]]); A=cv2.warpAffine(mm,M,(W,H))*a
        sh=cv2.GaussianBlur(A,(0,0),7)*0.35
        out*=(1-sh[...,None])
        out=out*(1-A[...,None])+np.array(col,np.float32)*A[...,None]
    return np.clip(out,0,255).astype(np.uint8)
# ---------- b-roll ----------
CUT={}
def cutout(n):
    if n not in CUT:
        import os; im=Image.open(f'sk/cut/{n}.png' if os.path.exists(f'sk/cut/{n}.png.ok') else f'sk/cut1k/{n}.png').convert('RGBA'); s=W/im.width*1.06
        CUT[n]=(np.asarray(im).astype(np.float32),s)
    return CUT[n]
YY,XX=np.mgrid[0:H,0:W].astype(np.float32)
TOP=np.array([20,36,72],np.float32);MID=np.array([70,90,135],np.float32);BOT=np.array([196,203,220],np.float32)
def bg(f):
    t=np.clip(YY/H,0,1)[...,None]
    g=np.where(t<.45,TOP+(MID-TOP)*(t/.45),MID+(BOT-MID)*((t-.45)/.55))
    ph=f/FPS
    for cx,cy,r,k,sp in((300,350,420,.55,.35),(800,700,520,-.35,.22)):
        x=cx+180*math.sin(ph*sp*2.1);y=cy+140*math.cos(ph*sp*1.7)
        d=np.exp(-((XX-x)**2+(YY-y)**2)/(2*r*r))[...,None]
        g=g*(1-d*k) if k>0 else g+(255-g)*d*(-k)
    return g
def broll_frame(n,p):
    rgba,s0=cutout(n); sc=s0*samp(SKS,2,p,-0.0025)/100; dy=samp(SKY,2,p)
    h,w=rgba.shape[:2]
    M=np.float32([[sc,0,W/2-sc*w/2],[0,sc,H/2-sc*h/2+dy]])
    im=cv2.warpAffine(rgba,M,(W,H),flags=cv2.INTER_AREA,borderValue=(0,0,0,0))
    a=im[...,3:4]/255; return np.clip(bg(p)*(1-a)+im[...,:3]*a,0,255).astype(np.uint8)
# ---------- color ----------
LUT=np.stack([np.clip(np.arange(256)*a+b,0,255) for a,b in ((0.96,9),(1.02,-3),(0.97,8))],1).astype(np.uint8)  # R,G,B
def grade(im): return np.stack([LUT[im[...,c],c] for c in range(3)],-1)
# ---------- cara ----------
CX={}
def face_x(fr,src): return fr.shape[1]*CX.get(src,0.5)
def zoom_at(s,f):
    """factor relativo para el cuadro absoluto f (talking)"""
    if s['k']==0:
        return samp(HOOK,1,f-s['f0'])/100
    z=1.0
    # inicio de tramo de cara
    st=s['f0']
    if s['br'] and s['br'][2]<=f: st=s['br'][2]
    prevbr = isbr(st-1) is not None
    if prevbr or (s['k']>0 and segs[s['k']-1]['src']!=s['src']): z=samp(PUNCH,2,f-st)/100*(1/0.837)*0.837 if False else samp(PUNCH,2,f-st)/100
    # fin de tramo antes de b-roll
    nxt=s['br'][1] if (s['br'] and s['br'][1]>f) else (s['f0']+s['n'])
    if isbr(nxt) is not None and nxt-f<=22: z*=samp(OUTZ,2,22-(nxt-f))/100
    return z
def render_seg(k):
    s=segs[k]; src=s['src']; DS=1440
    cmd=['ffmpeg','-v','error','-ss',str(s['ent']),'-i',f'in/{src}.mp4','-frames:v',str(s['n']),'-vf',f'fps={FPS},scale={DS}:{int(DS*16/9)}','-pix_fmt','rgb24','-f','rawvideo','-']
    p=subprocess.Popen(cmd,stdout=subprocess.PIPE); sz=DS*int(DS*16/9)*3
    enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24000/1001','-i','-','-c:v','libx264','-crf','17','-preset','fast','-pix_fmt','yuv420p',f'tmp/s{k:02d}.mp4'],stdin=subprocess.PIPE)
    cx=None
    for i in range(s['n']):
        b=p.stdout.read(sz)
        if len(b)<sz: b=last
        last=b; f=s['f0']+i
        fr=np.frombuffer(b,np.uint8).reshape(int(DS*16/9),DS,3)
        br=isbr(f)
        if br: out=broll_frame(br[0],f-br[1])
        else:
            if cx is None: cx=face_x(fr,src)
            def warp(z):
                sc=W/DS*s['B']*z; hw=W/2/sc; hh=H/2/sc
                x=min(max(cx,hw),DS-hw); y=min(max(DS*16/9/2,hh),DS*16/9-hh)
                M=np.float32([[sc,0,W/2-sc*x],[0,sc,H/2-sc*y]]); return cv2.warpAffine(fr,M,(W,H),flags=cv2.INTER_AREA if sc<1 else cv2.INTER_LINEAR)
            z=zoom_at(s,f)
            if s['k']==0 and 6<=i<=13:
                zs=[zoom_at(s,f+d) for d in (-.4,-.2,0,.2,.4)]; out=np.mean([warp(q).astype(np.float32) for q in zs],0).astype(np.uint8)
            else: out=warp(z)
            out=grade(out)
        out=comp_text(out,f)
        enc.stdin.write(out.tobytes())
    enc.stdin.close(); enc.wait(); p.kill()
    return k
if __name__=='__main__':
    os.makedirs('tmp',exist_ok=True)
    ks=[int(a) for a in sys.argv[1:]] or range(len(segs))
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as e:
        for k in e.map(render_seg,ks): print('seg',k,'ok',flush=True)
