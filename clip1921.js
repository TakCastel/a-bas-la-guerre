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

// Dessine un mot étiré pour remplir exactement un rectangle, comme une lettre d'affiche en caoutchouc
function mot(c,cle,x,y,w,h,trait){
  if(h<.5||w<.5)return;
  const m=MOTS[cle],[x0,y0,x1,y1]=m.b,ex=w/(x1-x0),ey=h/(y1-y0);
  c.save();c.translate(x,y);c.scale(ex,ey);c.translate(-x0,-y0);
  if(trait)c.lineWidth=trait/Math.sqrt(ex*ey);
  for(const [k,dx] of m.l){c.translate(dx,0);trait?c.stroke(trace(k)):c.fill(trace(k));c.translate(-dx,0)}
  c.restore();
}
const haut=(cle,w)=>{const b=MOTS[cle].b;return w*(b[3]-b[1])/(b[2]-b[0])};
const marge=W=>Math.max(14,W*.03),fond=(c,W,H,k)=>{c.fillStyle=k;c.fillRect(0,0,W,H)};

const PLANS={
// 1. Il s'adresse à chacun : le mot qu'on lit prend toute la place et comprime les autres
ouverture(){
  const S={a:1,b:.2,c:.2,d:.2},K=['B:MESDEMOISELLES,','B:MESDAMES,','B:MESSIEURS,','G:MES CHERS CAMARADES,'];
  return{S,tl(t){const e='power3.inOut',o={duration:.19,ease:e};
    t.to(S,{a:.2,b:1,...o},.1).to(S,{b:.2,c:1,...o},.34).to(S,{c:.2,d:1,...o},.58).to(S,{a:.5,b:.5,c:.5,d:.7,duration:.16,ease:e},.84)},
  dessine(c,W,H){fond(c,W,H,ROSE);c.fillStyle='#000';const m=marge(W),g=H*.018,L=[S.a,S.b,S.c,S.d],T=L[0]+L[1]+L[2]+L[3];let y=m;
    L.forEach((p,i)=>{const h=(H-2*m-3*g)*p/T;mot(c,i===3&&W<H?'B:MES CHERS CAMARADES,':K[i],m,y,W-2*m,h);y+=h+g})}}
},
// 2. Sept ans en arrière : le compteur redescend de 1921 à 1914, et la nuit tombe
rembobine(){
  const S={v:1921,n:0};let avant=1921,flou=0;
  return{S,tl(t){t.to(S,{v:1914,duration:.74,ease:'power2.inOut'},.08).to(S,{n:1,duration:.5,ease:'power1.inOut'},.36)},
  dessine(c,W,H){fond(c,W,H,ROSE);const m=marge(W),g=W*.018,l=(W-2*m-3*g)/4,h=Math.min(H*.78,l*(W<H?4.8:2.9)),y=(H-h)/2;
    flou=mele(flou,borne(Math.abs(S.v-avant)*3),.3);avant=S.v;
    const f=S.v-Math.floor(S.v),v=Math.floor(S.v)+lisse(.22,.78,f),u=v-1910,un=u%10,di=u>=9&&u<=10?1+(u-9):u>10?2:1;
    const rouleaux=[[1],[9],[di],[un]];
    const chiffres=()=>rouleaux.forEach(([r],i)=>{const x=m+i*(l+g);c.save();c.beginPath();c.rect(x,y,l,h);c.clip();
      for(let q=flou>.05&&i>1?3:0;q>=0;q--){c.globalAlpha=q?.16*flou:1;const b=Math.floor(r);
        for(const d of[b-1,b,b+1]){const dy=(d-r)*(h+g)-q*h*.07;if(Math.abs(dy)<h+g)mot(c,'B:'+((d+10)%10===3?4:(d+10)%10),x,y+dy,l,h)}}
      c.restore()});
    c.fillStyle='#000';chiffres();c.save();c.beginPath();c.rect(0,0,W,H*S.n);c.clip();fond(c,W,H,NUIT);c.fillStyle='#fff';chiffres();c.restore()}}
},
// 3. L'orage du 1er août : chaque phrase est éclairée par un éclair, puis l'affiche de mobilisation tombe
orage(el){
  const S={e0:0,e1:0,e2:0,e3:0,f:0,x:.5,a:0},P=$('.eclairs p',el),K=[.3,.7,.42,.62];let B=[],cle='';
  const eclair=(n,W,H)=>{let p=[[K[n]*W,-10],[(K[n]+(hasard(n+9)-.5)*.3)*W,H*.5]];
    for(let d=0,a=H*.17;d<6;d++,a*=.55){const q=[p[0]];for(let i=1;i<p.length;i++){const A=p[i-1],Z=p[i];q.push([(A[0]+Z[0])/2+(hasard(n*99+d*31+i)-.5)*a*1.5,(A[1]+Z[1])/2+(hasard(n*57+d*17+i)-.5)*a*.4],Z)}p=q}return p};
  return{S,vivant:1,tl(t){P.forEach((p,i)=>{const d=.03+i*.19;
      t.set(S,{x:K[i]},d).fromTo(S,{['e'+i]:0},{['e'+i]:1,duration:.03,ease:'power3.in'},d).fromTo(S,{f:0},{f:1,duration:.012,ease:'none',immediateRender:false},d+.022)
       .fromTo(p,{autoAlpha:0},{autoAlpha:1,duration:.01,ease:'none'},d+.026).to(S,{f:0,duration:.12,ease:'power2.out'},d+.036).to(S,{['e'+i]:2,duration:.1,ease:'power1.in'},d+.036)
       .to(p,{autoAlpha:0,duration:.02,ease:'none'},d+.168)});
      t.to(S,{a:1,duration:.12,ease:'power3.in'},.8)},
  dessine(c,W,H,T){if(cle!==W+'x'+H){cle=W+'x'+H;B=[0,1,2,3].map(n=>eclair(n,W,H))}
    fond(c,W,H,NUIT);
    if(S.f>.01){const r=c.createRadialGradient(S.x*W,H*.2,0,S.x*W,H*.2,Math.max(W,H)*.9);r.addColorStop(0,`rgba(168,190,255,${.62*S.f})`);r.addColorStop(1,'rgba(168,190,255,0)');c.fillStyle=r;c.fillRect(0,0,W,H)}
    c.strokeStyle='rgba(190,205,240,.26)';c.lineWidth=1.2;c.beginPath();
    for(let i=0;i<W/9;i++){const y=(hasard(i)*H+T*(900+500*hasard(i+7)))%(H+60)-60,x=hasard(i+3)*W*1.1;c.moveTo(x,y);c.lineTo(x-5,y+34)}c.stroke();
    c.lineCap='round';c.lineJoin='round';
    B.forEach((p,i)=>{const e=S['e'+i];if(e<=0||e>=2)return;const n=Math.ceil(p.length*Math.min(1,e)),al=e>1?2-e:1;
      for(const[l,s]of[[W*.022,`rgba(140,170,255,${.16*al})`],[Math.max(3,W*.006),`rgba(255,255,255,${al})`]]){c.lineWidth=l;c.strokeStyle=s;c.beginPath();p.slice(0,n).forEach((q,j)=>j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()}
      c.lineWidth=Math.max(1.5,W*.0025);for(const k of[14,27,40])if(k<n){let[x,y]=p[k];c.beginPath();c.moveTo(x,y);for(let j=1;j<7;j++){x+=(k%2?1:-1)*W*.022*hasard(k+j+i);y+=H*.028*(.4+hasard(k*j+i));c.lineTo(x,y)}c.stroke()}});
    if(S.a>0){const b=H*S.a,m=marge(W);c.save();c.translate(0,b-H);fond(c,W,H,'#fff');c.fillStyle='#000';const h1=Math.min(H*.36,haut('B:C’EST LA',W-2*m)*(W<H?2.6:1.3)),h2=Math.min(H-2*m-h1-H*.02,haut('B:MOBILISATION !',W-2*m)*5);const y=(H-h1-h2-H*.02)/2;
      mot(c,'B:C’EST LA',m,y,W-2*m,h1);mot(c,'B:MOBILISATION !',m,y+h1+H*.02,W-2*m,h2);c.restore()}}}
},
// 4. La guerre arrive droit sur nous : on traverse chaque mot, et l'encre finit par tout recouvrir
tunnel(){
  const S={z0:.3,z1:0,z2:0,z3:0,z4:0},G=[['B:C’EST LA','B:GUERRE,'],['B:C’EST LA','B:FOLIE,'],['B:C’EST LA','B:BARBARIE'],['G:QUI REPREND'],['B:SES DROITS.']];let B=[],cle='';
  const bloc=(c,g,W,H)=>{const w=W*.8,hs=g.map((k,i)=>Math.min(haut(k,w)*(W<H?2.3:1.25),H*(g.length>1?(i?.5:.24):.6))),t=hs.reduce((a,b)=>a+b)+(g.length-1)*H*.02;let y=(H-t)/2;
    const L=g.map((k,i)=>{const r=[k,(W-w)/2,y,w,hs[i]];y+=hs[i]+H*.02;return r});
    // le point d'encre le plus épais près du centre : c'est par là qu'on passe
    const dedans=(X,Y)=>L.some(([k,x,y,w,h])=>{const m=MOTS[k],[x0,y0,x1,y1]=m.b;if(X<x||X>x+w||Y<y||Y>y+h)return false;const u=(X-x)*(x1-x0)/w+x0,v=(Y-y)*(y1-y0)/h+y0;return m.l.some(([q,dx])=>o.isPointInPath(trace(q),u-dx,v))});
    const o=document.createElement('canvas').getContext('2d');let best=[W/2,H/2,-1];
    for(let i=0;i<500;i++){const a=i*2.4,r=Math.sqrt(i/500)*Math.min(W,H)*.42,X=W/2+Math.cos(a)*r,Y=H/2+Math.sin(a)*r;if(!dedans(X,Y))continue;let e=0;
      while(e<W*.06&&[0,1,2,3,4,5,6,7].every(j=>dedans(X+Math.cos(j*.785)*(e+2),Y+Math.sin(j*.785)*(e+2))))e+=2;
      const note=e-r/Math.min(W,H)*W*.02;if(note>best[2])best=[X,Y,note]}
    let clair=2;while(clair<W*.2&&[0,1,2,3,4,5,6,7,8,9,10,11].every(j=>dedans(best[0]+Math.cos(j*.5236)*clair,best[1]+Math.sin(j*.5236)*clair)))clair+=.5;
    return{L,o:best,max:Math.max(120,Math.hypot(W,H)/clair*1.25)}};
  return{S,tl(t){[0,1,2,3,4].forEach(i=>t.to(S,{['z'+i]:1,duration:.3,ease:'slow(0.38,0.86,false)'},.0+i*.168))},
  dessine(c,W,H){if(cle!==W+'x'+H){cle=W+'x'+H;B=G.map(g=>bloc(c,g,W,H))}
    fond(c,W,H,'#fff');c.globalCompositeOperation='difference';c.fillStyle='#fff';
    B.forEach((b,i)=>{const z=S['z'+i];if(z<=0)return;const e=Math.exp(mele(-Math.log(b.max),Math.log(b.max),z));
      if(z>=.999){c.fillRect(0,0,W,H);return}
      c.save();c.translate(b.o[0],b.o[1]);c.scale(e,e);c.translate(-b.o[0],-b.o[1]);for(const r of b.L)mot(c,...r);c.restore()});
    c.globalCompositeOperation='source-over'}}
},
// 5. Un sou par jour : les pièces tombent et font quinze piles, une par mois
sous(el){
  const S={n:0,q:0},N=456,leg=$('.legende',el)[0];
  const chute=t=>t<.72?(t/.72)**2:1-Math.sin((t-.72)/.28*Math.PI)*.035;
  return{S,tl(t){t.to(S,{n:N+30,duration:.8,ease:'power1.inOut'},.06).to(S,{q:1,duration:.09,ease:'power3.inOut'},.47).fromTo(leg,{autoAlpha:0},{autoAlpha:1,duration:.03,ease:'none'},.9)},
  dessine(c,W,H){fond(c,W,H,ROSE);const m=marge(W),P=W<H,w=W-2*m,g=H*.016,h=P?H*.075:H*.13,h1=P?H*.13:H*.21;let y=m+(h1+g)*(P?2:1)+h+g;
    const col=w/15,rx=col*.43,ry=rx*(P?.34:.24),ep=Math.min((H-m-y-ry*3)/31.5,rx*(P?.85:.42)),bas=H-m-ry;
    c.lineWidth=Math.max(.7,ep*.09);c.strokeStyle='#4d2a10';
    for(let i=0;i<N;i++){const a=S.n-i;if(a<=0)break;const k=Math.floor(i/N*15),r=i-Math.ceil(k*N/15),f=chute(borne(a/28)),X=m+col*(k+.5)+(hasard(i)-.5)*rx*.16,Y=mele(-H*.1,bas-r*ep,f);
      c.fillStyle=i%2?'#8f5426':'#9d5f2d';c.beginPath();c.ellipse(X,Y,rx,ry,0,0,Math.PI);c.lineTo(X-rx,Y-ep);c.ellipse(X,Y-ep,rx,ry,0,Math.PI,0,true);c.closePath();c.fill();c.stroke();
      c.fillStyle='#c98a4b';c.beginPath();c.ellipse(X,Y-ep,rx,ry,0,0,6.29);c.fill();c.stroke()}
    c.fillStyle='#000';y=m;if(P){mot(c,'B:UN SOU',m,y,w,h1);y+=h1+g;mot(c,'G:PAR JOUR',m,y,w,h1)}else{mot(c,'B:UN SOU',m,y,w*.6,h1);mot(c,'G:PAR JOUR',m+w*.62,y,w*.38,h1)}y+=h1+g;
    c.save();c.beginPath();c.rect(0,y-2,W,h+4);c.clip();mot(c,'G:PENDANT QUINZE MOIS,',m,y-S.q*(h+g),w,h);mot(c,'G:POUR FAIRE CE MÉTIER LÀ)',m,y+(1-S.q)*(h+g),w,h);c.restore()}}
},
// 6. Les hivers : la neige monte et avale les mots
hiver(){
  const S={s:0,y:0},K=['B:AH ! CES HIVERS,','G:CES LONGS HIVERS','G:PASSÉS EN LIGNE,','B:SANS ABRI,','B:SANS FEU,','B:SANS SOMMEIL','G:ET LES PIEDS GELÉS,'];
  return{S,vivant:1,tl(t){t.to(S,{y:1,duration:.8,ease:'sine.inOut'},.1).to(S,{s:1,duration:.72,ease:'sine.in'},.24)},
  dessine(c,W,H,T){const m=marge(W),w=W-2*m,g=H*.024,hs=K.map(k=>Math.min(H*.3,haut(k,w)*(W<H?2.4:1.15))),tot=hs.reduce((a,b)=>a+b)+g*6;
    const y0=mele(H*.1,H*.93-tot,S.y),niv=mele(H*1.12,-H*.16,S.s);
    const lignes=()=>{let y=y0;K.forEach((k,i)=>{if(y<H&&y+hs[i]>0)mot(c,k,m,y,w,hs[i]);y+=hs[i]+g})};
    fond(c,W,H,'#1c2836');c.fillStyle='#fff';lignes();
    for(let i=0;i<Math.min(420,W*H/2600);i++){const p=hasard(i),r=1+p*p*W*.006+p*1.8,v=40+p*170,y=(hasard(i+50)*H*1.2+T*v+S.y*H*(.4+p*2))%(H*1.2)-H*.1,x=(((hasard(i+90)*W*1.3-T*(18+p*60)+Math.sin(T*(.6+p)+i)*16)%(W*1.2))+W*1.2)%(W*1.2)-W*.1;c.globalAlpha=.35+p*.65;c.beginPath();c.arc(x,y,r,0,6.29);c.fill()}
    c.globalAlpha=1;c.save();c.beginPath();c.moveTo(0,H+5);for(let x=0;x<=W+20;x+=20)c.lineTo(x,niv+Math.sin(x/W*5+1)*H*.035+Math.sin(x/W*13+2+S.s*4)*H*.012);c.lineTo(W+20,H+5);c.closePath();c.clip();fond(c,W,H,NEIGE);c.fillStyle='#000';lignes();c.restore()}}
},
// 7. À petit feu : les lettres brûlent par le bas, la chaleur les fait trembler
feu(){
  const S={b:0},o=document.createElement('canvas'),q=o.getContext('2d'),K=['G:MÉRITENT D’ÊTRE','B:GRILLÉS','B:À PETIT FEU'];
  return{S,vivant:1,tl(t){t.to(S,{b:1,duration:.84,ease:'power1.inOut'},.1)},
  dessine(c,W,H,T){const e=.8;if(o.width!==Math.round(W*e)||o.height!==Math.round(H*e)){o.width=Math.round(W*e);o.height=Math.round(H*e)}
    const m=marge(W)+W*.02,w=W-2*m,g=H*.025,f=mele(H*1.12,-H*.22,S.b);q.setTransform(e,0,0,e,0,0);q.clearRect(0,0,W,H);
    q.globalCompositeOperation='source-over';q.fillStyle='#fff';
    const hs=W<H?[.2,.3,.2]:[.25,.38,.2];let y=(H-(hs[0]+hs[1]+hs[2])*H-2*g)/2;K.forEach((k,i)=>{mot(q,k,m,y,w,hs[i]*H);y+=hs[i]*H+g});
    const d=q.createLinearGradient(0,f-H*.3,0,f+H*.5);[[0,'#fff3d6'],[.25,'#ffd84a'],[.38,'#ff8a1c'],[.5,'#d92a10'],[.72,'#5e1408'],[1,'#2a0a05']].forEach(s=>d.addColorStop(...s));q.globalCompositeOperation='source-in';q.fillStyle=d;q.fillRect(0,0,W,H);
    fond(c,W,H,'#000');const l=c.createLinearGradient(0,f-H*.35,0,f+H*.3);l.addColorStop(0,'rgba(120,20,0,0)');l.addColorStop(.55,'rgba(190,50,5,.5)');l.addColorStop(1,'rgba(60,8,0,0)');c.fillStyle=l;c.fillRect(0,0,W,H);
    const pas=4;for(let y=0;y<H;y+=pas){const u=(y-f)/(H*.2),k=Math.exp(-u*u),a=W*.0012+k*W*.013,dx=Math.sin(y*.036+T*6)*a+Math.sin(y*.083+T*9.5)*a*.45;c.drawImage(o,0,y*e,W*e,pas*e,dx,y,W,pas+.6)}
    c.globalCompositeOperation='lighter';const vie=Math.sin(borne(S.b)*Math.PI)**.5;
    for(let i=0;i<190;i++){const r=hasard(i),p=(T*(.16+r*.3)+hasard(i+4))%1,x=hasard(i+8)*W+Math.sin(T*2+i+p*7)*W*.02,y=f+H*.12-p*H*(.35+r*.4),z=(1-p)*(1.2+r*W*.004+r*1.6);c.fillStyle=`rgba(255,${90+130*(1-p)|0},30,${(1-p)*vie})`;c.fillRect(x,y,z,z*1.5)}
    c.globalCompositeOperation='source-over'}}
},
// 8. Toujours les mêmes : la phrase laisse des copies d'elle-même, encore et encore. Puis plus rien.
memes(){
  const S={n:0,r:0,c:0};
  return{S,vivant:1,tl(t){t.to(S,{n:1,duration:.36,ease:'power2.out'},.1).to(S,{r:1,duration:.24,ease:'none'},.46).to(S,{c:1,duration:.001},.74)},
  dessine(c,W,H,T){const m=marge(W),w=W-2*m,P=W<H;
    if(S.c>.5){fond(c,W,H,'#000');c.fillStyle=ROSE;const h=P?H*.2:H*.27,k=P?H*.36:H*.6,y=(H-h-k-H*.02)/2;mot(c,'G:QUI SE FONT',m,y,w,h);mot(c,'B:TUER »',m,y+h+H*.02,w,k);return}
    fond(c,W,H,ROSE);c.fillStyle=c.strokeStyle='#000';const h0=H*.13,K=P?'G:TOUJOURS LES MÊMES':'B:TOUJOURS LES MÊMES',h=P?H*.085:H*.1,y0=m+h0+H*.02;mot(c,'G:« CE SONT',m,m,P?w*.62:w*.3,h0);
    const N=P?8:6,pas=(H-m-y0-h)/N;
    for(let i=N;i>0;i--){const y=y0+pas*i*S.n,x=Math.sin(T*1.1-i*.55)*W*.011*S.n*Math.min(1,i/2),plein=S.r*N>=i;c.globalAlpha=plein?1:(1-i/(N+2))**1.1;
      c.fillStyle=ROSE;if(!plein){c.globalAlpha=1;mot(c,K,m+x,y,w,h);c.globalAlpha=(1-i/(N+2))**.9;mot(c,K,m+x,y,w,h,Math.max(1.2,W*.0016))}else{c.strokeStyle=ROSE;mot(c,K,m+x,y,w,h,W*.007);c.strokeStyle=c.fillStyle='#000';mot(c,K,m+x,y,w,h)}}
    c.globalAlpha=1;c.strokeStyle=ROSE;mot(c,K,m,y0,w,h,W*.007);c.fillStyle='#000';mot(c,K,m,y0,w,h)}}
},
// 9. Sa bonne grosse voix : chaque lettre s'épaissit quand la voix passe dessus
voix(el){
  const S={p:0},L=$('i',el),lignes=$('.ligne',el);
  const taille=()=>{L.forEach(i=>i.style.fontWeight=900);lignes.forEach(l=>l.style.fontSize='100px');const r=Math.max(...lignes.map(l=>{const a=document.createRange();a.selectNodeContents(l);return a.getBoundingClientRect().width}));
    const f=Math.min(innerWidth*.9/r*100,innerHeight*.2);lignes.forEach(l=>l.style.fontSize=f+'px')};
  document.fonts.load('900 40px Besley').then(taille);addEventListener('resize',taille);taille();
  return{S,vivant:1,tl(t){t.to(S,{p:1,duration:.86,ease:'none'},.06)},
  dessine(c,W,H,T){const n=L.length;L.forEach((l,i)=>{const d=S.p*(n+7)-i,v=lisse(0,6,d),o=v*(1-lisse(7,16,d))*Math.sin(T*9-i*.7)*60;l.style.fontWeight=Math.round(borne(400+v*470+o,400,900));l.style.opacity=(.16+.84*lisse(0,2,d)).toFixed(3);l.style.transform=`scaleY(${(1+.22*Math.sin(borne(d/8)*Math.PI)).toFixed(3)})`})}}
},
// 10. Ils ont tout donné : les mots partent en poussière, le vent les emporte
poussiere(el){
  const S={p0:0,p1:0,p2:0,p3:0},K=['B:LEUR JEUNESSE,','B:LEUR AMOUR,','G:LEURS ESPÉRANCES,','B:LEUR VIE…'],seul=$('.seul',el)[0];let cle='',R=[];
  const prepare=(W,H)=>{const m=marge(W),w=W-2*m,g=H*.022,h=(H-2*m-3*g)/4,s=Math.max(3,Math.sqrt(W*h/9000)),o=document.createElement('canvas'),q=o.getContext('2d',{willReadFrequently:true});
    R=K.map((k,i)=>{o.width=W;o.height=Math.ceil(h);mot(q,k,m,0,w,h);const d=q.getImageData(0,0,W,o.height).data,P=[];for(let y=s/2;y<h;y+=s)for(let x=s/2;x<W;x+=s)if(d[(Math.floor(y)*W+Math.floor(x))*4+3]>120)P.push(x,y,Math.random(),Math.random());return{k,x:m,y:m+i*(h+g),w,h,P,s}})};
  return{S,vivant:1,tl(t){[0,1,2,3].forEach(i=>t.to(S,{['p'+i]:1,duration:.23,ease:'power1.in'},.12+i*.17));t.fromTo(seul,{autoAlpha:0},{autoAlpha:1,duration:.05,ease:'none'},.9)},
  dessine(c,W,H,T){W=Math.round(W);if(cle!==W+'x'+H){cle=W+'x'+H;prepare(W,H)}
    fond(c,W,H,VERT);c.fillStyle='#000';R.forEach((r,i)=>{const p=S['p'+i];if(p>=1)return;if(p<=0){mot(c,r.k,r.x,r.y,r.w,r.h);return}
      const A=r.P,s=r.s+.6;for(let j=0;j<A.length;j+=4){const a=borne(p*1.7-(1-A[j]/W)*.6-A[j+3]*.1);if(a>=1)continue;const e=a*a,z=s*(1-a*.85);c.fillRect(A[j]+e*W*(.3+.75*A[j+2])-s/2,r.y+A[j+1]-e*H*(.04+.3*A[j+3])+Math.sin(A[j+2]*20+T*2+a*5)*e*26-s/2,z,z)}})}}
},
// 11. Rendre gorge : la mâchoire serre, et les pièces ressortent
gorge(){
  const S={j:0,k:0,m:0};
  return{S,tl(t){t.to(S,{j:.1,duration:.08,ease:'power2.out'},.1).to(S,{j:.05,duration:.06,ease:'sine.inOut'},.19).to(S,{j:.485,duration:.24,ease:'power2.in'},.26).to(S,{m:1,duration:.42,ease:'none'},.36).set(S,{k:1},.53).to(S,{j:0,duration:.2,ease:'power3.inOut'},.62)},
  dessine(c,W,H){fond(c,W,H,ORANGE);const m=marge(W),J=H*S.j,g=H*.02,z=H-2*J-2*Math.min(m,m*(1-S.j*2)+2),y=(H-z)/2,serre=borne(S.j/.485),w=(W-2*m)*(1+.05*serre),x=(W-w)/2;c.fillStyle='#000';
    const L=S.k?[['B:AUX PROFITEURS',.52],['G:DE LA GUERRE',.48]]:[['B:FAIRE RENDRE',.38],['B:GORGE',.62]],gg=g*(1-serre*.9);let Y=y;L.forEach(([k,p])=>{const h=(z-gg)*p;mot(c,k,x,Y,w,h);Y+=h+gg});
    const dents=W<H?9:16,l=W/dents;for(const s of[-1,1]){const b=s<0?J:H-J;c.beginPath();c.moveTo(0,s<0?-5:H+5);c.lineTo(0,b);for(let i=0;i<dents;i++){c.lineTo((i+.5)*l,b-s*Math.min(J*.35,H*.035));c.lineTo((i+1)*l,b)}c.lineTo(W,s<0?-5:H+5);c.fill()}
    if(S.m>0&&S.m<1){const R=Math.max(9,W*.017);c.lineWidth=1.5;c.strokeStyle='#4d2a10';for(let i=0;i<110;i++){const a=S.m*1.5-hasard(i)*.42;if(a<=0)continue;const vx=(hasard(i+5)-.5)*W*1.1,vy=-H*(.5+hasard(i+6)*.95),X=W*(.12+.76*hasard(i+7))+vx*a,Y=H/2+vy*a+H*1.9*a*a;if(Y>H+R)continue;const t=Math.abs(Math.cos(a*14+i));c.fillStyle='#c98a4b';c.beginPath();c.ellipse(X,Y,R,R*(.18+.82*t),hasard(i)*3,0,6.29);c.fill();c.stroke()}}}}
},
// 12. « À bas » tombe et écrase « la guerre »
abas(){
  const S={f:0,q:0,s:0,e:0,k:0,a:0,b:0,c:0},V=['G:VIVE LA FRANCE,','G:VIVE LA RÉPUBLIQUE','G:ET VIVE L’HUMANITÉ.'];
  return{S,tl(t){t.to(S,{f:1,duration:.17,ease:'power3.in'},.16).to(S,{q:1,duration:.025,ease:'power2.out'},.33).to(S,{q:0,duration:.13,ease:'elastic.out(1.1,.35)'},.355).fromTo(S,{s:1},{s:0,duration:.15,ease:'power1.out',immediateRender:false},.33).to(S,{e:1,duration:.26,ease:'power2.out'},.33)
      .to(S,{k:1,duration:.14,ease:'power3.inOut'},.62);['a','b','c'].forEach((k,i)=>t.to(S,{[k]:1,duration:.1,ease:'back.out(1.6)'},.7+i*.075))},
  dessine(c,W,H){fond(c,W,H,JAUNE);c.save();if(S.f>=1&&S.s>0)c.translate(Math.sin(S.s*47)*S.s*W*.012,Math.cos(S.s*39)*S.s*H*.018);c.fillStyle='#000';
    const m=marge(W),w=W-2*m,g=H*.02,P=W<H,plat=H*.05,hA=P?H*.5:H*.66,bas=H-m;
    const fA=mele(-H*.03,bas-plat-g,S.f),hq=hA*(1-S.q*.16),yG=Math.max(m,fA+g),t=S.k;
    // affiche finale : les cinq lignes se partagent la hauteur
    const D=bas-m-4*g,F=[.31,.2,.16,.165,.165].map(x=>x*D);let y=m;const Y=F.map(h=>{const r=y;y+=h+g;return r});
    const large=1+.05*S.q;mot(c,'B:À BAS',(W-w*large)/2,mele(fA-hq,Y[0],t),w*large,mele(hq,F[0],t));
    mot(c,'B:LA GUERRE !',m,mele(yG,Y[1],t),w,mele(bas-yG,F[1],t));
    V.forEach((k,i)=>{const p=S['abc'[i]];if(p>0)mot(c,k,m,Y[i+2]+F[i+2]*(1-p),w,F[i+2]*p)});
    if(S.e>0&&S.e<1)for(let i=0;i<70;i++){const s=i%2?1:-1,r=hasard(i),v=.15+r*.75,X=W/2+s*(W*.1+W*.75*hasard(i+3)*S.e+W*.38*hasard(i+4)),Yy=bas-plat-H*v*.55*S.e*(1.9-S.e*1.9)*1.6,z=(1-S.e)*W*.022*(.3+r);c.save();c.translate(X,Yy);c.rotate(S.e*6*(r-.5)*4);c.fillRect(-z/2,-z/2,z,z*.7);c.restore()}
    c.restore()}}
}};

const actifs=new Set();
$('.clip').forEach(el=>{
  const P=PLANS[el.dataset.clip](el),cv=el.querySelector('canvas'),c=cv&&cv.getContext('2d'),A={P,cv,c,W:0,H:0,dernier:''};
  A.mesure=()=>{const b=el.firstElementChild;A.W=b.clientWidth;A.H=b.clientHeight;if(!cv)return;const d=Math.min(devicePixelRatio||1,A.W<700?2:1.75);cv.width=Math.round(A.W*d);cv.height=Math.round(A.H*d);c.setTransform(d,0,0,d,0,0);A.dernier=''};
  const tl=gsap.timeline({scrollTrigger:{trigger:el,start:'top top',end:'bottom bottom',scrub:.55}});P.tl(tl);tl.to({},{duration:.0001},.9999);
  ScrollTrigger.create({trigger:el,start:'top bottom+=10%',end:'bottom top-=10%',onToggle:s=>s.isActive?actifs.add(A):actifs.delete(A),onRefresh:s=>{A.mesure();s.isActive?actifs.add(A):actifs.delete(A)}});
  A.mesure();
});
gsap.ticker.add(T=>{for(const A of actifs){const S=A.P.S,k=A.P.vivant?0:A.W+'x'+A.H+Object.keys(S).map(q=>typeof S[q]==='number'?S[q].toFixed(4):'').join();if(k&&k===A.dernier)continue;A.dernier=k;if(A.c){A.c.globalAlpha=1;A.c.lineJoin='round'}A.P.dessine(A.c,A.W,A.H,T)}});

// Les 19 noms : celui qu'on lit est en noir
const noms=$('.generique li');ScrollTrigger.create({trigger:'.generique',start:'top bottom',end:'bottom top',onUpdate(){const m=innerHeight*.48;noms.forEach(n=>{const r=n.getBoundingClientRect();n.classList.toggle('lu',Math.abs(r.top+r.height/2-m)<r.height*.75)})}});
// L'encre remplit la phrase mot à mot
gsap.to('.encre span',{opacity:1,stagger:.1,duration:.18,ease:'none',scrollTrigger:{trigger:'.encre p',start:'top 78%',end:'bottom 55%',scrub:.4}});
// Les journaux tombent sur la table
$('.an1921 .face .presse').forEach((p,i)=>gsap.from(p,{y:-innerHeight*.5,scale:1.5,rotation:11,opacity:0,duration:.7,delay:innerWidth>900?i*.14:0,ease:'power3.in',scrollTrigger:{trigger:p.parentNode.children[innerWidth>900?0:i],start:'top 82%',toggleActions:'play none none none'}}));
document.fonts.ready.then(()=>ScrollTrigger.refresh());
}
