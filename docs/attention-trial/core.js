// Tiny word predictors with hand-derived gradients. No libraries.
(function(G){
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const NAMES=['mia','leo','ana','tom','zoe','sam'],PLACES=['school','town','camp','work','class'],COLOURS=['red','blue','green','gold','black'],THINGS=['bag','hat','kite','cup'];
const MID=['it rained all day .','the sun was out .','they had lunch and sang .','nobody was in a hurry .','the bus came late again .'];
function story(r,o={}){const p=a=>a[Math.floor(r()*a.length)];const n=o.name||p(NAMES),pl=o.place||p(PLACES),c=o.colour||p(COLOURS),t=o.thing||p(THINGS);
  const k=1+Math.floor(r()*2),mid=[];for(let i=0;i<k;i++)mid.push(p(MID));
  const end=[`the ${t} looked ${c} .`,`${n} came back from ${pl} .`];if(r()<.5)end.reverse();
  return{text:[`${n} went to ${pl} with a ${c} ${t} .`,...mid,...end].join(' '),name:n,place:pl,colour:c,thing:t}}
// One in five of the 600 name+place+colour+thing combinations is held back from training, picked at random.
const COMBOS=[];for(const n of NAMES)for(const p of PLACES)for(const c of COLOURS)for(const t of THINGS)COMBOS.push([n,p,c,t].join(' '));
const hr=rng(2027),HELD=new Set(COMBOS.map(c=>[hr(),c]).sort((a,b)=>a[0]-b[0]).slice(0,120).map(x=>x[1]));
const isHeld=s=>HELD.has([s.name,s.place,s.colour,s.thing].join(' '));
function corpus(seed,n,held){const r=rng(seed),out=[],seen=new Set();while(out.length<n){const s=story(r);if(isHeld(s)===held&&!seen.has(s.text)){seen.add(s.text);out.push(s)}}return out}
const VOCAB=[...new Set(['<start>',...NAMES,...PLACES,...COLOURS,...THINGS,...MID.join(' ').split(' '),...'went to with a . the looked came back from'.split(' ')])];
const ID=Object.fromEntries(VOCAB.map((w,i)=>[w,i]));const encode=t=>[0,...t.split(' ').map(w=>ID[w])];
const randn=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
const mat=(n,r,s)=>{const a=new Float64Array(n);for(let i=0;i<n;i++)a[i]=randn(r)*s;return a};
const T=48;
function softmaxIn(z,off,n){let m=-1e300,s=0;for(let i=0;i<n;i++)m=Math.max(m,z[off+i]);for(let i=0;i<n;i++){z[off+i]=Math.exp(z[off+i]-m);s+=z[off+i]}for(let i=0;i<n;i++)z[off+i]/=s}
// ---- one-layer, one-head self-attention
function attention(seed,d=24){const r=rng(seed),V=VOCAB.length,s=1/Math.sqrt(d);
  const P={E:mat(V*d,r,s),Pos:mat(T*d,r,s*.3),Q:mat(d*d,r,s),K:mat(d*d,r,s),W:mat(d*d,r,s),U:mat(V*d,r,s*.3),b:new Float64Array(V)};
  function run(ids,g){const n=ids.length-1,x=new Float64Array(n*d),q=new Float64Array(n*d),k=new Float64Array(n*d),v=new Float64Array(n*d),h=new Float64Array(n*d),A=new Float64Array(n*n),pr=new Float64Array(n*V),sc=1/Math.sqrt(d);
    for(let i=0;i<n;i++)for(let a=0;a<d;a++)x[i*d+a]=P.E[ids[i]*d+a]+P.Pos[i*d+a];
    for(let i=0;i<n;i++)for(let a=0;a<d;a++){let sq=0,sk=0,sv=0;for(let c=0;c<d;c++){const y=x[i*d+c];sq+=P.Q[a*d+c]*y;sk+=P.K[a*d+c]*y;sv+=P.W[a*d+c]*y}q[i*d+a]=sq;k[i*d+a]=sk;v[i*d+a]=sv}
    let L=0;for(let i=0;i<n;i++){for(let j=0;j<=i;j++){let s=0;for(let a=0;a<d;a++)s+=q[i*d+a]*k[j*d+a];A[i*n+j]=s*sc}softmaxIn(A,i*n,i+1);
      for(let a=0;a<d;a++){let s=x[i*d+a];for(let j=0;j<=i;j++)s+=A[i*n+j]*v[j*d+a];h[i*d+a]=s}
      for(let w=0;w<V;w++){let s=P.b[w];for(let a=0;a<d;a++)s+=P.U[w*d+a]*h[i*d+a];pr[i*V+w]=s}softmaxIn(pr,i*V,V);L-=Math.log(pr[i*V+ids[i+1]])}
    if(g){const dx=new Float64Array(n*d),dq=new Float64Array(n*d),dk=new Float64Array(n*d),dv=new Float64Array(n*d),dh=new Float64Array(d),da=new Float64Array(n);
      for(let i=0;i<n;i++){dh.fill(0);for(let w=0;w<V;w++){const e=pr[i*V+w]-(w===ids[i+1]?1:0);g.b[w]+=e;for(let a=0;a<d;a++){dh[a]+=e*P.U[w*d+a];g.U[w*d+a]+=e*h[i*d+a]}}
        for(let a=0;a<d;a++)dx[i*d+a]+=dh[a];let m=0;for(let j=0;j<=i;j++){let s=0;for(let a=0;a<d;a++){s+=dh[a]*v[j*d+a];dv[j*d+a]+=A[i*n+j]*dh[a]}da[j]=s;m+=A[i*n+j]*s}
        for(let j=0;j<=i;j++){const e=A[i*n+j]*(da[j]-m)*sc;for(let a=0;a<d;a++){dq[i*d+a]+=e*k[j*d+a];dk[j*d+a]+=e*q[i*d+a]}}}
      for(let i=0;i<n;i++){for(let a=0;a<d;a++){const eq=dq[i*d+a],ek=dk[i*d+a],ev=dv[i*d+a];for(let c=0;c<d;c++){const y=x[i*d+c];g.Q[a*d+c]+=eq*y;g.K[a*d+c]+=ek*y;g.W[a*d+c]+=ev*y;dx[i*d+c]+=eq*P.Q[a*d+c]+ek*P.K[a*d+c]+ev*P.W[a*d+c]}}
        for(let a=0;a<d;a++){g.E[ids[i]*d+a]+=dx[i*d+a];g.Pos[i*d+a]+=dx[i*d+a]}}}
    return{loss:L,n,pr,A}}
  return{kind:'attention',P,run}}
// ---- no attention: the last c words, one hidden layer
function windowNet(seed,c=3,d=24,H=48){const r=rng(seed),V=VOCAB.length;
  const P={E:mat(V*d,r,.2),M:mat(H*c*d,r,1/Math.sqrt(c*d)),m:new Float64Array(H),U:mat(V*H,r,.06),b:new Float64Array(V)};
  function run(ids,g){const n=ids.length-1,pr=new Float64Array(n*V),x=new Float64Array(c*d),h=new Float64Array(H),dh=new Float64Array(H);let L=0;
    for(let i=0;i<n;i++){for(let s=0;s<c;s++){const w=i-s>=0?ids[i-s]:0;for(let a=0;a<d;a++)x[s*d+a]=P.E[w*d+a]}
      for(let j=0;j<H;j++){let s=P.m[j];for(let a=0;a<c*d;a++)s+=P.M[j*c*d+a]*x[a];h[j]=Math.tanh(s)}
      for(let w=0;w<V;w++){let s=P.b[w];for(let j=0;j<H;j++)s+=P.U[w*H+j]*h[j];pr[i*V+w]=s}softmaxIn(pr,i*V,V);L-=Math.log(pr[i*V+ids[i+1]]);
      if(g){dh.fill(0);for(let w=0;w<V;w++){const e=pr[i*V+w]-(w===ids[i+1]?1:0);g.b[w]+=e;for(let j=0;j<H;j++){dh[j]+=e*P.U[w*H+j];g.U[w*H+j]+=e*h[j]}}
        for(let j=0;j<H;j++){const e=dh[j]*(1-h[j]*h[j]);g.m[j]+=e;for(let s=0;s<c;s++){const w=i-s>=0?ids[i-s]:0;for(let a=0;a<d;a++){g.E[w*d+a]+=e*P.M[j*c*d+s*d+a];g.M[j*c*d+s*d+a]+=e*x[s*d+a]}}}}}
    return{loss:L,n,pr}}
  return{kind:'window',P,run}}
const zeros=P=>Object.fromEntries(Object.entries(P).map(([k,v])=>[k,new Float64Array(v.length)]));
function trainer(model,data,seed,{batch=16,lr=.01,adam=true}={}){const r=rng(seed+99),m=zeros(model.P),v=zeros(model.P);let t=0;
  return()=>{const g=zeros(model.P);let L=0,n=0;for(let i=0;i<batch;i++){const o=model.run(data[Math.floor(r()*data.length)],g);L+=o.loss;n+=o.n}t++;
    for(const k in g){const p=model.P[k],G=g[k],M=m[k],S=v[k];for(let i=0;i<p.length;i++){const e=G[i]/n;if(adam){M[i]=.9*M[i]+.1*e;S[i]=.999*S[i]+.001*e*e;p[i]-=lr*(M[i]/(1-.9**t))/(Math.sqrt(S[i]/(1-.999**t))+1e-8)}else p[i]-=lr*e}}
    return L/n/Math.LN2}}
function score(model,stories){let L=0,n=0,hit={from:0,looked:0},tot={from:0,looked:0};for(const s of stories){const ids=encode(s.text),o=model.run(ids);L+=o.loss;n+=o.n;
    for(let i=0;i<o.n;i++){const w=VOCAB[ids[i]];if(w in hit){tot[w]++;let b=0;for(let u=1;u<VOCAB.length;u++)if(o.pr[i*VOCAB.length+u]>o.pr[i*VOCAB.length+b])b=u;if(b===ids[i+1])hit[w]++}}}
  return{bits:L/n/Math.LN2,place:hit.from/tot.from,colour:hit.looked/tot.looked}}
const size=m=>Object.values(m.P).reduce((s,a)=>s+a.length,0);
G.AT={rng,story,corpus,encode,VOCAB,ID,attention,windowNet,trainer,score,zeros,size,HELD,NAMES,PLACES,COLOURS,THINGS};
})(typeof window==='undefined'?globalThis:window);
