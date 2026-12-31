// Le discours de 1921 en dix-huit plans. GSAP anime des valeurs simples (S), et chaque plan les dessine à sa façon.
if(window.gsap&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
document.body.classList.add('anime');document.documentElement.style.scrollBehavior='auto';
const $=(q,r=document)=>[...r.querySelectorAll(q)],{g:TRACES,m:MOTS}=LETTRES,cache={};
const css=getComputedStyle(document.documentElement),coul=n=>css.getPropertyValue('--'+n).trim();
const ROSE=coul('rose'),JAUNE=coul('jaune'),ORANGE=coul('orange'),VERT=coul('vert2'),NEIGE=coul('neige'),GAZ=coul('gaz'),NUIT='#141824';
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

// Aides de dessin pour les scènes de guerre
const ton=(a,b,t)=>{t=borne(t);return`rgb(${a.map((v,i)=>Math.round(mele(v,b[i],t))).join()})`};
// Des lettres éclairées : on les dessine à part, puis on pose la lumière dessus
let Q=1; // baisse toute seule si l'appareil n'arrive pas à suivre
const LU=document.createElement('canvas'),lu=LU.getContext('2d');
function lumiere(c,W,H,L,peint){const d=Math.min(devicePixelRatio||1,W<700?2:1.5)*Q,w=Math.round(W*d),h=Math.round(H*d);if(LU.width!==w||LU.height!==h){LU.width=w;LU.height=h}
  // on ne calcule que la zone des lettres, c'est plus léger pour les téléphones
  const x=Math.max(0,Math.min(...L.map(l=>l[1]))-6),y=Math.max(0,Math.min(...L.map(l=>l[2]-l[4]*.4))),X=Math.min(W,Math.max(...L.map(l=>l[1]+l[3]))+6),Y=Math.min(H,Math.max(...L.map(l=>l[2]+l[4]*1.35)));if(X<=x||Y<=y)return;
  lu.setTransform(d,0,0,d,0,0);lu.globalCompositeOperation='source-over';lu.clearRect(x-2,y-2,X-x+4,Y-y+4);lu.fillStyle='#fff';for(const l of L)mot(lu,...l);lu.globalCompositeOperation='source-in';lu.save();lu.beginPath();lu.rect(x-2,y-2,X-x+4,Y-y+4);lu.clip();lu.fillStyle=peint(lu);lu.fillRect(x-2,y-2,X-x+4,Y-y+4);lu.restore();
  const a=Math.floor(x*d),b=Math.floor(y*d),e=Math.min(w-a,Math.ceil((X-x)*d)),f=Math.min(h-b,Math.ceil((Y-y)*d));if(e>0&&f>0)c.drawImage(LU,a,b,e,f,a/d,b/d,e/d,f/d)}
// L'ombre d'un mot posé au sol, lettre par lettre, qui fuit la lumière placée en gx
function ombres(c,cle,x,y,w,h,gx,long,fuite){const m=MOTS[cle],[x0,,x1]=m.b,ex=w/(x1-x0),ey=h/CAP[cle[0]];for(const[k,dx,a,,b]of m.l){const X=x+(dx+(a+b)/2-x0)*ex;c.save();c.translate(0,y+h);c.transform(1,0,-(X-gx)/h*fuite*long,long,0,0);c.translate(x,0);c.scale(ex,ey);c.translate(dx-x0,0);c.fill(trace(k));c.restore()}}
const MOTTES=[0,1,2,3,4,5].map(i=>{const p=new Path2D(),n=6+i%3;for(let j=0;j<n;j++){const a=j/n*6.283,q=.55+.55*hasard(i*17+j);p[j?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q*.8)}p.closePath();return p});
// Les mêmes mottes, floues, pour celles qui passent tout près de nous
const FLOUES=MOTTES.map(p=>{const o=document.createElement('canvas'),q=o.getContext('2d');o.width=o.height=190;q.shadowColor='rgba(8,5,3,.95)';q.shadowBlur=20;q.shadowOffsetX=400;q.translate(95-400,95);q.scale(50,50);q.fill(p);return o});
// Une crête de terre retournée
function crete(c,W,y,a,s,bas){c.beginPath();c.moveTo(-70,bas);for(let x=-70;x<=W+70;x+=7)c.lineTo(x,y-a*(.5+.5*Math.sin(x*.021+s)*Math.sin(x*.0083+s*2))-a*.35*hasard(Math.round(x/7)+s*31));c.lineTo(W+70,bas);c.closePath();c.fill()}
// Un piquet « queue de cochon », avec ses boucles, comme dans les tranchées
function queue(c,x,y,h){c.lineWidth=Math.max(1.3,h*.045);c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h);for(const q of[.4,.68,.96]){c.moveTo(x,y-h*q);c.bezierCurveTo(x+h*.12,y-h*q,x+h*.12,y-h*(q+.11),x,y-h*(q+.06))}c.stroke()}
function barbele(c,x0,y0,x1,y1,a,e,s,n){const l=x1-x0,Y=x=>mele(y0,y1,(x-x0)/l)+Math.abs(Math.sin((x-x0)/l*Math.PI*n/2+s))*-a*1.6+Math.sin(x*.031+s)*a*.5;c.lineCap='round';c.lineWidth=e*.62;for(const d of[0,Math.PI]){c.beginPath();for(let x=x0;x<=x1;x+=3)c[x===x0?'moveTo':'lineTo'](x,Y(x)+Math.sin(x*(1.1/e)+d)*e*.42);c.stroke()}
  c.beginPath();for(let x=x0+e*4+hasard(s)*e*9;x<x1;x+=e*(12+5*hasard(x))){const y=Y(x),k=e*2.5;c.moveTo(x-k*.7,y-k);c.lineTo(x+k*.5,y+k*.9);c.moveTo(x+k*.75,y-k*.85);c.lineTo(x-k*.35,y+k)}c.stroke()}
function piquets(c,W,y,h,n,s){c.strokeStyle=c.fillStyle;for(let i=0;i<n;i++){const x=W*((i+.5)/n+(hasard(i+s)-.5)*.12);queue(c,x,y+h*.1,h*(.8+.4*hasard(i+s+5)))}for(let k=0;k<2;k++)barbele(c,-20,y-h*(.35+.35*k),W+20,y-h*(.32+.36*k),h*.12,Math.max(.8,h*.022),s+k,n)}
// Un poilu de profil : casque Adrian, capote, sac et fusil. ph fait avancer les jambes.
function soldat(c,x,y,h,ph,an=0){const u=h/118,A=Math.sin(ph),B=-A;c.save();c.translate(x,y-Math.abs(Math.cos(ph))*h*.018);c.rotate(an*.35+.1);c.scale(u,u);c.strokeStyle=c.fillStyle;c.lineCap=c.lineJoin='round';c.lineWidth=10;
  for(const[v,q]of[[A,Math.cos(ph)],[B,-Math.cos(ph)]]){c.beginPath();c.moveTo(1,-46);c.lineTo(7+v*13,-25);c.lineTo(2+v*24,-3-Math.max(0,q)*7);c.lineTo(9+v*24,-2-Math.max(0,q)*6);c.stroke()}
  c.beginPath();c.moveTo(-9,-84);c.quadraticCurveTo(6,-90,14,-82);c.lineTo(20+A*3,-34);c.lineTo(-15+B*3,-32);c.closePath();c.fill();
  c.fillRect(-27,-86,19,30);c.beginPath();c.ellipse(-18,-88,13,5.5,0,0,6.29);c.fill();c.beginPath();c.arc(-6,-48,8,0,6.29);c.fill();
  c.beginPath();c.arc(10,-94,8.5,0,6.29);c.fill();c.beginPath();c.ellipse(9.5,-98,12.5,10,0,Math.PI,0);c.fill();c.fillRect(-6,-99.5,32,3.4);c.fillRect(4,-110.5,10,3);
  c.lineWidth=6;c.beginPath();c.moveTo(13,-76);c.lineTo(21,-60);c.lineTo(15,-52);c.stroke();c.lineWidth=4;c.beginPath();c.moveTo(20,-50);c.lineTo(-13,-122);c.stroke();c.lineWidth=1.8;c.beginPath();c.moveTo(-13,-122);c.lineTo(-22,-141);c.stroke();c.restore()}
// Un arbre déchiqueté par les obus
function arbre(c,x,y,h,s){c.save();c.translate(x,y);c.rotate((hasard(s+3)-.5)*.22);c.beginPath();c.moveTo(-h*.055,0);c.lineTo(-h*.03,-h*.86);c.lineTo(-h*.012,-h*.8);c.lineTo(h*.004,-h);c.lineTo(h*.018,-h*.84);c.lineTo(h*.05,0);c.closePath();c.fill();c.lineCap='round';for(let i=0;i<3;i++){const q=.42+.16*i,d=i%2?1:-1,l=h*(.12+.12*hasard(s*7+i));c.lineWidth=h*.022;c.beginPath();c.moveTo(0,-h*q);c.lineTo(d*l,-h*q-l*.75);c.stroke();c.lineWidth=h*.01;c.beginPath();c.moveTo(d*l*.6,-h*q-l*.45);c.lineTo(d*l*1.15,-h*q-l*.5);c.stroke()}c.restore()}

// Une vraie pièce : métal, listel, grènetis et valeur en relief. Bronze pour le sou du soldat, or pour les profiteurs.
const METAL={bronze:['#ffdcae','#d08a4a','#8a4f20','#3a1c08','#5a2f10'],or:['#fffbe0','#f7cf55','#c08a1c','#5b3a04','#8a5f0c']},PIECES={};
function piece(t){if(PIECES[t])return PIECES[t];const o=document.createElement('canvas'),q=o.getContext('2d'),[a,b,d,n,m]=METAL[t],R=94;o.width=o.height=200;q.translate(100,100);
  const g=q.createLinearGradient(-R,-R,R,R);[[0,a],[.22,b],[.42,d],[.56,b],[.68,a],[.8,b],[1,n]].forEach(s=>g.addColorStop(...s));q.fillStyle=g;q.beginPath();q.arc(0,0,R,0,6.29);q.fill();
  const h=q.createLinearGradient(R,R,-R,-R);[[0,a],[.3,b],[.7,d],[1,n]].forEach(s=>h.addColorStop(...s));q.strokeStyle=h;q.lineWidth=7;q.beginPath();q.arc(0,0,R-7,0,6.29);q.stroke();
  for(let i=0;i<64;i++){const u=i/64*6.283,x=Math.cos(u)*76,y=Math.sin(u)*76;q.fillStyle=n;q.beginPath();q.arc(x+.8,y+.8,2.1,0,6.29);q.fill();q.fillStyle=a;q.beginPath();q.arc(x,y,1.6,0,6.29);q.fill()}
  const k=q.createRadialGradient(-30,-34,4,0,0,74);k.addColorStop(0,a);k.addColorStop(.35,b);k.addColorStop(1,m);q.globalAlpha=.75;q.fillStyle=k;q.beginPath();q.arc(0,0,69,0,6.29);q.fill();q.globalAlpha=1;
  const T=t==='or'?[['B:2',-46,-40,42,50],['B:0',4,-40,42,50],['G:FRANCS',-40,24,80,20]]:[['B:5',-25,-44,50,56],['G:CENTIMES',-46,26,92,19]];
  for(const[u,c]of[[2.4,n],[-1.6,a],[0,b]]){q.fillStyle=c;for(const l of T)mot(q,l[0],l[1]+u,l[2]+u,l[3],l[4])}return PIECES[t]=o}
