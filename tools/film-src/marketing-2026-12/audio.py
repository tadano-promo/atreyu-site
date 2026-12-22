import numpy as np
from scipy.signal import fftconvolve,butter,sosfilt
from scipy.io import wavfile
SR=48000;D=58.0;N=int(SR*D);rng=np.random.default_rng(7)
L=np.zeros(N+SR*6);Rr=np.zeros_like(L);wl=np.zeros_like(L);wr=np.zeros_like(L)
f=lambda m:440*2**((m-69)/12)
def add(x,t,g=1,p=0,w=.35):
    i=int(t*SR);n=min(len(x),len(L)-i)
    if n<=0:return
    a=np.cos((p+1)*np.pi/4)*g;b=np.sin((p+1)*np.pi/4)*g
    L[i:i+n]+=x[:n]*a;Rr[i:i+n]+=x[:n]*b;wl[i:i+n]+=x[:n]*a*w;wr[i:i+n]+=x[:n]*b*w
def lp(x,fc,o=2):return sosfilt(butter(o,fc,fs=SR,output='sos'),x)
def hp(x,fc,o=2):return sosfilt(butter(o,fc,'high',fs=SR,output='sos'),x)
def piano(m,d=3.2,v=1):
    t=np.arange(int(d*SR))/SR;F=f(m);x=0
    for k in range(1,9):
        fk=F*k*np.sqrt(1+.0004*k*k)
        if fk>12000:break
        x=x+np.sin(2*np.pi*fk*t+rng.random()*.3)*np.exp(-t*(1.0+.75*k)*(F/300)**.35)/k**(1.75-.35*v)
    x*=1-np.exp(-t*420);x+=lp(rng.normal(size=len(t)),900)*np.exp(-t*70)*.12
    x*=np.minimum(1,(d-t)/.3);return x*v*.5
def pad(ms,d,v=1,br=1400):
    t=np.arange(int(d*SR))/SR;l=np.zeros_like(t);r=np.zeros_like(t)
    for m in ms:
        for dt in(-.07,.0,.06):
            F=f(m+dt);ph=rng.random()*6;s=sum(np.sin(2*np.pi*F*k*t+ph*k)/k**1.6 for k in range(1,7))
            q=.5+dt*5;l+=s*(1-q);r+=s*q
    e=np.minimum(1,t/1.3)*np.minimum(1,(d-t)/1.5);e=np.clip(e,0,1)**1.4
    return lp(l,br)*e*v*.045,lp(r,br)*e*v*.045
def padd(ms,t,d,v=1,br=1400):
    l,r=pad(ms,d,v,br);i=int(t*SR);n=min(len(l),len(L)-i);L[i:i+n]+=l[:n];Rr[i:i+n]+=r[:n];wl[i:i+n]+=l[:n]*.5;wr[i:i+n]+=r[:n]*.5
def bass(m,d,v=1):
    t=np.arange(int(d*SR))/SR;F=f(m);x=np.sin(2*np.pi*F*t)+.35*np.sin(4*np.pi*F*t)+.12*np.sin(6*np.pi*F*t)
    return x*np.minimum(1,t/.02)*np.exp(-t*.9)*np.minimum(1,(d-t)/.12)*v*.28
def mallet(m,v=1):
    t=np.arange(int(1.4*SR))/SR;F=f(m);return(np.sin(2*np.pi*F*t)*np.exp(-t*5)+.3*np.sin(2*np.pi*F*3.93*t)*np.exp(-t*16))*np.minimum(1,t/.002)*v*.25
def kick(v=1):
    t=np.arange(int(.35*SR))/SR;return np.sin(2*np.pi*(48*t+ 9*(1-np.exp(-t*28))))*np.exp(-t*11)*v*.55
def shk(v=1):
    t=np.arange(int(.09*SR))/SR;return hp(rng.normal(size=len(t)),6500)*np.exp(-t*55)*np.minimum(1,t/.004)*v*.09
def clap(v=1):
    t=np.arange(int(.3*SR))/SR;x=sosfilt(butter(2,[900,3800],'band',fs=SR,output='sos'),rng.normal(size=len(t)));return x*np.exp(-t*24)*v*.22
def whoosh(d,v=1,up=True):
    n=int(d*SR);t=np.arange(n)/n;x=rng.normal(size=n);a=lp(x,700);b=sosfilt(butter(2,[900,4200],'band',fs=SR,output='sos'),x);q=t if up else 1-t
    return(a*(1-q)*.8+b*q*.5)*np.sin(np.pi*t**(1.5 if up else .7))**2*v*.2
def chime(ms,v=1):
    x=np.zeros(int(2.8*SR))
    for i,m in enumerate(ms):
        t=np.arange(int(2.2*SR))/SR;s=np.sin(2*np.pi*f(m)*t)*np.exp(-t*3.2)+.4*np.sin(2*np.pi*f(m)*2.76*t)*np.exp(-t*7);j=int(i*.07*SR);x[j:j+len(s)]+=s*np.minimum(1,t/.002)
    return x*v*.12
# 90bpm: beat .6667 bar 2.6667 ; grid origin such that S3 begins 11.6
bt=2/3;bar=4*bt;T0=12.9-4*bar # =0.933
ch=[ # chord,bass
 ([57,60,64,67],45),([53,57,60,64],41),([57,60,64,67],45),([55,59,62,64],43),   # am7 F am G (night)
 ([53,57,60,64],41),([60,64,67,71],48),([55,59,62,67],43),([57,60,64,67],45),
 ([53,57,60,64],41),([55,59,62,67],43),([57,60,64,71],45),([55,59,62,65],43),    # rise
 ([60,64,67,71],48),([55,59,64,67],52),([57,60,64,67],45),([53,57,60,64],41),
 ([60,64,67,74],48),([53,57,60,67],41),([55,60,62,67],43),([60,64,67,72],48),([60,64,67,72],48)]
