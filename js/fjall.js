/* Metedagboken – fjällmatchning (SIFT + RANSAC) i ren JavaScript.
   Används av js/fjall-worker.js (Web Worker) och av testerna i Node. Inga beroenden.
   siftFeatures(gray,w,h,max) ger punkter (x,y delat med bildens bredd) och 128-talsdeskriptorer (Uint8).
   fjallMatch(a,b) ger antal geometriskt samstämmiga punktpar (inliers) och paren själva.
   Byggd efter Lowes SIFT (2004) med samma standardvärden som OpenCV. */
(function(G){
const S0=1.6,NL=3,CT=0.04,ET=10,BORDER=5,ORI_BINS=36,ORI_PEAK=.8,D=4,NB=8,MAG_TH=.2;

function gaussKernel(s){const r=Math.max(1,Math.ceil(3*s)),k=new Float32Array(2*r+1);let t=0;for(let i=-r;i<=r;i++){k[i+r]=Math.exp(-i*i/(2*s*s));t+=k[i+r]}for(let i=0;i<k.length;i++)k[i]/=t;return k}
function blur(src,w,h,s){
  const k=gaussKernel(s),r=(k.length-1)>>1,tmp=new Float32Array(w*h),out=new Float32Array(w*h);
  for(let y=0;y<h;y++){const o=y*w;for(let x=0;x<w;x++){let v=0;for(let i=-r;i<=r;i++){let xx=x+i;if(xx<0)xx=-xx;else if(xx>=w)xx=2*w-2-xx;if(xx<0)xx=0;v+=k[i+r]*src[o+xx]}tmp[o+x]=v}}
  for(let y=0;y<h;y++){const o=y*w;for(let x=0;x<w;x++){let v=0;for(let i=-r;i<=r;i++){let yy=y+i;if(yy<0)yy=-yy;else if(yy>=h)yy=2*h-2-yy;if(yy<0)yy=0;v+=k[i+r]*tmp[yy*w+x]}out[o+x]=v}}
  return out;
}
function half(src,w,h){const W=w>>1,H=h>>1,o=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)o[y*W+x]=src[2*y*w+2*x];return {img:o,w:W,h:H}}

function pyramid(gray,w,h){
  let base=new Float32Array(w*h);for(let i=0;i<w*h;i++)base[i]=gray[i];
  base=blur(base,w,h,Math.sqrt(Math.max(S0*S0-.25,.01)));
  const nOct=Math.max(1,Math.floor(Math.log2(Math.min(w,h)))-3),k=Math.pow(2,1/NL),sig=[S0];
  for(let i=1;i<NL+3;i++){const p=Math.pow(k,i-1)*S0,t=p*k;sig.push(Math.sqrt(t*t-p*p))}
  const oct=[];let cur={img:base,w,h};
  for(let o=0;o<nOct;o++){
    const gs=[cur.img];for(let i=1;i<NL+3;i++)gs.push(blur(gs[i-1],cur.w,cur.h,sig[i]));
    const dog=[];for(let i=0;i<NL+2;i++){const a=gs[i],b=gs[i+1],d=new Float32Array(a.length);for(let j=0;j<a.length;j++)d[j]=b[j]-a[j];dog.push(d)}
    oct.push({w:cur.w,h:cur.h,gs,dog});
    if(o<nOct-1)cur=half(gs[NL],cur.w,cur.h);
  }
  return oct;
}

/* förfina ett extrempunkt med andragradsanpassning; null om den förkastas */
function refine(O,layer,r,c){
  const {w,h,dog}=O,sc=1/255,dsc=sc*.5,s2=sc,cs=sc*.25;let xi=0,xr=0,xc=0,i=0;
  for(;i<5;i++){
    const p=dog[layer-1],m=dog[layer],n=dog[layer+1],at=(img,y,x)=>img[y*w+x];
    const v=at(m,r,c);
    const dx=(at(m,r,c+1)-at(m,r,c-1))*dsc,dy=(at(m,r+1,c)-at(m,r-1,c))*dsc,ds=(at(n,r,c)-at(p,r,c))*dsc;
    const dxx=(at(m,r,c+1)+at(m,r,c-1)-2*v)*s2,dyy=(at(m,r+1,c)+at(m,r-1,c)-2*v)*s2,dss=(at(n,r,c)+at(p,r,c)-2*v)*s2;
    const dxy=(at(m,r+1,c+1)-at(m,r+1,c-1)-at(m,r-1,c+1)+at(m,r-1,c-1))*cs,dxs=(at(n,r,c+1)-at(n,r,c-1)-at(p,r,c+1)+at(p,r,c-1))*cs,dys=(at(n,r+1,c)-at(n,r-1,c)-at(p,r+1,c)+at(p,r-1,c))*cs;
    const X=solve3([[dxx,dxy,dxs],[dxy,dyy,dys],[dxs,dys,dss]],[dx,dy,ds]);if(!X)return null;
    xc=-X[0];xr=-X[1];xi=-X[2];
    if(Math.abs(xi)<.5&&Math.abs(xr)<.5&&Math.abs(xc)<.5)break;
    if(Math.abs(xi)>1e4||Math.abs(xr)>1e4||Math.abs(xc)>1e4)return null;
    c+=Math.round(xc);r+=Math.round(xr);layer+=Math.round(xi);
    if(layer<1||layer>NL||c<BORDER||c>=w-BORDER||r<BORDER||r>=h-BORDER)return null;
  }
  if(i>=5)return null;
  const p=dog[layer-1],m=dog[layer],n=dog[layer+1],at=(img,y,x)=>img[y*w+x];
  const dx=(at(m,r,c+1)-at(m,r,c-1))*dsc,dy=(at(m,r+1,c)-at(m,r-1,c))*dsc,ds=(at(n,r,c)-at(p,r,c))*dsc;
  const contr=at(m,r,c)*sc+.5*(dx*xc+dy*xr+ds*xi);
  if(Math.abs(contr)*NL<CT)return null;
  const v=at(m,r,c),dxx=(at(m,r,c+1)+at(m,r,c-1)-2*v)*s2,dyy=(at(m,r+1,c)+at(m,r-1,c)-2*v)*s2,dxy=(at(m,r+1,c+1)-at(m,r+1,c-1)-at(m,r-1,c+1)+at(m,r-1,c-1))*cs;
  const tr=dxx+dyy,det=dxx*dyy-dxy*dxy;
  if(det<=0||tr*tr*ET>=(ET+1)*(ET+1)*det)return null;
  return {layer,r,c,xi,xr,xc,resp:Math.abs(contr)};
}
function solve3(A,b){
  const M=A.map((row,i)=>[...row,b[i]]);
  for(let i=0;i<3;i++){let p=i;for(let j=i+1;j<3;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;if(Math.abs(M[p][i])<1e-12)return null;[M[i],M[p]]=[M[p],M[i]];
    for(let j=i+1;j<3;j++){const f=M[j][i]/M[i][i];for(let k=i;k<4;k++)M[j][k]-=f*M[i][k]}}
  const x=[0,0,0];for(let i=2;i>=0;i--){let s=M[i][3];for(let k=i+1;k<3;k++)s-=M[i][k]*x[k];x[i]=s/M[i][i]}return x;
}

function orientations(img,w,h,r,c,scl){
  const rad=Math.round(3*1.5*scl),sg=1.5*scl,ex=-1/(2*sg*sg),hist=new Float32Array(ORI_BINS);
  for(let i=-rad;i<=rad;i++){const y=r+i;if(y<=0||y>=h-1)continue;
    for(let j=-rad;j<=rad;j++){const x=c+j;if(x<=0||x>=w-1)continue;
      const dx=img[y*w+x+1]-img[y*w+x-1],dy=img[(y+1)*w+x]-img[(y-1)*w+x];
      let b=Math.round(ORI_BINS*(Math.atan2(dy,dx)+Math.PI)/(2*Math.PI));if(b>=ORI_BINS)b-=ORI_BINS;
      hist[b]+=Math.exp((i*i+j*j)*ex)*Math.sqrt(dx*dx+dy*dy)}}
  const sm=new Float32Array(ORI_BINS);
  for(let i=0;i<ORI_BINS;i++){const g=k=>hist[(i+k+ORI_BINS)%ORI_BINS];sm[i]=(g(-2)+g(2))/16+(g(-1)+g(1))*4/16+g(0)*6/16}
  let mx=0;for(const v of sm)mx=Math.max(mx,v);
  const out=[];
  for(let i=0;i<ORI_BINS;i++){const l=sm[(i-1+ORI_BINS)%ORI_BINS],rr=sm[(i+1)%ORI_BINS],v=sm[i];
    if(v>l&&v>rr&&v>=ORI_PEAK*mx){let b=i+.5*(l-rr)/(l-2*v+rr);b=(b+ORI_BINS)%ORI_BINS;out.push(b*2*Math.PI/ORI_BINS-Math.PI)}}
  return out;
}

function descriptor(img,w,h,r,c,ori,scl){
  const hw=3*scl,rad=Math.min(Math.round(hw*Math.SQRT2*(D+1)*.5),Math.hypot(w,h)|0),co=Math.cos(ori)/hw,si=Math.sin(ori)/hw;
  const H=new Float32Array((D+2)*(D+2)*(NB+2)),ex=-1/(.5*D*D),bpr=NB/(2*Math.PI);
  for(let i=-rad;i<=rad;i++)for(let j=-rad;j<=rad;j++){
    const cr=j*co+i*si,rr=-j*si+i*co,rb=rr+D/2-.5,cb=cr+D/2-.5;
    if(!(rb>-1&&rb<D&&cb>-1&&cb<D))continue;
    const y=r+i,x=c+j;if(y<=0||y>=h-1||x<=0||x>=w-1)continue;
    const dx=img[y*w+x+1]-img[y*w+x-1],dy=img[(y+1)*w+x]-img[(y-1)*w+x];
    let o=Math.atan2(dy,dx)-ori;while(o<0)o+=2*Math.PI;while(o>=2*Math.PI)o-=2*Math.PI;
    const mag=Math.sqrt(dx*dx+dy*dy)*Math.exp((cr*cr+rr*rr)*ex);
    let ob=o*bpr;const r0=Math.floor(rb),c0=Math.floor(cb);let o0=Math.floor(ob);const fr=rb-r0,fc=cb-c0,fo=ob-o0;if(o0>=NB)o0-=NB;
    for(let a=0;a<2;a++){const va=mag*(a?fr:1-fr);
      for(let b=0;b<2;b++){const vb=va*(b?fc:1-fc);
        for(let q=0;q<2;q++){const idx=((r0+1+a)*(D+2)+(c0+1+b))*(NB+2)+((o0+q)%NB);H[idx]+=vb*(q?fo:1-fo)}}}
  }
  const out=new Float32Array(D*D*NB);let k=0;
  for(let i=0;i<D;i++)for(let j=0;j<D;j++)for(let q=0;q<NB;q++)out[k++]=H[((i+1)*(D+2)+(j+1))*(NB+2)+q];
  let n=0;for(const v of out)n+=v*v;const th=Math.sqrt(n)*MAG_TH;n=0;
  for(let i=0;i<out.length;i++){out[i]=Math.min(out[i],th);n+=out[i]*out[i]}
  const f=512/Math.max(Math.sqrt(n),1e-7),u=new Uint8Array(out.length);
  for(let i=0;i<out.length;i++)u[i]=Math.min(255,Math.round(out[i]*f));
  return u;
}

/* kontrastutjämning per ruta (CLAHE, som OpenCV createCLAHE(2.0,[8,8])) */
function clahe(g,w,h,clip=2,tx=8,ty=8){
  const tw=Math.ceil(w/tx),th=Math.ceil(h/ty),W=tw*tx,H=th*ty,src=new Uint8Array(W*H);
  for(let y=0;y<H;y++){const yy=y<h?y:2*h-2-y;for(let x=0;x<W;x++){const xx=x<w?x:2*w-2-x;src[y*W+x]=g[Math.max(0,yy)*w+Math.max(0,xx)]}}
  const area=tw*th,lim=Math.max(1,Math.floor(clip*area/256)),lut=new Float32Array(tx*ty*256),sc=255/area;
  for(let j=0;j<ty;j++)for(let i=0;i<tx;i++){const hist=new Int32Array(256);
    for(let y=j*th;y<(j+1)*th;y++)for(let x=i*tw;x<(i+1)*tw;x++)hist[src[y*W+x]]++;
    let cl=0;for(let k=0;k<256;k++)if(hist[k]>lim){cl+=hist[k]-lim;hist[k]=lim}
    const add=Math.floor(cl/256),res=cl-add*256;for(let k=0;k<256;k++)hist[k]+=add;
    if(res>0){const step=Math.max(Math.floor(256/res),1);for(let k=0,r=res;k<256&&r>0;k+=step,r--)hist[k]++}
    let s=0;const o=(j*tx+i)*256;for(let k=0;k<256;k++){s+=hist[k];lut[o+k]=Math.min(255,Math.round(s*sc))}}
  const out=new Uint8Array(w*h);
  for(let y=0;y<h;y++){const ty0=y/th-.5,ya=Math.floor(ty0),yf=ty0-ya,y1=Math.max(0,ya),y2=Math.min(ty-1,ya+1);
    for(let x=0;x<w;x++){const tx0=x/tw-.5,xa=Math.floor(tx0),xf=tx0-xa,x1=Math.max(0,xa),x2=Math.min(tx-1,xa+1),v=g[y*w+x];
      const a=lut[(y1*tx+x1)*256+v],b=lut[(y1*tx+x2)*256+v],c=lut[(y2*tx+x1)*256+v],d=lut[(y2*tx+x2)*256+v];
      out[y*w+x]=Math.round((a*(1-xf)+b*xf)*(1-yf)+(c*(1-xf)+d*xf)*yf)}}
  return out;
}

/* gray: Uint8/Float32-array med gråvärden 0–255, w×h. Ger {n,xy:Float32Array,d:Uint8Array} */
function siftFeatures(gray,w,h,max=1500,o={}){
  const O=pyramid(o.raw?gray:clahe(gray,w,h),w,h),cand=[];
  for(let o=0;o<O.length;o++){const P=O[o],{w:W,h:Hh,dog}=P,th=Math.floor(.5*CT/NL*255);
    for(let l=1;l<=NL;l++){const p=dog[l-1],m=dog[l],n=dog[l+1];
      for(let r=BORDER;r<Hh-BORDER;r++)for(let c=BORDER;c<W-BORDER;c++){
        const v=m[r*W+c];if(Math.abs(v)<=th)continue;
        let ext=true;
        for(let dl=-1;dl<=1&&ext;dl++){const L=dl<0?p:dl>0?n:m;
          for(let i=-1;i<=1&&ext;i++)for(let j=-1;j<=1;j++){if(!dl&&!i&&!j)continue;const q=L[(r+i)*W+c+j];if(v>0?q>v:q<v){ext=false;break}}}
        if(!ext)continue;
        const k=refine(P,l,r,c);if(!k)continue;
        const scl=S0*Math.pow(2,(k.layer+k.xi)/NL);
        for(const ori of orientations(P.gs[k.layer],W,Hh,k.r,k.c,scl))cand.push({o,k,scl,ori,resp:k.resp});
      }}}
  cand.sort((a,b)=>b.resp-a.resp);const keep=cand.slice(0,max);
  const n=keep.length,xy=new Float32Array(2*n),d=new Uint8Array(128*n);
  keep.forEach((q,i)=>{const P=O[q.o],s=Math.pow(2,q.o);xy[2*i]=(q.k.c+q.k.xc)*s/w;xy[2*i+1]=(q.k.r+q.k.xr)*s/w;
    d.set(descriptor(P.gs[q.k.layer],P.w,P.h,q.k.r,q.k.c,q.ori,q.scl),128*i)});
  return {n,xy,d};
}

/* närmaste granne med kvottest (0,8) */
function knnRatio(A,B,ratio=.8){
  const fa=new Float32Array(A.d),fb=new Float32Array(B.d),nb=new Float32Array(B.n),na=new Float32Array(A.n);
  for(let j=0;j<B.n;j++){let s=0;for(let k=0;k<128;k++){const v=fb[j*128+k];s+=v*v}nb[j]=s}
  for(let i=0;i<A.n;i++){let s=0;for(let k=0;k<128;k++){const v=fa[i*128+k];s+=v*v}na[i]=s}
  const out=[],r2=ratio*ratio;
  for(let i=0;i<A.n;i++){let b1=Infinity,b2=Infinity,bj=-1;const ia=i*128;
    for(let j=0;j<B.n;j++){const jb=j*128;let dot=0;for(let k=0;k<128;k+=8)dot+=fa[ia+k]*fb[jb+k]+fa[ia+k+1]*fb[jb+k+1]+fa[ia+k+2]*fb[jb+k+2]+fa[ia+k+3]*fb[jb+k+3]+fa[ia+k+4]*fb[jb+k+4]+fa[ia+k+5]*fb[jb+k+5]+fa[ia+k+6]*fb[jb+k+6]+fa[ia+k+7]*fb[jb+k+7];
      const d=na[i]+nb[j]-2*dot;if(d<b1){b2=b1;b1=d;bj=j}else if(d<b2)b2=d}
    if(bj>=0&&b1<r2*b2)out.push([i,bj])}
  return out;
}

function homography(src,dst){/* 4 punktpar -> H (h33=1) */
  const A=[],b=[];
  for(let i=0;i<4;i++){const [x,y]=src[i],[u,v]=dst[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)}
  const n=8,M=A.map((r,i)=>[...r,b[i]]);
  for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;if(Math.abs(M[p][i])<1e-10)return null;[M[i],M[p]]=[M[p],M[i]];
    for(let j=i+1;j<n;j++){const f=M[j][i]/M[i][i];if(f)for(let k=i;k<=n;k++)M[j][k]-=f*M[i][k]}}
  const h=new Array(8);for(let i=n-1;i>=0;i--){let s=M[i][n];for(let k=i+1;k<n;k++)s-=M[i][k]*h[k];h[i]=s/M[i][i]}
  return [...h,1];
}
function collinear(p){for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)for(let c=b+1;c<4;c++){const d=(p[b][0]-p[a][0])*(p[c][1]-p[a][1])-(p[b][1]-p[a][1])*(p[c][0]-p[a][0]);if(Math.abs(d)<1e-6)return true}return false}
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}