// La même, vue par la tranche, pour les piles
const TRANCHES={};function tranche(t,rx,ry,ep,v){const d=Math.min(devicePixelRatio||1,2),cle=[t,rx.toFixed(1),ep.toFixed(1),v,d].join();if(TRANCHES[cle])return TRANCHES[cle];const o=document.createElement('canvas'),q=o.getContext('2d'),[a,b,m,n]=METAL[t];o.width=Math.ceil((rx*2+4)*d);o.height=Math.ceil((ry*2+ep+4)*d);q.scale(d,d);q.translate(rx+2,ry+2);
  const g=q.createLinearGradient(-rx,0,rx,0);[[0,n],[.12,m],[.3,b],[.38,a],[.5,b],[.75,m],[1,n]].forEach(s=>g.addColorStop(...s));q.fillStyle=g;q.beginPath();q.ellipse(0,ep,rx,ry,0,0,Math.PI);q.lineTo(-rx,0);q.ellipse(0,0,rx,ry,0,Math.PI,0,true);q.closePath();q.fill();q.strokeStyle='rgba(20,8,0,.75)';q.lineWidth=.7;q.beginPath();q.ellipse(0,ep,rx,ry,0,0,Math.PI);q.stroke();
  q.save();q.scale(1,ry/rx);q.rotate(v*2.4);q.drawImage(piece(t),-rx*1.06,-rx*1.06,rx*2.12,rx*2.12);q.restore();if(v%2){q.globalCompositeOperation='source-atop';q.fillStyle=v===1?'rgba(50,22,4,.22)':'rgba(30,50,30,.16)';q.fillRect(-rx-2,-ry-2,rx*2+4,ry*2+ep+4)}return TRANCHES[cle]={o,w:o.width/d,h:o.height/d}}
// Une pièce qui tourne sur elle-même
function vole(c,t,x,y,rr,a,tour){const k=Math.cos(a),q=Math.max(.05,Math.abs(k)),e=rr*.13*(1-q);c.save();c.translate(x,y);c.rotate(tour);c.fillStyle=METAL[t][k>0?2:4];c.beginPath();c.ellipse(0,e,rr*.97,rr*q*.97,0,0,6.29);c.fill();c.scale(1,q);c.drawImage(piece(t),-rr*1.06,-rr*1.06,rr*2.12,rr*2.12);c.restore();
  const b=borne((Math.abs(k)-.9)*10)*.8;if(b>0){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x-rr*.3,y-rr*.3*q,0,x-rr*.3,y-rr*.3*q,rr*.9);g.addColorStop(0,`rgba(255,246,214,${b})`);g.addColorStop(1,'rgba(255,220,140,0)');c.fillStyle=g;c.fillRect(x-rr*1.5,y-rr*1.5,rr*3,rr*3);c.restore()}}
// Une rangée de dents et sa gencive, dessinée une fois pour toutes. y=0 est le bord des dents, la gencive monte.
function machoire(W,HM,bas){const d=Math.min(devicePixelRatio||1,2),o=document.createElement('canvas'),q=o.getContext('2d');o.width=Math.round(W*d);o.height=Math.round(HM*d);q.scale(d,d);q.translate(W/2,HM-HM*.03);
  const P=W<700,u=P?W*.185:W*.092,hT=u*1.28,D=[];for(const s of[-1,1]){let x=0;[1,.8,.88,.78,.8,.98,1,.96,.9].forEach((k,i)=>{const w=u*k*(bas?.9:1)*(1-i*.035);if(x<W/2+u)D.push({x:s>0?x:-x-w,w,h:hT*[1,.9,1.1,.88,.86,.8,.78,.76,.74][i]*(bas?.86:1),i,s});x+=w})}
  if(bas)D.forEach(t=>t.x+=u*.42);const f=q.createLinearGradient(0,-hT*2.3,0,0);f.addColorStop(0,'#000');f.addColorStop(1,'#000');
  q.fillStyle=f;q.fillRect(-W/2,-HM,W,HM-hT*.72);
  D.sort((a,b)=>b.i-a.i).forEach(t=>{const{x,w,h}=t,or=(bas?t.i===1&&t.s<0||t.i===3&&t.s>0:t.i===2&&t.s>0||t.i===4&&t.s<0),c=t.i===2?.2:.06,p=new Path2D();p.moveTo(x+w*.12,-h*1.2);p.bezierCurveTo(x-w*.03,-h*.7,x-w*.02,-h*.32,x+w*.07,-h*(.05+c*.6));p.quadraticCurveTo(x+w*.13,h*0,x+w*.5,h*.005+h*c*.2);p.quadraticCurveTo(x+w*.87,0,x+w*.93,-h*(.05+c*.6));p.bezierCurveTo(x+w*1.02,-h*.32,x+w*1.03,-h*.7,x+w*.88,-h*1.2);p.closePath();
    const g=q.createLinearGradient(0,-h,0,0);(or?[[0,'#2a1802'],[.25,'#8a5a0c'],[.55,'#f3c552'],[.75,'#d99a22'],[1,'#ffdf8c']]:[[0,'#1c0d04'],[.2,'#4a2f16'],[.5,'#96764a'],[.82,'#e2c48c'],[1,'#ffd592']]).forEach(s=>g.addColorStop(...s));q.fillStyle=g;q.fill(p);
    q.save();q.clip(p);const e=q.createLinearGradient(x,0,x+w,0);e.addColorStop(0,'rgba(40,16,4,.72)');e.addColorStop(.2,'rgba(40,16,4,.08)');e.addColorStop(.7,'rgba(40,16,4,.05)');e.addColorStop(1,'rgba(30,12,2,.8)');q.fillStyle=e;q.fillRect(x-2,-h*1.3,w+4,h*1.5);
    q.fillStyle=`rgba(255,240,210,${or?.7:.32})`;q.beginPath();q.ellipse(x+w*.33,-h*.5,w*.055,h*.21,.05,0,6.29);q.fill();q.fillStyle='rgba(255,240,210,.2)';q.beginPath();q.ellipse(x+w*.45,-h*.2,w*.035,h*.05,0,0,6.29);q.fill();
    if(!or){q.strokeStyle='rgba(96,58,18,.35)';q.lineWidth=.8;for(let k=0;k<2;k++){const X=x+w*(.4+.3*hasard(t.i*3+k+(t.s>0?9:0)));q.beginPath();q.moveTo(X,-h);q.quadraticCurveTo(X+w*.05,-h*.6,X-w*.02,-h*(.3+.3*hasard(k+t.i)));q.stroke()}}q.restore();q.strokeStyle='rgba(12,2,0,.85)';q.lineWidth=1.4;q.stroke(p)});
  // la gencive passe devant le haut des dents
  D.sort((a,b)=>a.x-b.x);const G=new Path2D();G.moveTo(-W/2-u,-HM);G.lineTo(-W/2-u,-hT*.6);D.forEach(t=>{G.lineTo(t.x,-t.h*.62);G.bezierCurveTo(t.x+t.w*.14,-t.h*1.02,t.x+t.w*.86,-t.h*1.02,t.x+t.w,-t.h*.62)});G.lineTo(W/2+u*2,-hT*.6);G.lineTo(W/2+u*2,-HM);G.closePath();
  const g=q.createLinearGradient(0,-hT*2.1,0,-hT*.6);[[0,'#000'],[.5,'#070100'],[.8,'#1d0403'],[1,'#4a100a']].forEach(s=>g.addColorStop(...s));q.fillStyle=g;q.fill(G);q.strokeStyle='rgba(20,0,0,.8)';q.lineWidth=2;q.stroke(G);
  const v=q.createLinearGradient(-W/2,0,W/2,0);v.addColorStop(0,'rgba(0,0,0,.85)');v.addColorStop(.24,'rgba(0,0,0,.12)');v.addColorStop(.5,'rgba(0,0,0,0)');v.addColorStop(.76,'rgba(0,0,0,.12)');v.addColorStop(1,'rgba(0,0,0,.85)');q.globalCompositeOperation='source-atop';q.fillStyle=v;q.fillRect(-W/2,-HM,W,HM*1.1);return o}