padd([45,52,57],0,5.0,.8,700)
mel={0:[(0,76),(1.5,72),(3,71)],1:[(0,69),(2.5,72)],2:[(0,76),(1.5,79),(3,76)],3:[(0,74),(2,71)]}
for b,(c,bs) in enumerate(ch):
    t=T0+b*bar
    if t>55.8:break
    v=.75 if b<4 else .9 if b<10 else 1.1 if b<18 else .8
    padd([x for x in c],t-.15,bar+1.4,v,900 if b<4 else 1700 if b<10 else 2600)
    if b<4:
        for q,m in mel[b]:add(piano(m,3.6,.62),t+q*bt,.8,.15,.7)
        add(piano(bs+12,4,.4),t,.7,-.2,.6)
    else:
        pat=[0,2,1,3,2,1,3,2]
        for k,p in enumerate(pat):
            if b>=19 and k>3:break
            m=c[p%len(c)]+12;add(piano(m,1.7,.42+.1*(k%4==0)),t+k*bt/2,.62,-.35+.1*k,.5)
            if b>=10 and b<18 and k%2==1:add(mallet(m+12,.5),t+k*bt/2,.5,.45,.6)
        for q in((0,1.5,2.5) if b>=6 and b<19 else (0,)):add(bass(bs,bt*(1.4 if b>=6 else 3.6)),t+q*bt,.8,0,.05)
        if b<18:
            for k in range(8):add(shk(.5+.5*(k%2)),t+k*bt/2,.75 if b>=6 else .4,.35,.15)
        if 6<=b<18:
            add(kick(),t,.8,0,.03);add(kick(.8),t+2*bt,.75,0,.03)
            if b>=10:add(clap(.8),t+bt,.7,-.1,.35);add(clap(.8),t+3*bt,.7,.1,.35)
# lead line in the morning
for q,m in [(29.6-T0,None)]:pass
lead=[(10,0,79),(10,1.5,76),(10,3,74),(11,0,74),(11,2,71),(12,0,76),(12,1,79),(12,2.5,83),(13,0,79),(13,2,76),(14,0,76),(14,1.5,72),(14,3,71),(15,0,72),(15,2,69),(16,0,76),(16,1,79),(16,2.5,81),(17,0,79),(17,2,72),(18,0,74),(18,2,79),(19,0,84)]
for b,q,m in lead:add(piano(m,3.2,.85),T0+b*bar+q*bt,.78,.1,.7)
# effects (match picture)
add(whoosh(2.6,.9),5.4,.8,0,.5)
GT=[12.9,16.85,21.35,25.3];TP=[13.9,17.9,22.4,26.3]
for g in GT:add(whoosh(1.1,.8),g-1.0,.7,.3,.4)
add(whoosh(.45,.7,False),13.05,.6,.3);th=np.arange(int(.5*SR))/SR;add(np.sin(2*np.pi*(70*th+4*(1-np.exp(-th*30))))*np.exp(-th*12)*.6,13.45,.8,.25,.3);add(mallet(72,.9),13.45,.7,.3,.6)
for i in range(12):
    t=np.arange(int(.03*SR))/SR;add(hp(rng.normal(size=len(t)),2500)*np.exp(-t*220)*.22,16.85+.2+i*.063+rng.random()*.015,.55,.35,.2)
add(mallet(76,.8),17.95,.6,.35,.6);add(mallet(79,.8),18.1,.6,.35,.6)
for t,m in((21.35,(74,79)),(21.95,(79,83))):add(mallet(m[0],.9),t,.6,.35,.6);add(mallet(m[1],.8),t+.07,.6,.35,.6)
for k in range(5):add(mallet(76+[0,3,7,8,12][k],.55),26.45+k*.29,.5,.45,.7)
for i,t in enumerate(TP):add(chime([72+[0,2,4,7][i],79+[0,2,4,5][i],84+[0,2,4,0][i]],.8),t+2.3,.55,-.2,.9)
add(chime([72,76,79,84,88],1),29.8,.8,0,1)
for i in range(16):add(mallet(60+[0,2,4,7,9,12,14,16,19,21,24,26,28,31,33,36][i],.45),37.6+1.5*(1-(1-i/16)**.35),.45,.4,.5)
add(chime([84,88,91],.9),39.1,.6,.3,.9)
[add(mallet(m,.95),46.0+i*.28,.62,-.4,.7) for i,m in enumerate((72,76,79,84))];add(chime([79,84,88,91],.9),47.1,.6,-.2,.9);add(chime([72,76,79,84],1),9.0,.6,0,1);add(whoosh(2.0,.8),50.3,.7,0,.5);add(chime([72,76,79,84,91],1),51.4,.8,0,1);add(mallet(84,.8),52.25,.6,0,.7)
# reverb
n=int(2.6*SR);t=np.arange(n)/SR
def ir():
    x=lp(rng.normal(size=n),5200);return hp(x,220)*np.exp(-t*2.6)*np.minimum(1,t/.012)
a=fftconvolve(wl,ir())[:len(L)];b=fftconvolve(wr,ir())[:len(L)]
k=.030;x=np.stack([L+a*k,Rr+b*k],1)[:N]
x=np.stack([hp(x[:,i],32) for i in(0,1)],1)
e=np.ones(N);e[:int(.6*SR)]=np.linspace(0,1,int(.6*SR));m=int(2.6*SR);e[-m:]=np.cos(np.linspace(0,np.pi/2,m))**1.5
x*=e[:,None];x/=np.percentile(abs(x),99.9);x=np.tanh(x*.85)*.9
wavfile.write('out/audio.wav',SR,(x*32767).astype(np.int16))
