// Le discours de 1921 en douze plans. GSAP anime des valeurs simples (S), et chaque plan les dessine à sa façon.
if(window.gsap&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
document.body.classList.add('anime');
const $=(q,r=document)=>[...r.querySelectorAll(q)],{g:TRACES,m:MOTS}=LETTRES,cache={};
const css=getComputedStyle(document.documentElement),coul=n=>css.getPropertyValue('--'+n).trim();
const ROSE=coul('rose'),JAUNE=coul('jaune'),ORANGE=coul('orange'),VERT=coul('vert2'),NEIGE=coul('neige'),NUIT='#141824';
const trace=k=>cache[k]||(cache[k]=new Path2D(TRACES[k]));
const hasard=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const borne=(x,a=0,b=1)=>x<a?a:x>b?b:x,mele=(a,b,t)=>a+(b-a)*t,lisse=(a,b,x)=>{x=borne((x-a)/(b-a));return x*x*(3-2*x)};

// Dessine un mot : y est le haut des capitales, h leur hauteur. Les accents et les virgules dépassent, comme en vraie typo.
const CAP=LETTRES.c;
function mot(c,cle,x,y,w,h,trait){
  if(h<.5||w<.5)return;
  const m=MOTS[cle],[x0,,x1]=m.b,ex=w/(x1-x0),ey=h/CAP[cle[0]];
  c.save();c.translate(x,y+h);c.scale(ex,ey);c.translate(-x0,0);
  if(trait)c.lineWidth=trait/Math.sqrt(ex*ey);
  for(const [k,dx] of m.l){c.translate(dx,0);trait?c.stroke(trace(k)):c.fill(trace(k));c.translate(-dx,0)}
  c.restore();
}
// hauteur naturelle des capitales pour cette largeur, et ce qui dépasse au-dessus (accents) et au-dessous (virgules)
const nat=(k,w)=>{const b=MOTS[k].b;return w*CAP[k[0]]/(b[2]-b[0])};
const acc=k=>Math.max(0,-MOTS[k].b[1]/CAP[k[0]]-1.04),desc=k=>Math.max(0,MOTS[k].b[3]/CAP[k[0]]-.04);
// Empile des lignes centrées dans l'écran : même espace entre toutes les lignes, assez grand pour l'accent ou la virgule le plus long
function pile(K,x,w,ft,max,cy){
  let h=K.map((k,i)=>nat(k,w)*ft[i]),g=h.reduce((a,b)=>a+b)/h.length*.17;
  h.forEach((v,i)=>{if(i)g=Math.max(g,acc(K[i])*v*1.25);if(i<h.length-1)g=Math.max(g,desc(K[i])*v*1.3)});
  let t=h.reduce((a,b)=>a+b)+g*(h.length-1);if(t>max){const r=max/t;h=h.map(v=>v*r);g*=r;t=max}
  let y=cy-t/2;const L=K.map((k,i)=>{const l=[k,x,y,w,h[i]];y+=h[i]+g;return l});
  return{L,g,t,haut:cy-t/2-acc(K[0])*h[0],bas:cy+t/2+desc(K[K.length-1])*h[h.length-1]};
}
let HT=0; // hauteur totale du cadre, un peu plus que l'écran quand la barre du navigateur est repliée
const marge=W=>W<1000?Math.max(20,W*.055):W*.04,fond=(c,W,H,k)=>{c.fillStyle=k;c.fillRect(0,0,W,HT)};
const E=()=>borne(innerWidth*.075,52,92);

const PLANS={
// 1. Il s'adresse à chacun : le mot qu'on lit prend toute la place et comprime les autres
ouverture(){
  const S={a:1,b:.3,c:.3,d:.3},K=W=>W<1000?['G:MESDEMOISELLES,','G:MESDAMES,','G:MESSIEURS,','G:MES CHERS CAMARADES,']:['B:MESDEMOISELLES,','B:MESDAMES,','B:MESSIEURS,','G:MES CHERS CAMARADES,'];
  const T=(W,H)=>H*(W<H?.46:.78);
  return{S,c:['rose','rose'],zone:(W,H)=>[(H-T(W,H))/2,(H+T(W,H))/2],tl(t){const e='power3.inOut',o={duration:.19,ease:e};
    t.to(S,{a:.3,b:1,...o},.1).to(S,{b:.3,c:1,...o},.34).to(S,{c:.3,d:1,...o},.58).to(S,{a:.5,b:.5,c:.5,d:.5,duration:.13,ease:e},.79)},
  dessine(c,W,H){fond(c,W,H,ROSE);c.fillStyle='#000';const m=marge(W),k=K(W),L=[S.a,S.b,S.c,S.d],t=T(W,H),g=t*.028,d=k.map(q=>desc(q)*.9),u=(t-3*g)/L.reduce((a,p,i)=>a+p*(1+d[i]),0);let y=(H-t)/2;
    L.forEach((p,i)=>{const h=u*p;mot(c,k[i],m,y,W-2*m,h);y+=h*(1+d[i])+g})}}
},
// 2. Sept ans en arrière : le compteur redescend de 1921 à 1914, et la nuit tombe
rembobine(){
  const S={v:1921,n:0};let avant=1921,flou=0;
  const boite=(W,H)=>{const m=marge(W),g=W*.018,l=(W-2*m-3*g)/4;return[m,g,l,Math.min(H*.62,l*(W<H?1.75:1.6))]};
  return{S,c:['rose','nuit'],zone:(W,H)=>{const h=boite(W,H)[3];return[(H-h)/2,(H+h)/2]},tl(t){t.to(S,{v:1914,duration:.74,ease:'power2.inOut'},.08).to(S,{n:1,duration:.5,ease:'power1.inOut'},.36)},
  dessine(c,W,H){fond(c,W,H,ROSE);const[m,g,l,h]=boite(W,H),y=(H-h)/2;
    flou=mele(flou,borne(Math.abs(S.v-avant)*3),.3);avant=S.v;
    const f=S.v-Math.floor(S.v),v=Math.floor(S.v)+lisse(.22,.78,f),u=v-1910,un=u%10,di=u>=9&&u<=10?1+(u-9):u>10?2:1;
    const rouleaux=[[1],[9],[di],[un]];
    const chiffres=()=>rouleaux.forEach(([r],i)=>{const x=m+i*(l+g);c.save();c.beginPath();c.rect(x-g/2,y-h*.03,l+g,h*1.06);c.clip();
      for(let q=flou>.05&&i>1?3:0;q>=0;q--){c.globalAlpha=q?.16*flou:1;const b=Math.floor(r);
        for(const d of[b-1,b,b+1]){const dy=(d-r)*(h*1.12)-q*h*.07;if(Math.abs(dy)<h*1.12)mot(c,'B:'+((d+10)%10===3?4:(d+10)%10),x,y+dy,l,h)}}
      c.restore()});
    c.fillStyle='#000';chiffres();c.save();c.beginPath();c.rect(0,0,W,HT*S.n);c.clip();fond(c,W,H,NUIT);c.fillStyle='#fff';chiffres();c.restore()}}
},
// 3. L'orage du 1er août : chaque phrase est éclairée par un éclair, puis l'affiche de mobilisation tombe
orage(el){
  const S={e0:0,e1:0,e2:0,e3:0,f:0,x:.5,a:0},P=$('.eclairs p',el),K=[.3,.7,.42,.62];let B=[],cle='';
  const eclair=(n,W,H)=>{let p=[[K[n]*W,-10],[(K[n]+(hasard(n+9)-.5)*.3)*W,H*.5]];
    for(let d=0,a=H*.17;d<6;d++,a*=.55){const q=[p[0]];for(let i=1;i<p.length;i++){const A=p[i-1],Z=p[i];q.push([(A[0]+Z[0])/2+(hasard(n*99+d*31+i)-.5)*a*1.5,(A[1]+Z[1])/2+(hasard(n*57+d*17+i)-.5)*a*.4],Z)}p=q}return p};
  const affiche=(W,H)=>pile(['B:C’EST LA','B:MOBILISATION !'],marge(W),W-2*marge(W),W<H?[1.5,2]:[1,1.7],H*(W<H?.5:.8),H/2);
  return{S,vivant:1,c:['nuit','blanc'],zone:(W,H)=>[0,affiche(W,H).bas],tl(t){P.forEach((p,i)=>{const d=.03+i*.19;
      t.set(S,{x:K[i]},d).fromTo(S,{['e'+i]:0},{['e'+i]:1,duration:.03,ease:'power3.in'},d).fromTo(S,{f:0},{f:1,duration:.012,ease:'none',immediateRender:false},d+.022)
       .fromTo(p,{autoAlpha:i?0:.3},{autoAlpha:1,duration:.01,ease:'none'},d+.014).to(S,{f:0,duration:.12,ease:'power2.out'},d+.036).to(S,{['e'+i]:2,duration:.1,ease:'power1.in'},d+.036)
       .to(p,{autoAlpha:0,duration:.012,ease:'none'},d+.186)});
      t.to(S,{a:1,duration:.1,ease:'power3.in'},.8)},
  dessine(c,W,H,T){if(cle!==W+'x'+H){cle=W+'x'+H;B=[0,1,2,3].map(n=>eclair(n,W,H))}
    fond(c,W,H,NUIT);
    if(S.f>.01){const r=c.createRadialGradient(S.x*W,H*.2,0,S.x*W,H*.2,Math.max(W,H)*.9);r.addColorStop(0,`rgba(168,190,255,${.62*S.f})`);r.addColorStop(1,'rgba(168,190,255,0)');c.fillStyle=r;c.fillRect(0,0,W,HT)}
    c.strokeStyle='rgba(190,205,240,.26)';c.lineWidth=1.2;c.beginPath();
    for(let i=0;i<W/9;i++){const y=(hasard(i)*HT+T*(900+500*hasard(i+7)))%(HT+60)-60,x=hasard(i+3)*W*1.1;c.moveTo(x,y);c.lineTo(x-5,y+34)}c.stroke();
    c.lineCap='round';c.lineJoin='round';
    B.forEach((p,i)=>{const e=S['e'+i];if(e<=0||e>=2)return;const n=Math.ceil(p.length*Math.min(1,e)),al=e>1?2-e:1;
      for(const[l,s]of[[W*.022,`rgba(140,170,255,${.16*al})`],[Math.max(3,W*.006),`rgba(255,255,255,${al})`]]){c.lineWidth=l;c.strokeStyle=s;c.beginPath();p.slice(0,n).forEach((q,j)=>j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()}
      c.lineWidth=Math.max(1.5,W*.0025);for(const k of[14,27,40])if(k<n){let[x,y]=p[k];c.beginPath();c.moveTo(x,y);for(let j=1;j<7;j++){x+=(k%2?1:-1)*W*.022*hasard(k+j+i);y+=H*.028*(.4+hasard(k*j+i));c.lineTo(x,y)}c.stroke()}});
    if(S.a>0){c.save();c.translate(0,HT*(S.a-1));fond(c,W,H,'#fff');c.fillStyle='#000';for(const l of affiche(W,H).L)mot(c,...l);c.restore()}}}
},
// 4. La guerre arrive droit sur nous : on traverse chaque mot, et l'encre finit par tout recouvrir
tunnel(){
  const S={z0:.43,z1:0,z2:0,z3:0,z4:0},G=[['B:C’EST LA','B:GUERRE,'],['B:C’EST LA','B:FOLIE,'],['B:C’EST LA','B:BARBARIE'],['G:QUI REPREND'],['B:SES DROITS.']];let B=[],cle='';
  const lignes=(g,W,H)=>{const w=W*(W<H?.74:.72);return pile(g,(W-w)/2,w,g.map(k=>W<H?(k[0]==='B'?1.6:1.2):1),H*(W<H?.42:.7),H/2)};
  const bloc=(c,g,W,H)=>{const L=lignes(g,W,H).L;
    // le point d'encre le plus épais près du centre : c'est par là qu'on passe
    const dedans=(X,Y)=>L.some(([k,x,y,w,h])=>{const m=MOTS[k],[x0,,x1]=m.b;if(X<x||X>x+w||Y<y||Y>y+h)return false;const u=(X-x)*(x1-x0)/w+x0,v=(Y-y-h)*CAP[k[0]]/h;return m.l.some(([q,dx])=>o.isPointInPath(trace(q),u-dx,v))});
    const o=document.createElement('canvas').getContext('2d');let best=[W/2,H/2,-1];
    for(let i=0;i<500;i++){const a=i*2.4,r=Math.sqrt(i/500)*Math.min(W,H)*.42,X=W/2+Math.cos(a)*r,Y=H/2+Math.sin(a)*r;if(!dedans(X,Y))continue;let e=0;
      while(e<W*.06&&[0,1,2,3,4,5,6,7].every(j=>dedans(X+Math.cos(j*.785)*(e+2),Y+Math.sin(j*.785)*(e+2))))e+=2;
      const note=e-r/Math.min(W,H)*W*.02;if(note>best[2])best=[X,Y,note]}
    let clair=2;while(clair<W*.2&&[0,1,2,3,4,5,6,7,8,9,10,11].every(j=>dedans(best[0]+Math.cos(j*.5236)*clair,best[1]+Math.sin(j*.5236)*clair)))clair+=.5;
    return{L,o:best,max:Math.max(120,Math.hypot(W,HT)/clair*1.25)}};
  return{S,c:['blanc','noir'],zone:(W,H)=>[lignes(G[0],W,H).haut,H*.42],tl(t){[0,1,2,3,4].forEach(i=>t.to(S,{['z'+i]:1,duration:.3,ease:'slow(0.38,0.86,false)'},i*.148))},
  dessine(c,W,H){if(cle!==W+'x'+H){cle=W+'x'+H;B=G.map(g=>bloc(c,g,W,H))}
    fond(c,W,H,'#fff');c.globalCompositeOperation='difference';c.fillStyle='#fff';
    B.forEach((b,i)=>{const z=S['z'+i];if(z<=0)return;const e=Math.exp(mele(-Math.log(b.max),Math.log(b.max),z));
      if(z>=.999){c.fillRect(0,0,W,HT);return}
      c.save();c.translate(b.o[0],b.o[1]);c.scale(e,e);c.translate(-b.o[0],-b.o[1]);for(const r of b.L)mot(c,...r);c.restore()});
    c.globalCompositeOperation='source-over'}}
},
// 5. Un sou par jour : les pièces tombent et font quinze piles, une par mois
sous(el){
  const S={n:0,q:0},N=456,leg=$('.legende',el)[0];
  const chute=t=>t<.72?(t/.72)**2:1-Math.sin((t-.72)/.28*Math.PI)*.035;
  const titre=(W,H)=>{const m=marge(W),w=W-2*m,P=W<H,h1=P?nat('B:UN SOU',w*.56)*1.7:Math.min(H*.19,nat('B:UN SOU',w*.56)),h=P?nat('G:PENDANT QUINZE MOIS,',w)*1.1:H*.1,y=P?H*.08:H*.06;return{m,w,P,h1,h,y,y2:y+h1+h*.42}};
  return{S,c:['rose','rose'],zone:(W,H)=>[titre(W,H).y,H-marge(W)*.8],tl(t){t.to(S,{n:N+30,duration:.8,ease:'power1.inOut'},.06).to(S,{q:1,duration:.09,ease:'power3.inOut'},.47).fromTo(leg,{autoAlpha:0},{autoAlpha:1,duration:.03,ease:'none'},.9)},
  dessine(c,W,H){fond(c,W,H,ROSE);const{m,w,P,h1,h,y,y2}=titre(W,H);
    const col=w/15,rx=col*.43,ry=rx*(P?.34:.24),ep=Math.min(((P?H*.36:H-m-y2-h*1.5)-ry*3)/31.5,rx*(P?.85:.42)),bas=H-m*.8-ry;
    c.lineWidth=Math.max(.7,ep*.09);c.strokeStyle='#4d2a10';
    for(let i=0;i<N;i++){const a=S.n-i;if(a<=0)break;const k=Math.floor(i/N*15),r=i-Math.ceil(k*N/15),f=chute(borne(a/28)),X=m+col*(k+.5)+(hasard(i)-.5)*rx*.16,Y=mele(-H*.1,bas-r*ep,f);
      c.fillStyle=i%2?'#8f5426':'#9d5f2d';c.beginPath();c.ellipse(X,Y,rx,ry,0,0,Math.PI);c.lineTo(X-rx,Y-ep);c.ellipse(X,Y-ep,rx,ry,0,Math.PI,0,true);c.closePath();c.fill();c.stroke();
      c.fillStyle='#c98a4b';c.beginPath();c.ellipse(X,Y-ep,rx,ry,0,0,6.29);c.fill();c.stroke()}
    c.fillStyle='#000';mot(c,'B:UN SOU',m,y,w*.56,h1);mot(c,'G:PAR JOUR',m+w*.595,y,w*.405,h1);
    c.save();c.beginPath();c.rect(0,y2-h*.3,W,h*1.55);c.clip();mot(c,'G:PENDANT QUINZE MOIS,',m,y2-S.q*h*1.6,w,h);mot(c,'G:POUR FAIRE CE MÉTIER LÀ)',m,y2+(1-S.q)*h*1.6,w,h);c.restore()}}
},
// 6. Les hivers : la neige monte et avale les mots
hiver(){
  const S={s:0,y:0},K=['B:AH ! CES HIVERS,','G:CES LONGS HIVERS','G:PASSÉS EN LIGNE,','B:SANS ABRI,','B:SANS FEU,','B:SANS SOMMEIL','G:ET LES PIEDS GELÉS,'];
  const texte=(W,H)=>pile(K,marge(W),W-2*marge(W),K.map(k=>W<H?(k[0]==='B'?1.45:1.1):1),W<H?H*.6:1e5,H/2);
  return{S,vivant:1,c:['nuit','neige'],zone:(W,H)=>{const t=texte(W,H);return[0,t.t>H*.84?H*.92:t.bas]},tl(t){t.to(S,{y:1,duration:.8,ease:'sine.inOut'},.1).to(S,{s:1,duration:.72,ease:'sine.in'},.24)},
  dessine(c,W,H,T){const t=texte(W,H),dy=t.t>H*.84?mele(H*.1,H*.92-t.t,S.y)-(H-t.t)/2:0,niv=mele(HT*1.1,-H*.16,S.s);
    const lignes=()=>{for(const[k,x,y,w,h]of t.L)if(y+dy<HT&&y+dy+h*1.3>0)mot(c,k,x,y+dy,w,h)};
    fond(c,W,H,'#1c2836');c.fillStyle='#fff';lignes();
    for(let i=0;i<Math.min(420,W*H/2600);i++){const p=hasard(i),r=1+p*p*W*.006+p*1.8,v=40+p*170,y=(hasard(i+50)*HT*1.2+T*v+S.y*H*(.4+p*2))%(HT*1.2)-H*.1,x=(((hasard(i+90)*W*1.3-T*(18+p*60)+Math.sin(T*(.6+p)+i)*16)%(W*1.2))+W*1.2)%(W*1.2)-W*.1;c.globalAlpha=.35+p*.65;c.beginPath();c.arc(x,y,r,0,6.29);c.fill()}
    c.globalAlpha=1;c.save();c.beginPath();c.moveTo(0,HT+5);for(let x=0;x<=W+20;x+=20)c.lineTo(x,niv+Math.sin(x/W*5+1)*H*.035+Math.sin(x/W*13+2+S.s*4)*H*.012);c.lineTo(W+20,HT+5);c.closePath();c.clip();fond(c,W,H,NEIGE);c.fillStyle='#000';lignes();c.restore()}}
},
// 7. À petit feu : les lettres brûlent par le bas, la chaleur les fait trembler
feu(){
  const S={b:0},o=document.createElement('canvas'),q=o.getContext('2d'),K=['G:MÉRITENT D’ÊTRE','B:GRILLÉS','B:À PETIT FEU'];
  const texte=(W,H)=>{const m=marge(W)+W*.012;return pile(K,m,W-2*m,W<H?[1.05,1.75,1.5]:[1,1.05,1],H*(W<H?.5:.8),H/2)};
  return{S,vivant:1,c:['noir','noir'],zone:(W,H)=>{const t=texte(W,H);return[t.haut,t.bas]},tl(t){t.to(S,{b:1,duration:.84,ease:'power1.inOut'},.1)},
  dessine(c,W,H,T){const e=.8;if(o.width!==Math.round(W*e)||o.height!==Math.round(H*e)){o.width=Math.round(W*e);o.height=Math.round(H*e)}
    const f=mele(H*1.12,-H*.22,S.b);q.setTransform(e,0,0,e,0,0);q.clearRect(0,0,W,H);
    q.globalCompositeOperation='source-over';q.fillStyle='#fff';
    for(const l of texte(W,H).L)mot(q,...l);
    const d=q.createLinearGradient(0,f-H*.3,0,f+H*.5);[[0,'#fff3d6'],[.25,'#ffd84a'],[.38,'#ff8a1c'],[.5,'#d92a10'],[.72,'#5e1408'],[1,'#2a0a05']].forEach(s=>d.addColorStop(...s));q.globalCompositeOperation='source-in';q.fillStyle=d;q.fillRect(0,0,W,H);
    fond(c,W,H,'#000');const l=c.createLinearGradient(0,f-H*.35,0,f+H*.3);l.addColorStop(0,'rgba(120,20,0,0)');l.addColorStop(.55,'rgba(190,50,5,.5)');l.addColorStop(1,'rgba(60,8,0,0)');c.fillStyle=l;c.fillRect(0,0,W,HT);
    const pas=4;for(let y=0;y<H;y+=pas){const u=(y-f)/(H*.2),k=Math.exp(-u*u),a=W*.0012+k*W*.013,dx=Math.sin(y*.036+T*6)*a+Math.sin(y*.083+T*9.5)*a*.45;c.drawImage(o,0,y*e,W*e,pas*e,dx,y,W,pas+.6)}
    c.globalCompositeOperation='lighter';const vie=Math.sin(borne(S.b)*Math.PI)**.5;
    for(let i=0;i<190;i++){const r=hasard(i),p=(T*(.16+r*.3)+hasard(i+4))%1,x=hasard(i+8)*W+Math.sin(T*2+i+p*7)*W*.02,y=f+H*.12-p*H*(.35+r*.4),z=(1-p)*(1.2+r*W*.004+r*1.6);c.fillStyle=`rgba(255,${90+130*(1-p)|0},30,${(1-p)*vie})`;c.fillRect(x,y,z,z*1.5)}
    c.globalCompositeOperation='source-over'}}
},
// 8. Toujours les mêmes : la phrase laisse des copies d'elle-même, encore et encore. Puis plus rien.
memes(){
  const S={n:0,r:0,c:0},cle=P=>P?'G:TOUJOURS LES MÊMES':'B:TOUJOURS LES MÊMES';
  const fin=(W,H)=>pile(['G:QUI SE FONT','B:TUER »'],marge(W),W-2*marge(W),W<H?[1.1,1.75]:[.9,1.15],H*(W<H?.5:.8),H/2);
  const mur=(W,H)=>{const m=marge(W),w=W-2*m,P=W<H,w0=P?w*.5:w*.26,h0=nat('G:« CE SONT',w0)*1.05,h=nat(cle(P),w)*(P?1.1:1),pas=h*(1+acc(cle(P))*1.25),g=h*(P?.5:.42),N=Math.min(6,Math.floor((H*.88-h0-g-h)/pas));return{m,w,P,w0,h0,h,pas,N,y:(H-h0-g-h-pas*N)/2,y0:(H-h0-g-h-pas*N)/2+h0+g}};
  return{S,vivant:1,c:['rose','noir'],zone:(W,H)=>[mur(W,H).y,fin(W,H).bas],tl(t){t.to(S,{n:1,duration:.36,ease:'power2.out'},.1).to(S,{r:1,duration:.24,ease:'none'},.46).to(S,{c:1,duration:.001},.74)},
  dessine(c,W,H,T){
    if(S.c>.5){fond(c,W,H,'#000');c.fillStyle=ROSE;for(const l of fin(W,H).L)mot(c,...l);return}
    const{m,w,P,w0,h0,h,pas,N,y,y0}=mur(W,H),K=cle(P);fond(c,W,H,ROSE);c.fillStyle='#000';mot(c,'G:« CE SONT',m,y,w0,h0);
    for(let i=N;i>0;i--){const Y=y0+pas*i*S.n,x=m+Math.sin(T*1.1-i*.55)*W*.008*S.n*Math.min(1,i/2),plein=S.r*N>=i;
      c.fillStyle=c.strokeStyle=ROSE;mot(c,K,x,Y,w,h);if(plein)mot(c,K,x,Y,w,h,W*.007);c.fillStyle=c.strokeStyle='#000';
      if(plein)mot(c,K,x,Y,w,h);else{c.globalAlpha=(1-i/(N+3))**.8;mot(c,K,x,Y,w,h,Math.max(1.2,W*.0016));c.globalAlpha=1}}
    c.strokeStyle=ROSE;mot(c,K,m,y0,w,h,W*.007);c.fillStyle='#000';mot(c,K,m,y0,w,h)}}
},
// 9. Sa bonne grosse voix : chaque lettre s'épaissit quand la voix passe dessus
voix(el){
  const S={p:0},L=$('i',el),bloc=$('.ligne',el);
  return{S,vivant:1,c:['jaune','jaune'],zone:(W,H)=>{const h=bloc.reduce((a,l)=>a+l.offsetHeight,0);return[(H-h)/2,(H+h)/2]},tl(t){t.to(S,{p:1,duration:.86,ease:'none'},.06)},
  dessine(c,W,H,T){const n=L.length;L.forEach((l,i)=>{const d=S.p*(n+7)-i,v=lisse(0,6,d),o=v*(1-lisse(7,16,d))*Math.sin(T*9-i*.7)*60;l.style.fontWeight=Math.round(borne(400+v*470+o,400,900));l.style.opacity=(.16+.84*lisse(0,2,d)).toFixed(3);l.style.transform=`scaleY(${(1+.22*Math.sin(borne(d/8)*Math.PI)).toFixed(3)})`})}}
},
// 10. Ils ont tout donné : les mots partent en poussière, le vent les emporte
poussiere(el){
  const S={p0:0,p1:0,p2:0,p3:0},K=['B:LEUR JEUNESSE,','B:LEUR AMOUR,','G:LEURS ESPÉRANCES,','B:LEUR VIE…'],seul=$('.seul',el)[0];let cle='',R=[];
  const texte=(W,H)=>pile(K,marge(W),W-2*marge(W),W<H?[1.9,1.9,1.2,2]:[1.1,1.1,1,1.1],H*(W<H?.5:.82),H/2);
  const prepare=(W,H)=>{const o=document.createElement('canvas'),q=o.getContext('2d',{willReadFrequently:true});
    R=texte(W,H).L.map(([k,x0,y0,w,h])=>{const dy=h*.35,s=Math.max(2.4,Math.sqrt(W*h/9000));o.width=W;o.height=Math.ceil(h*1.7);mot(q,k,x0,dy,w,h);const d=q.getImageData(0,0,W,o.height).data,P=[];for(let y=s/2;y<o.height;y+=s)for(let x=s/2;x<W;x+=s)if(d[(Math.floor(y)*W+Math.floor(x))*4+3]>120)P.push(x,y-dy,Math.random(),Math.random());return{k,x:x0,y:y0,w,h,P,s}})};
  return{S,vivant:1,c:['vert2','vert2'],zone:(W,H)=>[texte(W,H).haut,H/2+30],tl(t){[0,1,2,3].forEach(i=>t.to(S,{['p'+i]:1,duration:.23,ease:'power1.in'},.12+i*.165));t.fromTo(seul,{autoAlpha:0},{autoAlpha:1,duration:.06,ease:'none'},.83)},
  dessine(c,W,H,T){W=Math.round(W);if(cle!==W+'x'+H){cle=W+'x'+H;prepare(W,H)}
    fond(c,W,H,VERT);c.fillStyle='#000';R.forEach((r,i)=>{const p=S['p'+i];if(p>=1)return;if(p<=0){mot(c,r.k,r.x,r.y,r.w,r.h);return}
      const A=r.P,s=r.s+.6;for(let j=0;j<A.length;j+=4){const a=borne(p*1.7-(1-A[j]/W)*.6-A[j+3]*.1);if(a>=1)continue;const e=a*a,z=s*(1-a*.85);c.fillRect(A[j]+e*W*(.3+.75*A[j+2])-s/2,r.y+A[j+1]-e*H*(.04+.3*A[j+3])+Math.sin(A[j+2]*20+T*2+a*5)*e*26-s/2,z,z)}})}}
},
// 11. Rendre gorge : la mâchoire serre, et les pièces ressortent
gorge(){
  const S={j:0,k:0,m:0};
  const texte=(k,W,H)=>pile(k?['B:AUX PROFITEURS','G:DE LA GUERRE']:['B:FAIRE RENDRE','B:GORGE'],marge(W),W-2*marge(W),W<H?(k?[1.9,1.35]:[1.9,1.9]):(k?[1.5,1.1]:[1.3,1.2]),H*(W<H?.42:.76),H/2);
  return{S,c:['orange','orange'],zone:(W,H)=>[texte(0,W,H).haut,texte(1,W,H).bas],tl(t){t.to(S,{j:.12,duration:.08,ease:'power2.out'},.12).to(S,{j:.06,duration:.06,ease:'sine.inOut'},.21).to(S,{j:.485,duration:.24,ease:'power2.in'},.28).to(S,{m:1,duration:.42,ease:'none'},.38).set(S,{k:1},.55).to(S,{j:0,duration:.2,ease:'power3.inOut'},.64)},
  dessine(c,W,H){fond(c,W,H,ORANGE);const J=H*S.j,b=texte(S.k,W,H),z=Math.min(1,Math.max(.01,(H-2*J-H*.02*(1-S.j*2))/b.t)),serre=1-z;c.fillStyle='#000';
    for(const[k,x,y,w,h]of b.L)mot(c,k,x-w*.02*serre,H/2+(y-H/2)*z,w*(1+.04*serre),h*z);
    const dents=W<H?9:16,l=W/dents;for(const s of[-1,1]){const b=s<0?J:HT-(HT-H/2)*S.j*2;c.beginPath();c.moveTo(0,s<0?-5:HT+5);c.lineTo(0,b);for(let i=0;i<dents;i++){c.lineTo((i+.5)*l,b-s*Math.min(J*.35,H*.035));c.lineTo((i+1)*l,b)}c.lineTo(W,s<0?-5:HT+5);c.fill()}
    if(S.m>0&&S.m<1){const R=Math.max(9,W*.017);c.lineWidth=1.5;c.strokeStyle='#4d2a10';for(let i=0;i<110;i++){const a=S.m*1.5-hasard(i)*.42;if(a<=0)continue;const vx=(hasard(i+5)-.5)*W*1.1,vy=-H*(.5+hasard(i+6)*.95),X=W*(.12+.76*hasard(i+7))+vx*a,Y=H/2+vy*a+H*1.9*a*a;if(Y>HT+R)continue;const t=Math.abs(Math.cos(a*14+i));c.fillStyle='#c98a4b';c.beginPath();c.ellipse(X,Y,R,R*(.18+.82*t),hasard(i)*3,0,6.29);c.fill();c.stroke()}}}}
},
// 12. « À bas » tombe et écrase « la guerre »
abas(){
  const S={f:0,q:0,s:0,e:0,k:0,a:0,b:0,c:0};
  const fin=(W,H)=>pile(['B:À BAS','B:LA GUERRE !','G:VIVE LA FRANCE,','G:VIVE LA RÉPUBLIQUE','G:ET VIVE L’HUMANITÉ.'],marge(W),W-2*marge(W),W<H?[1.6,1.7,1.15,1.1,1.1]:[1,1,.9,.9,.9],H*(W<H?.56:.84),H/2);
  const debut=(W,H)=>H*(W<H?.21:.52);
  return{S,c:['jaune','jaune'],zone:(W,H)=>{const b=fin(W,H).bas;return[b-debut(W,H),b]},tl(t){t.to(S,{f:1,duration:.17,ease:'power3.in'},.16).to(S,{q:1,duration:.025,ease:'power2.out'},.33).to(S,{q:0,duration:.13,ease:'elastic.out(1.1,.35)'},.355).fromTo(S,{s:1},{s:0,duration:.15,ease:'power1.out',immediateRender:false},.33).to(S,{e:1,duration:.26,ease:'power2.out'},.33)
      .to(S,{k:1,duration:.13,ease:'power3.inOut'},.55);['a','b','c'].forEach((k,i)=>t.to(S,{[k]:1,duration:.1,ease:'back.out(1.6)'},.62+i*.07))},
  dessine(c,W,H){fond(c,W,H,JAUNE);c.save();if(S.f>=1&&S.s>0)c.translate(Math.sin(S.s*47)*S.s*W*.012,Math.cos(S.s*39)*S.s*H*.018);c.fillStyle='#000';
    const F=fin(W,H),bas=F.bas,P=W<H,m=marge(W),w=W-2*m,g=H*.02,plat=H*(P?.032:.05),hA=P?nat('B:À BAS',w)*2:H*.52;
    const fA=mele(-H*.03,bas-plat-g,S.f),hq=hA*(1-S.q*.16),yG=Math.max(bas-debut(W,H),fA+g),t=S.k,large=1+.05*S.q,[A,G,...V]=F.L;
    mot(c,A[0],(W-w*large)/2,mele(fA-hq,A[2],t),w*large,mele(hq,A[4],t));
    mot(c,G[0],m,mele(yG,G[2],t),w,mele(bas-yG,G[4],t));
    V.forEach(([k,x,y,l,h],i)=>{const p=S['abc'[i]];if(p>0)mot(c,k,x,y+h*(1-p),l,h*p)});
    if(S.e>0&&S.e<1)for(let i=0;i<70;i++){const s=i%2?1:-1,r=hasard(i),v=.15+r*.75,X=W/2+s*(W*.1+W*.75*hasard(i+3)*S.e+W*.38*hasard(i+4)),Yy=bas-plat-H*v*.55*S.e*(1.9-S.e*1.9)*1.6,z=(1-S.e)*W*.022*(.3+r);c.save();c.translate(X,Yy);c.rotate(S.e*6*(r-.5)*4);c.fillRect(-z/2,-z/2,z,z*.7);c.restore()}
    c.restore()}}
}};

const actifs=new Set(),A1=$('.clip').map(el=>{const P=PLANS[el.dataset.clip](el),cv=el.querySelector('canvas');return{el,P,cv,c:cv&&cv.getContext('2d'),W:0,H:0,HT:0,X:0,dernier:''}});
const sonde=document.createElement('div');sonde.style.cssText='position:absolute;visibility:hidden;height:var(--hs)';document.body.append(sonde);
// Quand un plan et le texte voisin ont le même papier, on les rapproche : l'espace entre les deux est toujours E, jamais un écran vide
function placer(){
  const e=E(),papier=n=>(n.getAttribute('style')||'').match(/--p:\s*var\(--(\w+)/)?.[1]||(n.classList.contains('feuille')?'rose':'');
  for(const A of A1){const b=A.el.firstElementChild;A.W=b.clientWidth;A.HT=b.clientHeight;A.H=Math.min(sonde.offsetHeight,A.HT);HT=A.HT;[A.haut,A.bas]=A.P.zone(A.W,A.H);A.X=0;A.el.style.marginTop=''}
  for(const A of A1){const av=A.el.previousElementSibling,ap=A.el.nextElementSibling,suivant=A1.find(B=>B.el===ap);
    if(suivant){if(suivant.P.c[0]===A.P.c[1]){A.X=Math.max(0,A.HT-A.bas-e);ap.style.marginTop=-A.X+'px'}}
    else if(ap&&papier(ap)===A.P.c[1]){A.X=Math.max(0,A.HT-A.bas-(ap.classList.contains('reste')?0:e));ap.style.marginTop=-A.X+'px';ap.style.paddingTop=0}
    if(!A1.some(B=>B.el===av)&&papier(av)===A.P.c[0]){av.style.paddingBottom=0;A.el.style.marginTop=-Math.max(0,Math.min(A.haut-e,av.offsetHeight))+'px'}}
}
placer();ScrollTrigger.addEventListener('refreshInit',placer);
A1.forEach(A=>{const{el,P,cv,c}=A;
  A.mesure=()=>{A.dernier='';if(!cv)return;const d=Math.min(devicePixelRatio||1,A.W<700?2:1.75);cv.width=Math.round(A.W*d);cv.height=Math.round(A.HT*d);c.setTransform(d,0,0,d,0,0)};
  const tl=gsap.timeline({scrollTrigger:{trigger:el,start:'top top',end:()=>'+='+Math.max(1,el.offsetHeight-A.HT-A.X),scrub:.55,invalidateOnRefresh:false}});P.tl(tl);tl.to({},{duration:.0001},.9999);
  ScrollTrigger.create({trigger:el,start:'top bottom+=10%',end:'bottom top-=10%',onToggle:s=>s.isActive?actifs.add(A):actifs.delete(A),onRefresh:s=>{A.mesure();s.isActive?actifs.add(A):actifs.delete(A)}});
  A.mesure();
});
gsap.ticker.add(T=>{for(const A of actifs){const S=A.P.S,k=A.P.vivant?0:A.W+'x'+A.H+Object.keys(S).map(q=>typeof S[q]==='number'?S[q].toFixed(4):'').join();if(k&&k===A.dernier)continue;A.dernier=k;HT=A.HT;if(A.c){A.c.globalAlpha=1;A.c.lineJoin='round'}A.P.dessine(A.c,A.W,A.H,T)}});

// Les 19 noms : celui qu'on lit est en noir
const noms=$('.generique li');ScrollTrigger.create({trigger:'.generique',start:'top bottom',end:'bottom top',onUpdate(){const m=innerHeight*.48;noms.forEach(n=>{const r=n.getBoundingClientRect();n.classList.toggle('lu',Math.abs(r.top+r.height/2-m)<r.height*.52)})}});
// L'encre remplit la phrase mot à mot
gsap.to('.encre span',{opacity:1,stagger:.1,duration:.18,ease:'none',scrollTrigger:{trigger:'.encre p',start:'top 78%',end:'bottom 55%',scrub:.4}});
// Les journaux tombent sur la table
$('.an1921 .face .presse').forEach((p,i)=>gsap.from(p,{y:-innerHeight*.5,scale:1.5,rotation:11,opacity:0,duration:.7,delay:innerWidth>900?i*.14:0,ease:'power3.in',scrollTrigger:{trigger:p.parentNode.children[innerWidth>900?0:i],start:'top 82%',toggleActions:'play none none none'}}));
document.fonts.ready.then(()=>ScrollTrigger.refresh());
}