const PLANS={
// 1. Il s'adresse à chacun : le mot qu'on lit prend toute la place et comprime les autres
ouverture(){
  const S={a:1,b:.3,c:.3,d:.3},K=W=>W<1000?['G:MESDEMOISELLES,','G:MESDAMES,','G:MESSIEURS,','G:MES CHERS CAMARADES,']:['B:MESDEMOISELLES,','B:MESDAMES,','B:MESSIEURS,','G:MES CHERS CAMARADES,'];
  const T=(W,H)=>H*(W<H?.46:.78);
  return{S,c:['rose','rose'],zone:(W,H)=>[(H-T(W,H))/2,(H+T(W,H))/2],temps:[.04,.315,.555,.79,.97],cran:1,tl(t){const e='power3.inOut',o={duration:.16,ease:e};
    t.to(S,{a:.3,b:1,...o},.1).to(S,{b:.3,c:1,...o},.35).to(S,{c:.3,d:1,...o},.59).to(S,{a:.5,b:.5,c:.5,d:.5,duration:.13,ease:e},.82)},
  dessine(c,W,H){fond(c,W,H,ROSE);c.fillStyle='#000';const m=marge(W),k=K(W),L=[S.a,S.b,S.c,S.d],t=T(W,H),g=t*.028,d=k.map(q=>desc(q)*.9),u=(t-3*g)/L.reduce((a,p,i)=>a+p*(1+d[i]),0);let y=(H-t)/2;
    L.forEach((p,i)=>{const h=u*p;mot(c,k[i],m,y,W-2*m,h);y+=h*(1+d[i])+g})}}
},
// 2. Sept ans en arrière : le compteur redescend de 1921 à 1914, et la nuit tombe
rembobine(){
  const S={v:1921,n:0};let avant=1921,flou=0;
  const boite=(W,H)=>{const m=marge(W),g=W*.018,l=(W-2*m-3*g)/4;return[m,g,l,Math.min(H*.62,l*(W<H?1.75:1.6))]};
  return{S,c:['rose','nuit'],zone:(W,H)=>{const h=boite(W,H)[3];return[(H-h)/2,(H+h)/2]},temps:[.04,.95],tenue:.3,tl(t){t.to(S,{v:1914,duration:.8,ease:'power1.inOut'},.07).to(S,{n:1,duration:.5,ease:'power1.inOut'},.36)},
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
  const S={x0:0,x1:0,x2:0,x3:0,a:0},P=$('.eclairs p',el),K=[.3,.7,.42,.62];let B=[],cle='';
  const eclair=(n,W,H)=>{let p=[[K[n]*W,-10],[(K[n]+(hasard(n+9)-.5)*.3)*W,H*.5]];
    for(let d=0,a=H*.17;d<6;d++,a*=.55){const q=[p[0]];for(let i=1;i<p.length;i++){const A=p[i-1],Z=p[i];q.push([(A[0]+Z[0])/2+(hasard(n*99+d*31+i)-.5)*a*1.5,(A[1]+Z[1])/2+(hasard(n*57+d*17+i)-.5)*a*.4],Z)}p=q}return p};
  const affiche=(W,H)=>pile(['B:C’EST LA','B:MOBILISATION !'],marge(W),W-2*marge(W),W<H?[1.5,2]:[1,1.7],H*(W<H?.5:.8),H/2);
  return{S,vivant:1,c:['nuit','blanc'],zone:(W,H)=>[0,affiche(W,H).bas],temps:[.13,.32,.51,.7,.96],cran:1,evts:[0,1,2,3].map(i=>[.035+.19*i,t=>t.fromTo(S,{['x'+i]:0},{['x'+i]:1,duration:1.5,ease:'none'})]),tl(t){t.to(S,{a:1,duration:.1,ease:'power2.in'},.8)},
  dessine(c,W,H,T){if(cle!==W+'x'+H){cle=W+'x'+H;B=[0,1,2,3].map(n=>eclair(n,W,H))}
    fond(c,W,H,NUIT);
    // l'éclair frappe en vrai temps : deux coups rapprochés, puis la lueur traîne
    const V=[S.x0,S.x1,S.x2,S.x3],coup=v=>v<=0||v>=1?0:v<.03?v/.03:v<.09?1-.7*(v-.03)/.06:v<.115?.3+.6*(v-.09)/.025:.9*Math.exp(-(v-.115)*5.5);let f=.13*Math.max(0,Math.sin(T*1.1)*Math.sin(T*.43+1))**7,fx=.5+.35*Math.sin(T*.3);V.forEach((v,i)=>{const q=coup(v);if(q>f){f=q;fx=K[i]}});
    P.forEach((p,i)=>{const la=V[i]>.02,fini=i<3?V[i+1]>0:S.a>0;p.style.visibility=!fini&&(la||!i)?'visible':'hidden';p.style.opacity=la?1:.3});
    if(f>.01){const r=c.createRadialGradient(fx*W,H*.2,0,fx*W,H*.2,Math.max(W,H)*.9);r.addColorStop(0,`rgba(168,190,255,${.66*f})`);r.addColorStop(1,'rgba(168,190,255,0)');c.fillStyle=r;c.fillRect(0,0,W,HT)}
    c.strokeStyle='rgba(190,205,240,.26)';c.lineWidth=1.2;c.beginPath();
    for(let i=0;i<W/9;i++){const y=(hasard(i)*HT+T*(900+500*hasard(i+7)))%(HT+60)-60,x=hasard(i+3)*W*1.1;c.moveTo(x,y);c.lineTo(x-5,y+34)}c.stroke();
    c.lineCap='round';c.lineJoin='round';
    B.forEach((p,i)=>{const v=V[i],e=v<=0?0:v<.03?v/.03:1+lisse(.13,.55,v);if(e<=0||e>=2)return;const n=Math.ceil(p.length*Math.min(1,e)),al=e>1?2-e:1;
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
  return{S,c:['blanc','noir'],zone:(W,H)=>[lignes(G[0],W,H).haut,H*.3],temps:[.06,.298,.446,.594,.742],cran:1,tenue:.6,sortie:.5,mord:.24,tl(t){t.to(S,{z0:.53,duration:.1,ease:'none'},0).to(S,{z0:1,duration:.19,ease:'power2.in'},.1);[1,2,3,4].forEach(i=>t.to(S,{['z'+i]:1,duration:.3,ease:'slow(0.38,0.86,false)'},i*.148))},
  dessine(c,W,H){if(cle!==W+'x'+H){cle=W+'x'+H;B=G.map(g=>bloc(c,g,W,H))}
    fond(c,W,H,'#fff');c.globalCompositeOperation='difference';c.fillStyle='#fff';
    B.forEach((b,i)=>{const z=S['z'+i];if(z<=0)return;const e=Math.exp(mele(-Math.log(b.max),Math.log(b.max),z));
      if(z>=.999){c.fillRect(0,0,W,HT);return}
      c.save();c.translate(b.o[0],b.o[1]);c.scale(e,e);c.translate(-b.o[0],-b.o[1]);for(const r of b.L)mot(c,...r);c.restore()});
    c.globalCompositeOperation='source-over'}}
},
// La ligne de feu : l'horizon s'allume d'un bout à l'autre, puis « LE FRONT. » sort de terre devant les lueurs, en dernier.
front(el){
  const S={o:0,l:-.05,k:0,fl:0},P=$('.eclairs p',el),K='B:LE FRONT.';
  const g=(W,H)=>{const m=marge(W),w=W-2*m,h=Math.min(H*(W<H?.16:.3),nat(K,w)*(W<H?2:1));return{m,w,h,y:H*.66}};
  return{S,vivant:1,c:['noir','noir'],zone:(W,H)=>[H*.17,H*.76],temps:[.1,.34,.57,.88],tenue:.6,cran:1,evts:[[.71,t=>t.fromTo(S,{k:0},{k:1,duration:1.15,ease:'power3.out'},0).fromTo(S,{fl:0},{fl:1,duration:.16,ease:'power2.in'},0).to(S,{fl:0,duration:1.5,ease:'power2.out'},.16)]],tl(t){t.to(S,{o:1,duration:.1,ease:'sine.out'},.03).to(S,{l:1.32,duration:.42,ease:'none'},.05)
    .fromTo(P[0],{autoAlpha:.35},{autoAlpha:1,duration:.05,ease:'none'},.03).to(P[0],{autoAlpha:0,duration:.03,ease:'none'},.43).fromTo(P[1],{autoAlpha:0},{autoAlpha:1,duration:.05,ease:'none'},.47)},
  dessine(c,W,H,T){const{m,w,h,y}=g(W,H),L=[];
    for(let i=0;i<8;i++){const x=(i+.5)/8+(hasard(i+20)-.5)*.07,vu=lisse(x-.02,x+.1,S.l);if(vu<=0)continue;const ph=(T*(.2+.17*hasard(i+31))+hasard(i+5))%1,a=ph<.04?ph/.04:Math.exp(-(ph-.04)*5.5);L.push([x,y/HT-.004,vu*(.1+.62*a*(.45+.55*hasard(i+Math.floor(T*.2)))),.075+.05*hasard(i+2)])}
    AMB.ciel(c,'nuit',W,HT,T,[y/HT,1,.9,S.l,0,0,.18,S.o*(1+.85*S.fl)],L);
    // étincelles et fusées lointaines qui montent derrière la crête
    c.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const x=.06+.88*hasard(i+60);if(S.l<x+.05)continue;const a=(T*(.13+.08*hasard(i+3))+hasard(i+70))%1.6;if(a>1)continue;const X=W*x+(hasard(i+8)-.5)*W*.16*a,Y=y-H*(.36+.12*hasard(i+44))*(1-(1-a)**2),v=Math.sin(a*Math.PI)*S.o;c.fillStyle=`rgba(255,${190+40*hasard(i)|0},120,${.9*v})`;c.beginPath();c.arc(X,Y,1.5+W*.0012,0,6.29);c.fill();c.fillStyle=`rgba(255,150,60,${.1*v})`;c.beginPath();c.arc(X,Y,9+W*.008,0,6.29);c.fill()}
    c.globalCompositeOperation='source-over';
    c.fillStyle=`rgba(0,0,0,${S.o})`;crete(c,W,y,H*.02,3,y+H*.02);{const d=c.createLinearGradient(0,y+H*.019,0,y+H*.05);d.addColorStop(0,`rgba(0,0,0,${S.o})`);d.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=d;c.fillRect(0,y+H*.019,W,H*.035);c.fillStyle=`rgba(0,0,0,${S.o})`};piquets(c,W,y+H*.006,H*.045,5,11);if(S.k>0){c.save();c.beginPath();c.rect(0,0,W,y+H*.008);c.clip();mot(c,K,m,y-h+H*.006+(1-S.k)*h*1.08,w,h);c.restore()}
    const d=c.createLinearGradient(0,y+H*.03,0,y+H*.12);d.addColorStop(0,'rgba(0,0,0,0)');d.addColorStop(1,'#000');c.fillStyle=d;c.fillRect(0,y+H*.03,W,H*.09+1);c.fillStyle='#000';c.fillRect(0,y+H*.12,W,HT)}}
},
// Les bombardements : chaque explosion éclaire une phrase, la terre monte et retombe devant
obus(el){
  const S={w:1,a0:0,a1:0,a2:0,a3:0},P=$('.eclairs p',el),B=[{K:['G:SOUS LES','B:BOMBARDEMENTS','G:CONTINUELS'],x:.3},{K:['B:DE TORPILLES'],x:.68},{K:['G:ET D’ENGINS','B:DE TOUS','B:CALIBRES,'],x:.42},{K:['G:VENANT DE','B:TOUTES','G:LES DIRECTIONS,'],x:.5}],D=[.065,.28,.48,.69];
  const texte=(i,W,H)=>{const w=(W-2*marge(W))*(W<H?.94:.72);return pile(B[i].K,(W-w)/2,w,B[i].K.map(k=>W<H?(k[0]==='B'?1.6:.78):(k[0]==='B'?1:.6)),H*(W<H?.42:.58),H*.4)};
  const lueur=a=>a<=0?0:a<.03?a/.03:Math.exp(-(a-.03)*3)*.82+.18;
  return{S,vivant:1,c:['neige','noir'],zone:(W,H)=>[0,H*.78],temps:[.02,.175,.385,.58,.88],cran:1,evts:D.map((d,i)=>[d,t=>{t.fromTo(S,{['a'+i]:0},{['a'+i]:1,duration:i>2?3:2.5,ease:'none'},0);if(!i)t.fromTo(S,{w:1},{w:0,duration:.4,ease:'power2.out'},0).fromTo(P[0],{autoAlpha:1},{autoAlpha:0,duration:.02},0)}]),tl(t){},
  dessine(c,W,H,T){
    if(S.a0<=0){fond(c,W,H,NEIGE);return}
    let i=3;while(i&&S['a'+i]<=0)i--;const a=S['a'+i],hz=H*.74/HT,b=B[i],s=W/HT;
    const F=[[b.x,hz-.015,lueur(a)*1.35,.2]],G=[a,-1,-1];if(i===3)[[.12,.09],[.88,.2]].forEach(([x,r],j)=>{const q=(a-r)*1.25;F.push([x,hz-.015,lueur(q)*1.2,.18]);G[j+1]=q>0?Math.min(q,.999):-1});
    const I=Math.max(...F.map(f=>f[2])),am=H*.017*(1-a)*F.reduce((v,f)=>v+f[2]**2,0);c.save();c.translate(Math.sin(a*170+i)*am,Math.cos(a*143+i*2)*am);c.fillStyle='#000';c.fillRect(-60,-60,W+120,HT+120);
    c.save();c.translate(W/2,HT/2);c.scale(1.13,1.13);c.translate(-W/2,-HT/2);AMB.ciel(c,'nuit',W,HT,T,[hz,1,1.9,-1,.05,.6,.7,1],F.concat([0,1,2].map(i=>{const q=(T*(.16+.09*i)+hasard(i+3))%1;return[.15+.35*i+.1*hasard(Math.floor(T*(.16+.09*i))+i),hz-.01,.3*(q<.05?q/.05:Math.exp(-(q-.05)*6)),.07]})),G);
    c.fillStyle='#000';crete(c,W,hz*HT+H*.015,H*.022,9+i,HT+5);piquets(c,W,hz*HT+H*.02,H*.06,4,30+i);c.restore();
    // la phrase, éclairée depuis l'explosion
    const vu=lisse(0,.015,a),z=1+.09*Math.exp(-a*20);c.save();c.globalAlpha=vu;c.translate(W/2,H*.4);c.scale(z,z);c.translate(-W/2,-H*.4);
    lumiere(c,W,HT,texte(i,W,H).L,q=>{const g=q.createRadialGradient(b.x*W,hz*HT,0,b.x*W,hz*HT,H*.95),f=Math.min(1,I);g.addColorStop(0,ton([228,190,150],[255,244,214],f));g.addColorStop(.45,ton([196,160,126],[255,206,132],f));g.addColorStop(1,ton([150,122,98],[246,150,70],f));return g});c.restore();
    // la terre qui vole : des mottes, dont quelques-unes viennent vers nous
    F.forEach((f,k)=>{const q=k?G[k]:a;if(q<=0||q>=1)return;const X0=f[0]*W,Y0=hz*HT;for(let j=0;j<62;j++){const r=hasard(j+i*70+k*13),u=hasard(j*3+i+k),v=(.45+r*1.15)*H,an=(u-.5)*2.1,X=X0+Math.sin(an)*v*q*1.05,Y=Y0-Math.cos(an)*v*q*1.9+H*1.75*q*q;if(Y>Y0+H*.1)continue;const t=(1.5+r*r*W*.012+r*3)*(j%3?1:1.5);c.save();c.translate(X,Y);c.rotate(q*(r-.5)*26+j);c.scale(t,t);c.fillStyle=ton([14,10,7],[70,40,18],f[2]*hasard(j+2));c.fill(MOTTES[j%6]);c.restore()}
      for(let j=0;j<7;j++){const r=hasard(j+i*11+k*29+400),e=q*(1.1+r),an=(hasard(j+i*17+k+500)-.5)*3,t=e*e*W*(.05+.06*r)*(W<H?1.3:.8),X=X0+Math.sin(an)*e*W*.75,Y=Y0-Math.cos(an)*e*H*.72+e*e*H*.42;if(e<.12)continue;c.save();c.globalAlpha=borne(2.2-e*1.6);c.translate(X,Y);c.rotate(e*(r-.5)*7);c.drawImage(FLOUES[(j+i)%6],-t*1.9,-t*1.9,t*3.8,t*3.8);c.restore()}});
    c.restore();
    if(S.w>0){c.globalAlpha=S.w;fond(c,W,H,NEIGE);c.globalAlpha=1}}}
},
// Le gaz : on enfile le masque, le nuage arrive, la buée monte à chaque respiration
gaz(el){
  const S={o:0,g:0,v:0,m:0,t0:0,t1:0,t2:0,t3:0,b:0,f:0},K=['G:CES HEURES ENTIÈRES','B:PASSÉES AVEC','B:LE MASQUE','G:SUR LE NEZ,'];let O=null,cle='';
  const verres=(W,H)=>{const P=W<H,R=P?W*.44:Math.min(W*.27,H*.44),d=P?W*.19:R*.6;return{R,x:[W/2-d,W/2+d],y:H*.47}};
  const texte=(W,H)=>{const{R}=verres(W,H),w=W<H?W*.8:R*2.3;return pile(K,(W-w)/2,w,W<H?[1,1.35,1.5,.75]:[.8,.9,1,.55],R*1.42,H*.47)};
  const masque=(W,H,d)=>{const{R,x,y}=verres(W,H),o=document.createElement('canvas'),q=o.getContext('2d'),Z=1.0;o.width=Math.round(W*d);o.height=Math.round(HT*d);q.setTransform(d,0,0,d,0,0);
    const f=q.createRadialGradient(W/2,y,R*.6,W/2,y,Math.max(W,HT)*.75);f.addColorStop(0,'#3a3224');f.addColorStop(.45,'#1d1810');f.addColorStop(1,'#060503');q.fillStyle=f;q.fillRect(0,0,W,HT);
    // toile cirée : trame et plis
    q.globalAlpha=.07;for(let i=0;i<W;i+=3){q.fillStyle=i%2?'#fff':'#000';q.fillRect(i,0,1,HT)}for(let j=0;j<HT;j+=3){q.fillStyle=j%2?'#fff':'#000';q.fillRect(0,j,W,1)}q.globalAlpha=1;
    // plis de la toile, qui partent du nez
    for(let i=0;i<7;i++)for(const s of[-1,1])for(const h of[1,-1]){const a=.5+i*.17,X0=W/2,Y0=y+h*R*(.98+i*.03);for(const[l,k]of[[R*.12,'rgba(0,0,0,.13)'],[R*.05,'rgba(0,0,0,.2)'],[R*.018,'rgba(255,232,190,.05)']]){q.strokeStyle=k;q.lineWidth=l;q.lineCap='round';q.beginPath();q.moveTo(X0+s*R*.05*i,Y0);q.quadraticCurveTo(X0+s*R*(.25+i*.16),Y0+h*R*(.55-i*.03),X0+s*R*Math.sin(a)*3,Y0+h*R*(2.2*Math.cos(a)));q.stroke()}}
    for(const X of x){q.fillStyle='rgba(0,0,0,.5)';q.beginPath();q.arc(X,y+R*.04,R*1.14,0,6.29);q.fill();const g=q.createLinearGradient(X-R,y-R,X+R,y+R);g.addColorStop(0,'#b9b19a');g.addColorStop(.3,'#5f5a4c');g.addColorStop(.55,'#2b2820');g.addColorStop(.8,'#7d7663');g.addColorStop(1,'#37332a');q.fillStyle=g;q.beginPath();q.arc(X,y,R*1.085,0,6.29);q.fill();q.lineWidth=R*.02;q.strokeStyle='#15130e';q.beginPath();q.arc(X,y,R*1.02,0,6.29);q.stroke()}
    q.globalCompositeOperation='destination-out';for(const X of x){q.beginPath();q.arc(X,y,R,0,6.29);q.fill()}
    q.globalCompositeOperation='source-over';for(const[i,X]of x.entries()){q.save();q.beginPath();q.arc(X,y,R,0,6.29);q.clip();q.beginPath();q.rect(0,0,W,HT);q.arc(x[1-i],y,R,0,6.29);q.clip('evenodd');const g=q.createRadialGradient(X,y,R*.8,X,y,R);g.addColorStop(0,'rgba(10,8,2,0)');g.addColorStop(1,'rgba(10,8,2,.5)');q.fillStyle=g;q.fillRect(0,0,W,HT);q.restore()}
    return o};
  return{S,vivant:1,c:['noir','gaz'],zone:(W,H)=>[H*.36,H*.3],temps:[.24,.46,.56,.66,.79],pas:[1.15,.75,.75,.8],cran:1,sortie:.42,mord:.22,evts:[[.31,t=>t.fromTo(S,{m:0},{m:1,duration:.45,ease:'power3.in'})]],tl(t){t.to(S,{o:1,duration:.14,ease:'sine.out'},.06).to(S,{v:1,duration:.46,ease:'sine.inOut'},.1).to(S,{g:1,duration:.56,ease:'sine.in'},.24).to(S,{b:1,duration:.4,ease:'none'},.38);
      [0,1,2,3].forEach(i=>t.to(S,{['t'+i]:1,duration:.09,ease:'sine.out'},.36+i*.1));t.to(S,{f:1,duration:.16,ease:'sine.inOut'},.84)},
  dessine(c,W,H,T){const{R,x,y}=verres(W,H),d=Math.min(devicePixelRatio||1,1.5),re=.5-.5*Math.cos(T*1.75),ch=S.m>=1?1-lisse(0,.25,S.f)*0:0;
    if(S.o<=0){fond(c,W,H,'#000');return}if(S.f>=1){fond(c,W,H,GAZ);return}
    c.save();const k=1+.012*re*S.m;c.translate(W/2+Math.sin(T*.6)*W*.004*S.m,H*.47);c.scale(k,k);c.translate(-W/2,-H*.47);
    c.fillStyle='#000';c.fillRect(-20,-20,W+40,HT+40);AMB.ciel(c,'gaz',W,HT,T,[S.g,S.v,S.o*.96,0],[],undefined,['#7d7a50','#2a2715']);
    // piquets et soldats qui se perdent dans le nuage
    c.globalAlpha=S.o*(1-.86*S.v)*.95;c.fillStyle='#1a190c';c.strokeStyle='#1a190c';piquets(c,W,HT*.59,H*.12,W<H?4:7,52);for(let i=0;i<4;i++)soldat(c,W*(.2+i*.17)+S.v*W*.12+T*1.5%(W*.05),HT*.585+hasard(i)*5,H*.1,T*2.2+i*1.7+S.v*22);c.globalAlpha=1;
    // les mots sortent du gaz, puis il les reprend
    const L=texte(W,H).L;L.forEach((l,i)=>{const v=S['t'+i];if(v<=0)return;c.globalAlpha=v*(1-lisse(.1,.75,S.f));c.fillStyle='#17150a';const e=(1-v)*.16;mot(c,l[0],l[1]-l[3]*e/2,l[2]-l[4]*e/2,l[3]*(1+e),l[4]*(1+e))});c.globalAlpha=1;
    // la buée
    if(S.m>=1){const f=S.b*(.45+.55*re);c.save();c.beginPath();for(const X of x){c.moveTo(X+R,y);c.arc(X,y,R,0,6.29)}c.clip();for(const X of x){const g=c.createRadialGradient(X,y+R*.95,R*.1,X,y+R*.95,R*(1.05+.5*f));g.addColorStop(0,`rgba(240,238,214,${.62*f})`);g.addColorStop(.6,`rgba(238,236,205,${.3*f})`);g.addColorStop(1,'rgba(238,236,205,0)');c.fillStyle=g;c.fillRect(0,y-R,W,2*R)}
      for(let i=0;i<34;i++){const X=x[i%2]+(hasard(i+3)-.5)*R*1.7,Y0=y+R*(.95-1.2*hasard(i+9)**1.5),q=lisse(hasard(i+40)*.8,hasard(i+40)*.8+.2,S.b);if(q<=0)continue;const r=(1+2.6*hasard(i+17))*(1+W*.0006),Y=Y0+(i%5?0:((T*.05+hasard(i))%1)*R*.35);c.fillStyle=`rgba(40,38,14,${.34*q})`;c.beginPath();c.arc(X,Y,r,0,6.29);c.fill();c.fillStyle=`rgba(255,255,238,${.8*q})`;c.beginPath();c.arc(X-r*.3,Y-r*.35,r*.36,0,6.29);c.fill()}c.restore()}
    c.restore();
    if(S.m>0){const n=W+'x'+HT+d;if(cle!==n){cle=n;O=masque(W,H,d)}const z=mele(3.4,1,S.m)*k+lisse(.15,1,S.f)*3.2;c.save();c.translate(W/2+Math.sin(T*.6)*W*.004,y);c.scale(z,z);c.translate(-W/2,-y);c.globalAlpha=lisse(0,.12,S.m);c.drawImage(O,0,0,W,HT);
      // sous le masque quand l'écran est plus haut
      c.restore()}
    if(S.f>0){c.globalAlpha=lisse(.1,1,S.f);fond(c,W,H,GAZ);c.globalAlpha=1}}}
},
// La fusée éclairante : elle monte, éclate, et redescend en balançant. Les lettres et les piquets jettent leur ombre vers l'horizon.
fusee(el){
  const S={r:0,b:0,d:0,i:0,f:0},P=$('.eclairs p',el),K=['G:TOUJOURS LES MÊMES','B:POILUS.'];
  const texte=(W,H)=>pile(K,marge(W),W-2*marge(W),W<H?[1,1.75]:[.62,.72],H*(W<H?.3:.4),H*(W<H?.66:.62));
  return{S,vivant:1,c:['noir','noir'],zone:(W,H)=>[H*.2,texte(W,H).bas+H*.05],temps:[.18,.56,.82],tenue:.4,evts:[[.07,t=>t.fromTo(S,{r:0},{r:1,duration:1.15,ease:'power2.out'},0).fromTo(S,{b:0},{b:1,duration:.07,ease:'none'},1.12).fromTo(S,{i:0},{i:1.3,duration:.09,ease:'power2.in'},1.14).to(S,{i:1,duration:.7,ease:'power2.out'},1.23).fromTo(P[0],{opacity:.4},{opacity:1,duration:.08},1.14)]],tl(t){t.fromTo(P[0],{visibility:'visible'},{visibility:'visible',duration:.001,immediateRender:true},0).set(P[0],{visibility:'hidden'},.44).to(S,{d:1,duration:.62,ease:'none'},.22).to(S,{f:1,duration:.12,ease:'sine.in'},.86)},
  dessine(c,W,H,T){const P=W<H,hz=H*.5,bal=Math.sin(S.d*11+T*.9)*W*.018;
    const lx=S.b>0?W*mele(.8,.3,S.d)+bal:W*mele(.52,.8,S.r),ly=S.b>0?H*mele(.1,.4,S.d):mele(HT*.98,H*.1,S.r),vac=.86+.1*Math.sin(T*13)+.07*Math.sin(T*23.7),I=S.i*vac*(1-S.f*.93);
    AMB.ciel(c,'nuit',W,HT,T,[hz/HT,1,.7*(.25+I*1.4),-1,1,I*2.5,1.1,1],[[lx/W,ly/HT,I*.82+(1-S.b)*S.r*.06,.13]],undefined,['#05070d','#20262e']);
    // la deuxième phrase n'arrive qu'une fois la première lue
    const t=texte(W,H),pied=t.L[1][2]+t.L[1][4],gx=lx,force=I,venue=lisse(.3,.46,S.d);
    // ombres : chaque lettre s'étire en s'éloignant de la fusée
    if(force>.02){const hL=pied-hz,long=mele(.95,2.1,S.d);c.save();c.beginPath();c.rect(0,hz,W,pied-hz+2);c.clip();c.globalAlpha=.62*borne(force*1.4)*venue;c.fillStyle='#000';for(const[k,x,y,w,h]of t.L)ombres(c,k,x,y,w,h,gx,.55*long,.62);
      c.restore();for(let i=0;i<7;i++){const X=W*(.04+i*.155),Y=H*(.55+.012*(i%3)),q=(X-gx)*.55;c.strokeStyle=`rgba(0,0,0,${.5*force})`;c.lineWidth=2.4;c.beginPath();c.moveTo(X,Y);c.lineTo(X+q*.5,hz+2);c.stroke()}}
    c.strokeStyle=c.fillStyle=ton([4,5,8],[96,108,122],force*.8);for(let i=0;i<7;i++)queue(c,W*(.04+i*.155),H*(.55+.012*(i%3)),H*.055);for(let k=0;k<3;k++)barbele(c,-10,H*(.515+k*.014),W+10,H*(.517+k*.014),H*.006,.9,k+3,7);
    // les mots reçoivent la lumière
    c.globalAlpha=venue;if(venue>0)lumiere(c,W,HT,t.L,q=>{const g=q.createRadialGradient(lx,ly,0,lx,ly,H*mele(.95,.72,S.d));const u=Math.min(1,force*1.05);g.addColorStop(0,ton([20,23,30],[255,255,255],u));g.addColorStop(.45,ton([15,18,24],[226,236,248],u*lisse(.0,.35,S.d)));g.addColorStop(1,ton([12,14,20],[118,134,156],u*lisse(.1,.6,S.d)));return g});c.globalAlpha=1;
    // la fusée, son parachute et sa fumée
    c.globalCompositeOperation='lighter';if(S.r>0&&S.b<1)for(let i=0;i<26;i++){const q=S.r-i*.012;if(q<0)break;const X=W*mele(.52,.8,q)+(hasard(i)-.5)*5,Y=mele(HT*.98,H*.1,q);c.fillStyle=`rgba(255,${210-i*5},${150-i*5},${.8*(1-i/26)})`;c.beginPath();c.arc(X,Y,2.4*(1-i/30),0,6.29);c.fill()}
    if(S.b>0){const R=H*(.05+.12*I+.35*Math.max(0,1-S.d*14)*S.b*(1-S.f)),g=c.createRadialGradient(lx,ly,0,lx,ly,R);g.addColorStop(0,`rgba(255,255,255,${I})`);g.addColorStop(.12,`rgba(235,244,255,${.75*I})`);g.addColorStop(.4,`rgba(160,190,235,${.2*I})`);g.addColorStop(1,'rgba(120,150,210,0)');c.fillStyle=g;c.fillRect(lx-R,ly-R,2*R,2*R);
      for(let i=0;i<22;i++){const a=(T*(.5+.5*hasard(i))+hasard(i+9))%1,X=lx+(hasard(i+2)-.5)*W*.05*a,Y=ly+a*H*.11;c.fillStyle=`rgba(255,240,210,${(1-a)*I})`;c.beginPath();c.arc(X,Y,1.5*(1-a)+.4,0,6.29);c.fill()}}
    c.globalCompositeOperation='source-over';
    if(S.b>0){const p=Math.min(1,S.d*9),r=W*(P?.032:.014)*p,py=ly-r*2.9;c.strokeStyle=`rgba(190,205,225,${.5*I})`;c.lineWidth=.8;for(const s of[-1,-.4,.4,1]){c.beginPath();c.moveTo(lx,ly);c.lineTo(lx+s*r-bal*.15,py);c.stroke()}c.fillStyle=ton([10,12,18],[205,215,228],I*.85);c.beginPath();c.moveTo(lx-r-bal*.15,py);c.bezierCurveTo(lx-r*.9-bal*.15,py-r*1.25,lx+r*.9-bal*.15,py-r*1.25,lx+r-bal*.15,py);c.quadraticCurveTo(lx-bal*.15,py-r*.35,lx-r-bal*.15,py);c.fill()}
    // au premier plan, tout près, des barbelés dans l'ombre
    c.strokeStyle=c.fillStyle='#000';const z=H*(P?.02:.026);barbele(c,-20,t.bas+H*.075,W+20,t.bas+H*.035,z*.8,P?3:4.4,21,P?5:11);barbele(c,-20,t.bas+H*.1,W+20,t.bas+H*.115,z,P?3.6:5,34,P?4:9);
    const d=c.createLinearGradient(0,t.bas,0,t.bas+H*.13);d.addColorStop(0,'rgba(0,0,0,0)');d.addColorStop(1,'#000');c.fillStyle=d;c.fillRect(0,t.bas,W,H*.13+1);c.fillStyle='#000';c.fillRect(0,t.bas+H*.13,W,HT);
    if(S.r<=0&&S.b<=0)fond(c,W,H,'#000')}}
},
// La montée à la Côte 304 : la caméra grimpe avec la colonne, la pluie tombe, le ciel rougeoie derrière la crête
cote(){
  const S={y:0},K=['G:NOUS MONTIONS','B:NOTRE CALVAIRE','B:À LA CÔTE 304','G:OU À L’HARTMANNSWILLERKOPF,'],PAR=[1.22,1.1,1,.9],COUL=[[9,11,16],[17,21,30],[27,33,46],[38,46,62]];
  const bosse=(x,i,W)=>Math.sin(x/W*7+i*2.1)*.010+Math.sin(x/W*17+i*4.7)*.006+Math.sin(x/W*41+i)*.0028;
  return{S,vivant:1,c:['nuit','nuit'],zone:(W,H)=>[0,H],temps:[.04,.34,.64,.94],tenue:.35,tl(t){t.to(S,{y:1,duration:.9,ease:'none'},.04)},
  dessine(c,W,H,T){const P=W<H,an=P?-.2:-.115,pente=Math.tan(-an),D=H*1.34,m=marge(W),haut0=H*.37,L=[];
    const Y=(i,x)=>haut0-(i/3)*D*PAR[i]+S.y*D*PAR[i]-(x-W/2)*pente+bosse(x,i,W)*H*1.6;
    const cy=Y(3,W/2)/HT;for(let i=0;i<6;i++){const ph=(T*(.17+.12*hasard(i+3))+hasard(i+15))%1,a=ph<.05?ph/.05:Math.exp(-(ph-.05)*4.5);L.push([.08+.17*i,Math.max(-.2,cy+.05-(.17*i-.42)*pente*W/HT),(.12+.5*a*hasard(i+Math.floor(T*.17+i)))*(.35+.65*S.y),.13])}
    AMB.ciel(c,'nuit',W,HT,T,[1.2,1,1.5,-1,.0,0,0,1],L,undefined,['#10131c','#3a1c12']);
    for(let i=3;i>=0;i--){if(Y(i,W)>HT+20&&Y(i,0)>HT+20)continue;if(Math.min(Y(i,W),Y(i,0))<-HT*1.4)continue;const[r,v,b]=COUL[i],y0=Y(i,W/2),g=c.createLinearGradient(0,y0-H*.06,0,y0+H*.62);g.addColorStop(0,`rgb(${r},${v},${b})`);g.addColorStop(.3,`rgb(${r+8},${v+10},${b+14})`);g.addColorStop(1,`rgb(${r+34},${v+40},${b+52})`);
      const h=H*[.085,.075,.064,.056][i]*(P?1:1.25);
      c.fillStyle=c.strokeStyle=`rgb(${r},${v},${b})`;
      if(i===3)for(let j=0;j<4;j++){const x=W*(.09+.27*j+.05*hasard(j+2));arbre(c,x,Y(i,x)+4,H*(.1+.07*hasard(j+6)),j)}
      if(i>0){const sp=h*1.15,n=Math.ceil(W/sp)+2,adv=S.y*W*.75+T*h*.13;for(let j=0;j<n;j++){if(hasard(j%7+i*9)<.1)continue;const x=(j*sp+adv)%(n*sp)-sp;soldat(c,x,Y(i,x)+h*.03,h,x/(h*.17)+j,an)}}
      c.fillStyle=g;c.beginPath();c.moveTo(-5,HT+5);for(let x=-5;x<=W+12;x+=8)c.lineTo(x,Y(i,x));c.lineTo(W+12,HT+5);c.closePath();c.fill();
      // la phrase, posée dans la pente
      const w=(W-2*m)*(i===3?1:.94),hl=nat(K[i],w)*(P?(K[i][0]==='B'?1.6:1.05):(K[i][0]==='B'?.8:.62)),pr=1-lisse(H*.2,H*.5,Math.abs(y0+hl-H*.45));
      c.save();c.translate(W/2,y0+H*.05);c.rotate(an);c.fillStyle=ton([r+30,v+36,b+46],[236,240,246],pr);mot(c,K[i],-w/2,0,w,hl);c.restore()}
    // la pluie, poussée par le vent
    c.lineCap='round';for(const[n,l,v,a,e]of[[W/7,20,900,.17,1],[W/22,46,1500,.26,1.6]]){c.strokeStyle=`rgba(196,210,235,${a})`;c.lineWidth=e;c.beginPath();for(let i=0;i<n;i++){const y=(hasard(i+n)*HT+T*v*(.8+.4*hasard(i))+S.y*H*1.5)%(HT+80)-80,x=hasard(i+3+n)*W*1.25-(y/HT)*W*.13;c.moveTo(x,y);c.lineTo(x-l*.17,y+l)}c.stroke()}}}
},
// Le lever du jour : les nuages gris du papier s'ouvrent, le soleil passe entre les lettres
jour(){
  const S={o:0,s:0,g:1,b:0,r:0},K=['G:ET MAINTENANT','B:QUE LA PAIX','G:A FAIT PLACE','B:À LA GUERRE,'],O=document.createElement('canvas'),q=O.getContext('2d');let cle='';
  const texte=(W,H)=>pile(K,marge(W),W-2*marge(W),W<H?[1,1.55,1,1.55]:[.62,.8,.62,.8],H*(W<H?.5:.76),H/2);
  return{S,vivant:1,c:['gris','bleu'],zone:(W,H)=>{const t=texte(W,H);return[t.haut,t.bas]},temps:[.1,.52,.97],tenue:.3,tl(t){t.to(S,{g:0,duration:.14,ease:'none'},.07).to(S,{o:1,duration:.62,ease:'sine.inOut'},.12).to(S,{s:1,duration:.56,ease:'sine.out'},.16).to(S,{r:1,duration:.26,ease:'sine.inOut'},.22).to(S,{r:0,duration:.2,ease:'none'},.7).to(S,{b:1,duration:.2,ease:'sine.inOut'},.76)},
  dessine(c,W,H,T){const sy=H*mele(.74,.36,S.s),L=texte(W,H).L;
    AMB.ciel(c,'jour',W,HT,T,[S.o,sy/HT,S.g,S.b],[],undefined,['#9fd0e8','#f1dfb5']);
    const n=W+'x'+H;if(cle!==n){cle=n;O.width=W;O.height=H;q.fillStyle='#10131a';for(const l of L)mot(q,...l)}
    if(S.r>.01)for(let i=26;i>0;i--){const z=1+i*.013;c.globalAlpha=S.r*.03*(1-i/28);c.drawImage(O,W/2*(1-z),sy*(1-z),W*z,H*z)}
    c.globalAlpha=1;c.fillStyle='#000';for(const l of L)mot(c,...l)}}
},
// 5. Les sous, comptés après la phrase : les pièces tombent, le compteur suit, et ça fait quinze piles, une par mois
sous(el){
  const S={n:0,q:0,e:0,f:0},N=456;let reel=0,der=-9;const leg=$('.legende',el)[0];
  const chute=t=>t<.74?(t/.74)**2:1-Math.sin((t-.74)/.26*Math.PI)*.03;
  // « 456 SOUS » : trois cases de même largeur pour les chiffres, pour que rien ne bouge quand ça compte
  const lg=k=>(MOTS[k].b[2]-MOTS[k].b[0])/CAP.B,cs=Math.max(...[0,1,2,3,4,5,6,7,8,9].map(d=>lg('B:'+d)))*1.05,tout=cs*3+.34+lg('B:SOUS');
  const titre=(W,H)=>{const m=marge(W),P=W<H,w=(W-2*m)*(P?1:.62),et=P?1.45:1.05,hb=w/tout,h1=hb*et,h=nat('G:SOIT 22 FRANCS 80.',w)*(P?1.05:.8),y=P?H*.155:H*.13;return{m:(W-w)/2,w,P,hb,h1,h,y,y2:y+h1+h*.5}};
  // quinze piles, une par mois, sur deux ou trois rangs
  const piles=(W,H)=>{const P=W<H,rg=P?[5,5,5]:[8,7],w=W-2*marge(W),L=[];rg.forEach((n,i)=>{const z=1-(rg.length-1-i)*(P?.1:.13),col=w/rg[0]*z,rx=col*(P?.43:.4),ry=rx*.3,ep=H*(P?.215:.29)*z/31,y=H*(P?.925:.93)-ry-(rg.length-1-i)*H*(P?.082:.13);for(let k=0;k<n;k++)L.push({i,z,x:W/2+(k-(n-1)/2)*col+(hasard(k+i*7)-.5)*col*.08,y,rx,ry,ep})});return L};
  return{S,vivant:1,c:['noir','noir'],zone:(W,H)=>[leg.offsetTop||H*.06,H*(W<H?.94:.96)],temps:[.1,.36,.62,.92],tenue:.25,tl(t){t.fromTo(leg,{autoAlpha:.35},{autoAlpha:1,duration:.06,ease:'none'},.02).to(S,{e:1,duration:.09,ease:'power2.out'},.03).to(S,{n:1,duration:.68,ease:'none'},.09).to(S,{q:1,duration:.05,ease:'power2.out'},.83)},
  dessine(c,W,H,T){const{m,w,P,hb,h1,h,y,y2}=titre(W,H),L=piles(W,H),bal=Math.sin(T*.7)*W*.02,e=S.e*(.95+.03*Math.sin(T*7.3)+.02*Math.sin(T*17)),lx=W/2+bal;// le défilement lâche les pièces, mais elles tombent en vrai temps : aucune ne reste en l'air quand on s'arrête
    const lachees=Math.round(S.n*N),but=lachees?lachees+30:0,dt=T-der;der=T;reel=dt>.4||but<reel?but:Math.min(but,reel+Math.max(75,(but-reel)*2.6)*dt);fond(c,W,H,'#000');
    // la table et le faisceau de la lampe
    const ty=L[0].y-L[0].ry*2.4,g=c.createRadialGradient(0,0,0,0,0,1);[[0,`rgba(122,70,30,${e})`],[.45,`rgba(72,38,15,${e})`],[1,'rgba(0,0,0,0)']].forEach(s=>g.addColorStop(...s));c.save();c.beginPath();c.rect(0,ty,W,HT);c.clip();c.translate(lx,H*.84);c.scale(W*(P?.78:.56),H*.3);c.fillStyle=g;c.fillRect(-3,-3,6,6);c.restore();
    c.strokeStyle=`rgba(0,0,0,${.5*e})`;c.lineWidth=1.4;for(let i=-7;i<8;i++){c.beginPath();c.moveTo(W/2+i*W*.085,ty);c.lineTo(W/2+i*W*.17,H*1.05);c.stroke()}
    c.globalCompositeOperation='lighter';const f=c.createLinearGradient(0,0,0,H*.9);f.addColorStop(0,`rgba(255,196,120,${.42*e})`);f.addColorStop(1,'rgba(255,170,90,0)');c.fillStyle=f;c.beginPath();c.moveTo(lx-W*.07,-5);c.lineTo(lx+W*.07,-5);c.lineTo(lx+W*(P?.62:.42)-bal*2,H*.92);c.lineTo(lx-W*(P?.62:.42)-bal*2,H*.92);c.fill();
    for(let i=0;i<34;i++){const Y=(hasard(i)*H+T*(5+9*hasard(i+4)))%H,X=lx+(hasard(i+7)-.5)*W*(.15+Y/H*.8)+Math.sin(T*.5+i)*9;c.fillStyle=`rgba(255,220,170,${e*(.12+.3*hasard(i+1))*(1-Y/H*.6)})`;c.beginPath();c.arc(X,Y,.8+hasard(i+2)*1.1,0,6.29);c.fill()}
    c.globalCompositeOperation='source-over';
    L.forEach((p,k)=>{const a0=Math.ceil(k*N/15),a1=Math.ceil((k+1)*N/15);if(reel<=a0||a0>=lachees)return;const X0=p.x;
      c.fillStyle=`rgba(0,0,0,${.55*borne((reel-a0-20)/12)})`;c.beginPath();c.ellipse(X0+(X0-lx)*.1,p.y+p.ry*.45+p.ep,p.rx*1.22,p.ry*1.3,0,0,6.29);c.fill();
      for(let i=a0;i<a1;i++){const a=reel-i;if(a<=0||i>=lachees)break;const r=i-a0,t=borne(a/28),fy=chute(t),X=X0+(hasard(i)-.5)*p.rx*.13,Yb=p.y-r*p.ep;
        if(t<.74){const Y=mele(-H*.12,Yb,fy),k2=1-t/.74;vole(c,'bronze',X+Math.sin(i)*p.rx*.3*k2,Y,p.rx*(1+.12*k2),Math.acos(.3)+k2*(9+hasard(i)*6),(hasard(i+3)-.5)*k2*1.3)}
        else{const q=tranche('bronze',p.rx,p.ry,p.ep,i%4===1?1:i%7===3?3:i%2?2:0);c.drawImage(q.o,X-p.rx-2,mele(-H*.12,Yb,fy)-p.ry-2,q.w,q.h)}}});
    // la lumière tombe surtout au milieu
    const v=c.createRadialGradient(0,0,.35,0,0,1);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.6,'rgba(0,0,0,.4)');v.addColorStop(1,'rgba(0,0,0,.93)');c.save();c.translate(lx,H*.74);c.scale(W*(P?.82:.66),H*.62);c.fillStyle=v;c.fillRect(-9,-9,18,18);c.restore();c.fillStyle=`rgba(0,0,0,${1-e})`;c.fillRect(0,0,W,HT);
    const l=q=>{const o=q.createRadialGradient(lx,y+h1*.4,0,lx,y+h1*.4,W*(P?.72:.62));o.addColorStop(0,ton([60,52,42],[255,240,210],e));o.addColorStop(1,ton([60,52,42],[226,158,92],e));return o};
    const v2=Math.round(borne(reel-29,0,lachees)),X1=m+cs*3*hb+.34*hb,ch=String(v2).split('').map((d,i,t)=>{const q=lg('B:'+d)*hb;return['B:'+d,m+(3-t.length+i+.5)*cs*hb-q/2,y,q,h1]});
    if(v2>0)lumiere(c,W,H,[...ch,[v2<2?'B:SOU':'B:SOUS',X1,y,lg(v2<2?'B:SOU':'B:SOUS')*hb,h1]],l);
    // le total en francs n'arrive que quand la dernière pièce est posée
    const fr=S.q*borne((reel-N-28)/2);if(fr>0){c.globalAlpha=fr;lumiere(c,W,H,[['G:SOIT 22 FRANCS 80.',m,y2+(1-fr)*h*.3,w,h]],l);c.globalAlpha=1}}}
},
// 6. Les hivers : la neige monte et avale les mots
hiver(){
  const S={s:0,y:0},K=['B:AH ! CES HIVERS,','G:CES LONGS HIVERS','G:PASSÉS EN LIGNE,','B:SANS ABRI,','B:SANS FEU,','B:SANS SOMMEIL','G:ET LES PIEDS GELÉS,'];
  const texte=(W,H)=>pile(K,marge(W),W-2*marge(W),K.map(k=>W<H?(k[0]==='B'?1.45:1.1):1),W<H?H*.6:1e5,H/2);
  return{S,vivant:1,c:['nuit','neige'],zone:(W,H)=>{const t=texte(W,H);return[0,t.t>H*.84?H*.92:t.bas]},temps:[.08,.55,.98],tenue:.3,tl(t){t.to(S,{y:1,duration:.8,ease:'sine.inOut'},.1).to(S,{s:1,duration:.72,ease:'sine.in'},.24)},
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
  return{S,vivant:1,c:['noir','noir'],zone:(W,H)=>{const t=texte(W,H);return[t.haut,t.bas]},temps:[.08,.5,.97],tenue:.25,tl(t){t.to(S,{b:1,duration:.84,ease:'none'},.1)},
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
  return{S,vivant:1,c:['rose','noir'],zone:(W,H)=>[mur(W,H).y,fin(W,H).bas],temps:[.05,.46,.69,.88],pas:[1,.8,.9],cran:1,tl(t){t.to(S,{n:1,duration:.36,ease:'power2.out'},.09).to(S,{r:1,duration:.22,ease:'none'},.46).to(S,{c:1,duration:.001},.76)},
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
  return{S,vivant:1,c:['jaune','jaune'],zone:(W,H)=>{const h=bloc.reduce((a,l)=>a+l.offsetHeight,0);return[(H-h)/2,(H+h)/2]},temps:[.08,.95],tenue:.2,tl(t){t.to(S,{p:1,duration:.86,ease:'none'},.06)},
  dessine(c,W,H,T){const n=L.length;L.forEach((l,i)=>{const d=S.p*(n+7)-i,v=lisse(0,6,d),o=v*(1-lisse(7,16,d))*Math.sin(T*9-i*.7)*60;l.style.fontWeight=Math.round(borne(400+v*470+o,400,900));l.style.opacity=(.16+.84*lisse(0,2,d)).toFixed(3);l.style.transform=`scaleY(${(1+.22*Math.sin(borne(d/8)*Math.PI)).toFixed(3)})`})}}
},
// 10. Ils ont tout donné : les mots partent en poussière, le vent les emporte
poussiere(el){
  const S={p0:0,p1:0,p2:0,p3:0},K=['B:LEUR JEUNESSE,','B:LEUR AMOUR,','G:LEURS ESPÉRANCES,','B:LEUR VIE…'],seul=$('.seul',el)[0];let cle='',R=[];
  const texte=(W,H)=>pile(K,marge(W),W-2*marge(W),W<H?[1.9,1.9,1.2,2]:[1.1,1.1,1,1.1],H*(W<H?.5:.82),H/2);
  const prepare=(W,H)=>{const o=document.createElement('canvas'),q=o.getContext('2d',{willReadFrequently:true});
    R=texte(W,H).L.map(([k,x0,y0,w,h])=>{const dy=h*.35,s=Math.max(2.4,Math.sqrt(W*h/9000));o.width=W;o.height=Math.ceil(h*1.7);mot(q,k,x0,dy,w,h);const d=q.getImageData(0,0,W,o.height).data,P=[];for(let y=s/2;y<o.height;y+=s)for(let x=s/2;x<W;x+=s)if(d[(Math.floor(y)*W+Math.floor(x))*4+3]>120)P.push(x,y-dy,Math.random(),Math.random());return{k,x:x0,y:y0,w,h,P,s}})};
  return{S,vivant:1,c:['vert2','vert2'],zone:(W,H)=>[texte(W,H).haut,H/2+30],temps:[.05,.22,.42,.62,.9],pas:[1,.9,.9,1.2],cran:1,evts:[0,1,2,3].map(i=>[.13+.2*i,t=>{t.fromTo(S,{['p'+i]:0},{['p'+i]:1,duration:2.1,ease:'power1.in'},0);if(i>2)t.fromTo(seul,{autoAlpha:0},{autoAlpha:1,duration:.8,ease:'none'},1.7)}]),tl(t){},
  dessine(c,W,H,T){W=Math.round(W);if(cle!==W+'x'+H){cle=W+'x'+H;prepare(W,H)}
    fond(c,W,H,VERT);c.fillStyle='#000';R.forEach((r,i)=>{const p=S['p'+i];if(p>=1)return;if(p<=0){mot(c,r.k,r.x,r.y,r.w,r.h);return}
      const A=r.P,s=r.s+.6;for(let j=0;j<A.length;j+=4){const a=borne(p*1.7-(1-A[j]/W)*.6-A[j+3]*.1);if(a>=1)continue;const e=a*a,z=s*(1-a*.85);c.fillRect(A[j]+e*W*(.3+.75*A[j+2])-s/2,r.y+A[j+1]-e*H*(.04+.3*A[j+3])+Math.sin(A[j+2]*20+T*2+a*5)*e*26-s/2,z,z)}})}}
},
// Les 19 noms, sur la pierre du monument. La lumière s'arrête sur un seul à la fois, puis ils sont tous là, ensemble.
noms(el){
  const S={g:1,i:0,z:0},N=$('li',el).map(l=>{const[a,b]=l.textContent.split(' ');return[a.toUpperCase(),b]}),n=N.length;let pol=0,cle='',larg={},tN={},vu=-1,vuT=0;document.fonts.load('800 40px Besley').then(()=>{pol=1;cle=''});
  const O=document.createElement('canvas'),q=O.getContext('2d');
  const taille=(W,H)=>{const k=W+'x'+H+pol;if(k===cle)return;cle=k;q.font='800 100px Besley';let m=0;N.forEach(([a,b])=>{larg[a]=q.measureText(a).width/100;m=Math.max(m,larg[a])});q.font='600 100px Besley';N.forEach(([a,b])=>larg[b]=q.measureText(b).width/100);N.forEach(([a])=>tN[a]=Math.min((W-2*marge(W))/larg[a],W<H?H*.125:H*.24))};
  const D=(W,H)=>W<H?H*.27:H*.36;
  return{S,vivant:1,c:['gris','gris'],zone:(W,H)=>{taille(W,H);return[H*.36,H*.93]},temps:[...N.map((_,i)=>.07+.74*i/(n-1)),.93],pas:N.map((_,i)=>i===n-1?2.2:1),tenue:.93,cran:1,tl(t){t.to(S,{g:0,duration:.055,ease:'sine.inOut'},.008).to(S,{i:n-1,duration:.74,ease:'none'},.07).to(S,{z:1,duration:.09,ease:'power2.inOut'},.83).to(S,{g:1,duration:.05,ease:'sine.inOut'},.95)},
  dessine(c,W,H,T){taille(W,H);const nuit=1-S.g,z=S.z,d=D(W,H),cur=Math.round(S.i);if(cur!==vu){vu=cur;vuT=T}
    const fl=1+.05*Math.sin(T*5.1)+.035*Math.sin(T*11.7+1);AMB.ciel(c,'pierre',W,HT,T,[.5+.03*Math.sin(T*.5),(H*mele(.4,.35,z))/HT,mele(.8,.62,z)*fl,S.g,S.i*d/HT*(1-z*.12),mele(W<H?6:3.4,.9,z)],[],undefined,['#2a2925','#0c0b0a']);
    const co=W>H?2:1,ra=Math.ceil(n/co),rg=H*.86/ra,tF=Math.min(rg*.66,(W-2*marge(W))/co/14),y0=H*.45;c.textAlign='center';c.textBaseline='alphabetic';
    const grave=(t,x,y,px,poids,l,or)=>{c.font=`${poids} ${px}px Besley`;const e=Math.max(.7,px*.024);
      if(nuit>0){c.fillStyle=`rgba(255,238,205,${(.05+.5*l)*nuit})`;c.fillText(t,x+e,y+e*1.2);c.fillStyle=`rgba(6,5,4,${.55+.4*l})`;c.fillText(t,x-e*.5,y-e*.5)}
      if(or>0){const g=c.createLinearGradient(0,y-px*.74,0,y);g.addColorStop(0,`rgba(255,247,214,${or})`);g.addColorStop(.42,`rgba(247,206,104,${or})`);g.addColorStop(1,`rgba(178,118,30,${or})`);c.fillStyle=g;c.fillText(t,x,y)}
      if(S.g>0){c.fillStyle=`rgba(0,0,0,${S.g})`;c.fillText(t,x,y)}};
    N.forEach(([a,b],i)=>{const e=Math.abs(i-S.i),pres=1-lisse(.12,.75,e),yf=mele(y0+(i-S.i)*d,H*.05+(i%ra+.5)*rg+tF*.36,z);if(yf<-H*.2||yf>HT+H*.2)return;
      const cx=W*(co>1?(i<ra?.27:.73):.5),l=Math.max(pres,z),or=Math.max(pres,z*.94)*nuit,pn=mele(tN[a],tF,z),pp=mele(Math.max(H*.048,tN[a]*.44),tF,z),wa=larg[a]*pn,wb=larg[b]*pp,tot=wa+pn*.32+wb;
      grave(a,mele(W/2,cx-tot/2+wa/2,z),yf,pn,800,l*(1-z*.3),or);grave(b,mele(W/2,cx+tot/2-wb/2,z),yf+(tN[a]*.16+Math.max(H*.048,tN[a]*.44)*.95)*(1-z),pp,600,l*(1-z*.3),or*.95);
      // un reflet passe une fois sur le nom qui vient de s'allumer
      const r=(T-vuT)/1.3;if(i===cur&&r<1&&z<.1&&nuit>.5&&pres>.3){const w=wa,X=W/2-w/2+(r*1.5-.25)*w,g=c.createLinearGradient(X-w*.16,0,X+w*.16,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(255,255,255,${.85*pres})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.font=`800 ${pn}px Besley`;c.fillText(a,W/2,yf)}});
    if(z<1&&nuit>0){const g=c.createLinearGradient(0,0,0,H);const o=.8*nuit*(1-z);g.addColorStop(0,`rgba(0,0,0,${o})`);g.addColorStop(.26,'rgba(0,0,0,0)');g.addColorStop(.7,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${o})`);c.fillStyle=g;c.fillRect(0,0,W,HT)}}}
},
// 11. Rendre gorge : la mâchoire serre, et les pièces ressortent
gorge(){
  const S={j:-.03,n:0,k:0,m:0,s:0,l:0,mo:0,ou:0};let U,D,cle='';
  const texte=(k,W,H)=>pile(k?['B:AUX PROFITEURS','G:DE LA GUERRE']:['B:FAIRE RENDRE','B:GORGE'],marge(W),W-2*marge(W),W<H?(k?[1.9,1.35]:[1.9,1.9]):(k?[1.2,.8]:[1.05,.85]),H*(W<H?.42:.56),H/2);
  return{S,vivant:1,c:['orange','orange'],zone:(W,H)=>[texte(0,W,H).haut,texte(1,W,H).bas],temps:[.3,.58,.79,.99],pas:[1,.8,1.1],cran:1,evts:[[.46,t=>t.fromTo(S,{mo:0},{mo:1,duration:.14,ease:'power3.in'},0).fromTo(S,{s:0},{s:1,duration:.001},.13).to(S,{s:0,duration:.55,ease:'power1.out'},.14)],[.68,t=>t.fromTo(S,{ou:0},{ou:1,duration:.34,ease:'back.out(1.5)'},0).fromTo(S,{m:0},{m:1,duration:2.9,ease:'none'},.04)]],tl(t){t.to(S,{n:1,duration:.15,ease:'sine.inOut'},.14).to(S,{j:.17,duration:.14,ease:'power2.out'},.15).to(S,{j:.115,duration:.14,ease:'sine.inOut'},.3).to(S,{l:1,duration:.13,ease:'sine.in'},.5).set(S,{k:1},.56).to(S,{j:-.03,duration:.1,ease:'power2.in'},.85).to(S,{n:0,l:0,duration:.13,ease:'sine.inOut'},.85)},
  dessine(c,W,H,T){const jj=mele(S.j,.5,S.mo*(1-S.ou)),P=W<H,cl=W+'x'+H,HM=H*.62;if(cle!==cl){cle=cl;U=machoire(W,HM,0);D=machoire(W,HM,1)}
    fond(c,W,H,ORANGE);c.save();if(S.s>0)c.translate(Math.sin(S.s*61)*S.s**2*W*.02,Math.cos(S.s*47)*S.s**2*H*.018);
    // la gorge : la lumière se resserre au fond
    if(S.n>0){const g=c.createRadialGradient(0,0,.06,0,0,1);g.addColorStop(0,'rgba(255,150,60,0)');g.addColorStop(.42,`rgba(214,72,14,${.5*S.n})`);g.addColorStop(.72,`rgba(84,14,4,${.94*S.n})`);g.addColorStop(1,`rgba(10,1,0,${S.n})`);c.save();c.translate(W/2,H/2);c.scale(Math.max(W*(P?.95:.66),H*.3),H*(P?.42:.56));c.fillStyle=g;c.fillRect(-4,-4,8,8);c.restore()}
    const b=texte(S.k,W,H),J=H*Math.max(0,jj),z=borne((H-2*J-H*.012)/b.t,.01,1),serre=1-z;c.fillStyle='#000';if(jj<.495)for(const[k,x,y,w,h]of b.L)mot(c,k,x-w*.02*serre,H/2+(y-H/2)*z,w*(1+.04*serre),h*z);
    const or=(n0,n1)=>{for(let i=n0;i<n1;i++){const a=S.m*1.45-hasard(i)*.5;if(a<=0||a>1.15)continue;const v=hasard(i+7),an=(hasard(i+5)-.5)*2.5,pr=i%5===0,z=pr?.5+a*a*3.1:.55+a*.75,X=W/2+(hasard(i+3)-.5)*W*.62+Math.sin(an)*a*W*(P?.75:.6),Y=H/2-Math.cos(an)*a*H*(.55+.6*v)*(pr?.6:1)+a*a*H*(1.15+(pr?.2:.35));if(Y>HT+90)continue;vole(c,'or',X,Y,(P?W*.044:W*.019)*z*(.8+.4*v),a*(9+9*v)+i,(hasard(i+9)-.5)*a*5)}};
    if(S.m>0&&S.m<1)or(0,46);
    // la mâchoire
    if(jj>-.028){const e=H*.03;c.save();c.translate(0,H-H*jj+HM*.97-H*0);c.scale(1,-1);c.drawImage(D,0,0,W,HM);c.restore();c.fillStyle='#000';const by=H-H*jj+HM*.96;if(by<HT)c.fillRect(-60,by,W+120,HT-by+60);c.drawImage(U,0,H*jj-HM*.97+e*.35*lisse(.3,.5,jj),W,HM);const hy=H*jj-HM*.97;if(hy>0)c.fillRect(-60,-60,W+120,hy+61)}
    // l'or brille derrière les dents avant de sortir
    if(S.l>0){c.globalCompositeOperation='lighter';const o=S.l*(jj>.3?1:.45)*(.85+.15*Math.sin(T*9)),g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(255,214,110,${.85*o})`);g.addColorStop(.35,`rgba(255,150,40,${.36*o})`);g.addColorStop(1,'rgba(255,110,10,0)');c.save();c.translate(W/2,H/2);c.scale(W*(P?.7:.5),H*mele(.05,.2,S.l)*(jj>.3?1:1.7));c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
      for(let i=0;i<30&&S.s>0;i++){const a=1-S.s,X=W*(.1+.8*hasard(i+4)),Y=H/2+(hasard(i)-.6)*a*H*.4+a*a*H*.22;c.fillStyle=`rgba(255,220,150,${S.s})`;c.fillRect(X,Y,2.4,2.4)}c.globalCompositeOperation='source-over'}
    if(S.m>0&&S.m<1)or(46,78);c.restore()}}
},
// 12. « À bas » tombe et écrase « la guerre »
abas(){
  const S={f:0,q:0,s:0,e:0,k:0,a:0,b:0,c:0};
  const fin=(W,H)=>pile(['B:À BAS','B:LA GUERRE !','G:VIVE LA FRANCE,','G:VIVE LA RÉPUBLIQUE','G:ET VIVE L’HUMANITÉ.'],marge(W),W-2*marge(W),W<H?[1.6,1.7,1.15,1.1,1.1]:[1,1,.9,.9,.9],H*(W<H?.56:.76),H*(W<H?.5:.54));
  const debut=(W,H)=>H*(W<H?.21:.52);
  return{S,c:['jaune','jaune'],zone:(W,H)=>{const b=fin(W,H).bas;return[b-debut(W,H),b]},temps:[.1,.4,.69,.78,.93],pas:[1,1.05,.55,.65],cran:1,evts:[[.2,t=>t.fromTo(S,{f:0},{f:1,duration:.44,ease:'power3.in'},0).fromTo(S,{q:0},{q:1,duration:.06,ease:'power2.out'},.44).to(S,{q:0,duration:.75,ease:'elastic.out(1.1,.35)'},.5).fromTo(S,{s:0},{s:1,duration:.001},.44).to(S,{s:0,duration:.6,ease:'power1.out'},.45).fromTo(S,{e:0},{e:1,duration:1.1,ease:'power2.out'},.44)]],tl(t){t.to(S,{k:1,duration:.12,ease:'power3.inOut'},.5);['a','b','c'].forEach((k,i)=>t.to(S,{[k]:1,duration:.08,ease:'back.out(1.6)'},.6+i*.09))},
  dessine(c,W,H){fond(c,W,H,JAUNE);c.save();if(S.f>=1&&S.s>0)c.translate(Math.sin(S.s*47)*S.s*W*.012,Math.cos(S.s*39)*S.s*H*.018);c.fillStyle='#000';
    const F=fin(W,H),bas=F.bas,P=W<H,m=marge(W),w=W-2*m,g=H*(P?.02:.032),plat=H*(P?.032:.05),hA=P?nat('B:À BAS',w)*2:H*.52;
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
// Le rythme. Chaque scène a ses « temps » : les moments où la phrase est lisible. Le défilement ralentit sur chaque temps et accélère entre deux.
// Il faut toujours à peu près la même distance pour passer d'une phrase à la suivante (le nombre donné dans source/discours-1921.txt, en % d'écran).
function rythmer(){for(const A of A1){const P=A.P,tm=P.temps,u=+A.el.dataset.pas/100,av=borne(-parseFloat(A.el.style.marginTop||0)/A.H+.07,.24,.5),pas=i=>u*(Array.isArray(P.pas)?P.pas[i]:1),X=[0,av];for(let i=0;i<tm.length-1;i++)X.push(X[X.length-1]+pas(i));X.push(X[X.length-1]+(P.sortie||.26));
  A.X0=X;A.Y0=[0,...tm,1];A.L=X[X.length-1];A.el.style.height=A.HT+A.X+(A.L-(P.mord||0))*A.H+'px' /* mord : le texte suivant commence à monter avant la fin de la scène, pour ne pas laisser d'écran vide */}}
function lecture(A,p){const X=A.X0,Y=A.Y0,x=p*A.L,n=X.length-1;let i=0;while(i<n-1&&x>X[i+1])i++;const u=borne((x-X[i])/(X[i+1]-X[i])),t=A.P.tenue??.8,l=u*u*u*(u*(u*6-15)+10),v=i===0?1-(1-u)**2:i===n-1?u*u:l;return mele(Y[i],Y[i+1],mele(u,v,i===0||i===n-1?.7:t))}
// Si on s'arrête pile entre deux phrases, la page glisse doucement jusqu'à la plus proche
function cran(A,v,sens){const X=A.X0,x=v*A.L;for(let i=1;i<X.length-2;i++)if(x>X[i]&&x<X[i+1]){const u=(x-X[i])/(X[i+1]-X[i]);if(u<.22||u>.78)return v;return(u>(sens>0?.36:.64)?X[i+1]:X[i])/A.L}return v}
const preparer=()=>{placer();rythmer()};preparer();ScrollTrigger.addEventListener('refreshInit',preparer);
A1.forEach(A=>{const{el,P,cv,c}=A;A.p=0;A.t=0;A.neuf=1;
  A.mesure=()=>{A.dernier='';if(!cv)return;const d=Math.min(devicePixelRatio||1,A.W<700?2:1.75)*Q;cv.width=Math.round(A.W*d);cv.height=Math.round(A.HT*d);c.setTransform(d,0,0,d,0,0)};
  const tl=A.tl=gsap.timeline({paused:true});P.tl(tl);tl.to({},{duration:.0001},.9999);
  A.evts=(P.evts||[]).map(([t,f])=>{const r=gsap.timeline({paused:true});f(r);r.progress(1).progress(0);return{t,r,la:0}});
  ScrollTrigger.create({trigger:el,start:'top top',end:()=>'+='+Math.max(1,A.L*A.H),onUpdate:s=>A.p=s.progress,onRefresh:s=>A.p=s.progress,...(P.cran?{snap:{snapTo:(v,s)=>cran(A,v,s?.direction||1),duration:{min:.25,max:.5},delay:.12,ease:'power1.inOut',inertia:false}}:{})});
  const actif=o=>{if(o&&!actifs.has(A)){A.neuf=1;actifs.add(A)}else if(!o)actifs.delete(A)};
  ScrollTrigger.create({trigger:el,start:'top bottom+=10%',end:'bottom top-=10%',onToggle:s=>actif(s.isActive),onRefresh:s=>{A.mesure();actif(s.isActive)}});
  A.mesure();
});
// Avance la scène vers l'endroit où l'on est rendu, avec un peu d'inertie, et déclenche ce qui se joue en vrai temps
function avancer(A,dt){const but=lecture(A,A.p);A.t=A.neuf||Math.abs(but-A.t)<.0002?but:A.t+(but-A.t)*(1-Math.exp(-dt/.13));A.tl.time(A.t);
  const passes=A.evts.filter(e=>A.t>=e.t&&!e.la);passes.forEach((e,i)=>{e.la=1;if(A.neuf||i<passes.length-1)e.r.pause().progress(1);else e.r.timeScale(1).play(0)});
  for(const e of A.evts)if(e.la&&A.t<e.t-.004){e.la=0;if(A.neuf)e.r.pause().progress(0);else e.r.timeScale(3.5).reverse()}A.neuf=0}
// La couleur du navigateur (barre d'adresse, bords quand on tire la page) suit ce qu'on voit
const COUL={nuit:NUIT,rose:ROSE,jaune:JAUNE,orange:ORANGE,vert2:VERT,neige:NEIGE,gaz:GAZ,noir:'#000000',blanc:'#ffffff',gris:coul('gris'),bleu:coul('bleu')},SOMBRE={noms:'#0b0a08',gorge:'#120200',obus:'#07070b',front:'#040307'};
let blocs=[],couleur='';const meta=document.querySelector('meta[name=theme-color]')||document.head.appendChild(Object.assign(document.createElement('meta'),{name:'theme-color'}));
ScrollTrigger.addEventListener('refresh',()=>{blocs=$('.an1921 .affiche>*').map(e=>({e,y:e.getBoundingClientRect().top+scrollY,A:A1.find(A=>A.el===e),n:(e.getAttribute('style')||'').match(/--p:\s*var\(--(\w+)/)?.[1]||'rose'}))});
function teinter(){const y=scrollY+innerHeight*.5;let b=blocs[0];for(const q of blocs)if(q.y<=y)b=q;if(!b)return;const A=b.A,t=A&&A.t,n=!A?COUL[b.n]:SOMBRE[A.el.dataset.clip]&&t>.06&&t<.94?SOMBRE[A.el.dataset.clip]:COUL[A.P.c[t<.6?0:1]];if(n&&n!==couleur){couleur=n;meta.content=n;document.documentElement.style.background=document.body.style.background=n}}
let lents=0,avant=0;const FIXE=/[?&]qualite/.test(location.search);
gsap.ticker.add(T=>{
  const dt=Math.min(.1,T-avant);avant=T;if(actifs.size&&dt<.1&&!FIXE){lents=borne(lents+(dt>.034?1:-.6),0,60);if(lents>45&&Q>.5){Q*=.72;lents=0;A1.forEach(A=>A.mesure())}}
  teinter();for(const A of actifs){avancer(A,dt);const S=A.P.S,k=A.P.vivant?0:A.W+'x'+A.H+Object.keys(S).map(q=>typeof S[q]==='number'?S[q].toFixed(4):'').join();if(k&&k===A.dernier)continue;A.dernier=k;HT=A.HT;if(A.c){A.c.globalAlpha=1;A.c.lineJoin='round'}A.P.dessine(A.c,A.W,A.H,T)}});

// L'encre remplit la phrase mot à mot
gsap.to('.encre span',{opacity:1,stagger:.1,duration:.18,ease:'none',scrollTrigger:{trigger:'.encre p',start:'top 78%',end:'bottom 55%',scrub:.4}});
// Les journaux tombent sur la table
$('.an1921 .face .presse').forEach((p,i)=>gsap.from(p,{y:-innerHeight*.5,scale:1.5,rotation:11,opacity:0,duration:.7,delay:innerWidth>900?i*.14:0,ease:'power3.in',scrollTrigger:{trigger:p.parentNode.children[innerWidth>900?0:i],start:'top 82%',toggleActions:'play none none none'}}));
document.fonts.ready.then(()=>ScrollTrigger.refresh());
}