/* a,b: resultat från siftFeatures. Ger {score, pairs:[[xa,ya,xb,yb],…]} */
function fjallMatch(a,b,o={}){
  const th=o.th||.03,iters=o.iters||2000,m=knnRatio(a,b,o.ratio||.8);
  if(m.length<8)return {score:0,pairs:[]};
  const P=m.map(([i,j])=>[a.xy[2*i],a.xy[2*i+1]]),Q=m.map(([i,j])=>[b.xy[2*j],b.xy[2*j+1]]),rnd=rng(o.seed||12345),th2=th*th;
  let best=null,bestN=0,maxIt=iters;
  for(let it=0;it<maxIt;it++){
    const idx=new Set();while(idx.size<4)idx.add(Math.floor(rnd()*m.length));const s=[...idx];
    const ps=s.map(k=>P[k]),qs=s.map(k=>Q[k]);if(collinear(ps)||collinear(qs))continue;
    const H=homography(ps,qs);if(!H)continue;
    let n=0;for(let k=0;k<m.length;k++){const [x,y]=P[k],z=H[6]*x+H[7]*y+1;if(Math.abs(z)<1e-9)continue;const u=(H[0]*x+H[1]*y+H[2])/z-Q[k][0],v=(H[3]*x+H[4]*y+H[5])/z-Q[k][1];if(u*u+v*v<th2)n++}
    if(n>bestN){bestN=n;best=H;const w=n/m.length,need=Math.log(1-.995)/Math.log(1-Math.pow(w,4));if(isFinite(need))maxIt=Math.min(iters,Math.max(it+1,Math.ceil(need)))}
  }
  const pairs=[];
  if(best)for(let k=0;k<m.length;k++){const [x,y]=P[k],z=best[6]*x+best[7]*y+1;if(Math.abs(z)<1e-9)continue;const u=(best[0]*x+best[1]*y+best[2])/z-Q[k][0],v=(best[3]*x+best[4]*y+best[5])/z-Q[k][1];if(u*u+v*v<th2)pairs.push([P[k][0],P[k][1],Q[k][0],Q[k][1]])}
  return {score:pairs.length,pairs};
}

G.siftFeatures=siftFeatures;G.fjallClahe=clahe;G.fjallMatch=fjallMatch;
if(typeof module!=='undefined')module.exports={siftFeatures,fjallMatch,clahe};
})(typeof self!=='undefined'?self:globalThis);
