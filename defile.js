// Ce qui bouge quand on fait défiler la page.
{
const $=(q,r=document)=>[...r.querySelectorAll(q)],lent=matchMedia('(prefers-reduced-motion:reduce)').matches;
const borne=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mele=(a,b,t)=>`rgb(${rgb(a).map((x,i)=>Math.round(x+(rgb(b)[i]-x)*t))})`;
const choses=lent?[]:$('.chose'),jour=$('.jour')[0],troupeau=$('.troupeau>div')[0],blanc=$('.blanchit')[0];
const heures=jour?$('.heure',jour):[],etapes=$('.etape'),ciel=['#e9dcf7','#d3bdf0','#b99be3','#9f83d6','#1d1147','#0d0726'];
const scenes=lent?[]:$('.scene').map(s=>({s,dit:[...s.querySelector('.dit').children]})),coupures=lent?[]:$('.an1921 .face .presse');
if(scenes.length)document.body.classList.add('anime');
for(const {s} of scenes)$('.cri span',s).forEach((x,i)=>x.style.setProperty('--i',i));
let attend=false;
function dessine(){
  attend=false;const H=innerHeight;
  for(const {s,dit} of scenes){
    const r=s.getBoundingClientRect();if(r.bottom<-H||r.top>H*1.5)continue;
    const t=borne(-r.top/(r.height-H)),k=Math.min(dit.length-1,Math.floor(t*dit.length));
    s.style.setProperty('--e',borne(1-r.top/(H*.85)).toFixed(4));s.style.setProperty('--t',t.toFixed(4));
    dit.forEach((d,i)=>{d.classList.toggle('la',i===k);d.classList.toggle('passe',i<k)});
  }
  for(const c of coupures){const r=c.parentNode.getBoundingClientRect(),y=r.top+c.offsetTop-c.parentNode.offsetTop;c.style.setProperty('--e',borne((H-y)/(H*.55)).toFixed(4))}
  for(const c of choses)c.classList.toggle('parti',c.getBoundingClientRect().bottom<H*.42);
  if(jour){
    const y=H*.4;let k=0;heures.forEach((s,i)=>{if(s.getBoundingClientRect().top<=y)k=i});
    const r=heures[k].getBoundingClientRect(),t=borne((y-r.top)/r.height),a=+heures[k].dataset.t,b=heures[k+1]?+heures[k+1].dataset.t:a+20,m=a+(b-a)*t;
    jour.querySelector('#h').setAttribute('transform',`rotate(${m/2})`);jour.querySelector('#m').setAttribute('transform',`rotate(${m*6})`);
let et=etapes[0];for(const x of etapes)if(x.getBoundingClientRect().top<=y)et=x;
    const [n,q]=jour.querySelectorAll('.montre b,.montre span');if(n.textContent!==et.dataset.l){n.textContent=et.dataset.l;q.textContent=et.dataset.h}
    jour.style.setProperty('--p',k<3?mele(ciel[k],ciel[k+1],t):k===3?ciel[3]:mele(ciel[4],ciel[5],k===4?t*.6:.6+t*.4));
    jour.classList.toggle('nuit',k>3);
  }
  if(troupeau&&!lent){const r=troupeau.parentNode.getBoundingClientRect(),t=borne((H-r.top)/(H+r.height));troupeau.style.transform=`translateX(${(-1+t)*troupeau.scrollWidth*.62}px)`}
  if(blanc){const r=blanc.getBoundingClientRect(),g=blanc.querySelector('.fini')||blanc.querySelectorAll('.cri')[3];
    document.body.style.setProperty('--papier',mele('#63c08a','#ffffff',borne((H*.7-r.top)/(g.getBoundingClientRect().top-r.top))))}
}
const demande=()=>{if(!attend){attend=true;requestAnimationFrame(dessine)}};
// Un mois plus haut que l'écran défile jusqu'en bas avant d'être recouvert
const mois=()=>$('.ephemeride section').forEach(s=>s.style.top=Math.min(0,innerHeight-s.offsetHeight)+'px');
mois();addEventListener('resize',mois);document.fonts.ready.then(mois);
addEventListener('scroll',demande,{passive:true});addEventListener('resize',demande);dessine();
}
