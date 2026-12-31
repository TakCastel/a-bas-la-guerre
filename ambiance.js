// Les ambiances du discours de 1921 : ciels, fumées, gaz et nuages calculés par la carte graphique (WebGL),
// et quelques dessins partagés par les scènes : pièces, soldats, barbelés, bouffées de fumée.
const AMB=(()=>{
const cv=document.createElement('canvas');let gl=null;try{gl=cv.getContext('webgl',{alpha:false,antialias:false})}catch(e){}
const TETE=`precision highp float;uniform vec2 r;uniform float t;uniform float p[8];uniform vec4 f[8];uniform vec3 pl;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float n(vec2 q){vec2 i=floor(q),g=fract(q);g=g*g*(3.-2.*g);return mix(mix(h(i),h(i+vec2(1.,0.)),g.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),g.x),g.y);}
float fbm(vec2 q){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(q);q=mat2(1.6,1.2,-1.2,1.6)*q+7.3;a*=.5;}return v;}
vec3 fin(vec3 c,float g){return c+(h(gl_FragCoord.xy+fract(t)*91.)-.5)*g;}
`;
const PROG={
// p : horizon, nuages, clarté du ciel, avancée de la ligne de feu (-1 : aucune), froideur de la lumière, lumière au sol, brume, clarté générale
// f : lumières (x, y, force, rayon) ; pl : âge des gerbes de terre des trois premières
nuit:`float gerbe(vec2 q,vec4 F,float a,float hz,out float bas){bas=0.;if(a<=0.||a>=1.)return 0.;float H=.12+.62*pow(a,.42);float v=(hz-q.y)/H;if(v<-.02||v>1.3)return 0.;bas=v;
 float l=.045+.2*pow(max(v,0.),.8)*(.45+a);float b=fbm(vec2(q.x*7.,q.y*6.+a*5.)+F.x*9.);float u=abs(q.x-F.x)/l+(b-.5)*1.5;
 return smoothstep(1.05,.35,u)*smoothstep(1.15,.55,v+(b-.5)*.9)*smoothstep(1.,.45,a);}
void main(){vec2 g=gl_FragCoord.xy/r;g.y=1.-g.y;float s=r.x/r.y,hz=p[0];vec2 q=vec2(g.x*s,g.y);
 bool sol=g.y>hz;float pr=(g.y-hz)/max(.001,1.-hz);vec2 m=q;if(sol)m.y=hz-(g.y-hz)*1.5;
 vec2 w=vec2(fbm(m*2.1+vec2(t*.03,0.)),fbm(m*2.1+vec2(5.2,t*.02)));
 float nu=fbm(m*vec2(2.3,4.)+w*1.4+vec2(t*.03,0.)),ec=mix(.3,1.5,smoothstep(.32,.78,nu));
 float I=0.,I2=0.;for(int i=0;i<8;i++){vec4 F=f[i];if(F.z>0.){vec2 d=m-vec2(F.x*s,F.y);d.y*=1.2;float l=length(d);I+=F.z*exp(-l/F.w);I2+=F.z*exp(-l/(F.w*3.2));}}
 vec3 ch=vec3(1.,.46,.13)*(I*.9+I2*.42)+vec3(1.,.78,.5)*I*I*.7,fr=vec3(.6,.76,1.)*(I*.75+I2*.5)+vec3(1.)*I*I*.8;
 vec3 lu=mix(ch,fr,p[4]);
 vec3 c=mix(vec3(.012,.016,.032),vec3(.06,.075,.12),smoothstep(.3,.8,nu)*p[1])*p[2]*(.55+.9*m.y/hz),nuit=c;
 c+=lu*mix(1.,ec,.75);
 if(p[3]>-.5){float a=smoothstep(p[3],p[3]-.3,g.x),e=abs(m.y-hz),k=.62+.38*n(vec2(q.x*8.-t*.5,t*1.3)),v=a*k;
  c+=(vec3(1.,.36,.08)*(exp(-e*9.)*.8+exp(-e*3.2)*.27)*ec+vec3(1.,.78,.45)*exp(-e*42.)*.8)*v;}
 for(int i=0;i<3;i++){float a=i==0?pl.x:i==1?pl.y:pl.z,b;vec4 F=f[i];F.x*=s;float D=sol?0.:gerbe(q,F,a,hz,b);if(D>0.){vec3 T=mix(vec3(.05,.036,.026),vec3(.2,.15,.11),fbm(q*9.+a))*(1.+I2*2.);T+=vec3(1.,.44,.12)*exp(-max(b,0.)*2.9)*F.z*1.5;c=mix(c,T,D*.96);}}
 if(sol){float bo=fbm(vec2(q.x*(5.+6.*(1.-pr)),pr*17.));float fl=smoothstep(.5,.62,n(vec2(q.x*(4.+7.*(1.-pr))+3.,pr*pr*20.+pr*9.)));
  vec3 ref=max(c-nuit,0.)*(fl*.35+smoothstep(.5,.85,n(vec2(q.x*(6.+9.*(1.-pr))+7.,pr*52.)))*.75)*.6*smoothstep(.55,.0,pr);float P=0.;for(int i=0;i<8;i++){vec4 F=f[i];if(F.z>0.){vec2 d=vec2(q.x-F.x*s,(g.y-hz-.17)*2.1);P+=F.z*exp(-dot(d,d)*5.);}}
  c=ref+p[5]*P*mix(vec3(.5,.33,.2),vec3(.62,.72,.86),p[4])*(.16+1.05*bo*bo*1.5)*(1.-fl*.35);}
 float br=p[6]*smoothstep(.35,.0,abs(g.y-hz-.03))*fbm(q*vec2(2.6,6.)+vec2(t*.09,0.));c=mix(c,mix(vec3(.17,.13,.12),vec3(.36,.38,.42),p[4])*(.25+I2*1.6),clamp(br*1.3,0.,.9));
 gl_FragColor=vec4(fin(c*p[7],.016),1.);}`,
// Vu à travers le masque. p : épaisseur du gaz, avancée du nuage, jour, papier plat, masque refermé, buée, respiration, avancée des soldats
// f[0] : centre y, rayon, écart des verres, étirement en hauteur ; f[1] : balancement de la tête
masque:`float f3(vec2 q){float v=0.,a=.55;for(int i=0;i<3;i++){v+=a*n(q);q=mat2(1.6,1.2,-1.2,1.6)*q+7.3;a*=.5;}return v;}
float cap(vec2 u,vec2 a,vec2 b,float e){vec2 k=u-a,d=b-a;return length(k-d*clamp(dot(k,d)/dot(d,d),0.,1.))-e;}
float sm(float a,float b,float k){float x=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,x)-k*x*(1.-x);}
// un soldat de dos : casque, sac et couverture roulée, capote, fusil. Les pieds sont en 0, le casque en 1.
float homme(vec2 u,float w,float c){u.x+=sin(w)*.012;u.y-=abs(cos(w))*.012;float k=sin(w)*.05;
 float d=length((u-vec2(0.,.86))/vec2(1.,1.3))-.056;d=sm(d,cap(u,vec2(0.,.84),vec2(0.,.74),.034),.02);
 float h=length((u-vec2(0.,.895))/vec2(.94,1.))-.09;h=max(h,.893-u.y);d=min(d,h);d=min(d,cap(u,vec2(-.092,.888),vec2(.092,.888),.0085));d=min(d,cap(u,vec2(0.,.97),vec2(0.,.996),.011));
 d=sm(d,cap(u,vec2(-.115,.68),vec2(.115,.68),.062),.05);d=sm(d,cap(u,vec2(0.,.62),vec2(0.,.42),.135),.05);
 float y=clamp((.46-u.y)/.3,0.,1.);d=sm(d,max(abs(u.x)-.125-.055*y,max(u.y-.46,.16-u.y)),.03);
 d=sm(d,cap(u,vec2(-.165,.66),vec2(-.2,.42),.046),.03);d=sm(d,cap(u,vec2(.165,.66),vec2(.19,.45),.046),.03);
 d=min(d,cap(u,vec2(-.075,.2),vec2(-.08,max(0.,k)),.046));d=min(d,cap(u,vec2(.075,.2),vec2(.08,max(0.,-k)),.046));
 vec2 sa=abs(u-vec2(0.,.59))-vec2(.128,.125);d=min(d,length(max(sa,0.))+min(max(sa.x,sa.y),0.)-.018);d=min(d,cap(u,vec2(-.15,.752),vec2(.15,.752),.034));
 vec2 a=vec2(.17,.36),b=vec2(.225+.03*c,1.06);d=min(d,cap(u,a,b,.014));d=min(d,cap(u,b,b+(b-a)*.24,.0055));return d;}
vec4 nappe(vec2 q,float k,float hz){float z=1.+k*.7;vec2 u=q*vec2(1.6,2.7)/z*2.2+vec2(-t*(.045+.03*k)+k*3.7,k*9.+t*.015);vec2 w=vec2(f3(u+t*.03),f3(u+4.7-t*.025));float b=fbm(u+w*1.8);
 float ht=hz+.17-p[1]*(.5+.16*k)+(b-.5)*.36;float d=smoothstep(ht-.06,ht+.3,q.y+(b-.5)*.32)*smoothstep(.2,.68,b+p[0]*.4-.04);
 vec3 G=mix(vec3(.27,.24,.07),vec3(.93,.83,.44),smoothstep(.2,.85,b+.16*(.7-q.y)));return vec4(G,clamp(d*(.62+.3*p[0]),0.,.97));}
vec3 dehors(vec2 q,float s){float hz=.55;
 vec3 c=mix(vec3(.24,.25,.2),vec3(.8,.74,.5),pow(smoothstep(-.05,hz,q.y),1.5));c*=.82+.36*f3(q*vec2(1.7,5.)+vec2(t*.02,0.));
 float cr=hz+.012*sin(q.x*9.+1.)+.008*n(q*30.);c=mix(c,mix(vec3(.23,.21,.13),vec3(.05,.045,.03),smoothstep(cr,1.,q.y)),smoothstep(cr-.003,cr+.003,q.y));
 vec4 g=nappe(q,0.,hz);c=mix(c,g.rgb,g.a*.85);
 for(int i=0;i<5;i++){float k=float(i),pr=i<3?0.:1.,av=1.-p[7]*(.86+.14*h(vec2(k,2.)));
  float H=(i<3?.085:.105)+av*(i<3?.12:.3),x=s*(.5+((i==0?.27:i==1?.53:i==2?.77:i==3?.33:.69)-.5)*(.62+.38*av))+(h(vec2(k,5.))-.5)*.02,y=hz+.022+av*(i<3?.045:.17);
  if(i==3){vec4 m=nappe(q+vec2(.4,0.),1.,hz);c=mix(c,m.rgb,m.a*.8);}
  vec2 u=vec2(q.x-x,y-q.y)/H;if(abs(u.x)<.42&&u.y>-.1&&u.y<1.45){float fl=.055-.03*pr,d=homme(u,t*2.1+k*1.9+p[7]*26.,h(vec2(k,8.))-.5);
   float al=smoothstep(fl,-fl*.35,d)*smoothstep(-.06,.42,u.y)*(.6+.38*pr)*(.18+.82*smoothstep(.05,.75,av));c=mix(c,mix(vec3(.4,.36,.17),vec3(.075,.068,.035),pr*.72+.12),al);}}
 vec4 a=nappe(q+vec2(1.3,0.),2.,hz);c=mix(c,a.rgb,a.a*.72);return c;}
void main(){vec2 g=gl_FragCoord.xy/r;g.y=1.-g.y;float s=r.x/r.y;vec2 q=vec2(g.x*s,g.y);
 float Z=mix(3.6,1.,p[4]);vec2 C=vec2(.5*s,f[0].x)+f[1].xy,m=(q-C)/Z;m.y/=f[0].w;
 float D=sm(length(m-vec2(-f[0].z,0.))-f[0].y,length(m-vec2(f[0].z,0.))-f[0].y,f[0].y*.34),R=f[0].y;
 float nez=exp(-abs(m.x)/(R*.16))*R*.1;D+=nez*step(0.,m.y);
 vec2 dv=vec2(0.);float gt=0.,ecl=0.;
 // gouttes sur le verre : elles déforment ce qu'on voit derrière
 for(int i=0;i<2;i++){float e=i==0?.052:.03;vec2 u=m/e+float(i)*17.3;u.y-=i==0?floor(t*0.)*1.:0.;vec2 ce=floor(u),fr=fract(u)-.5;float a=h(ce+3.1);if(a<p[5]*(i==0?.3:.42)){vec2 o=(vec2(h(ce+7.),h(ce+9.))-.5)*.5;float rr=.1+.2*h(ce+5.);vec2 v=(fr-o)/rr;v.y*=.86;float l=length(v);if(l<1.){dv=v*sqrt(1.-l*l)*-e*2.4;gt=smoothstep(1.,.75,l);ecl=smoothstep(.34,.1,length(v-vec2(-.36,-.42)))*.85;dv*=gt;gt*=smoothstep(.45,1.,l)*.45;}}}
 vec3 c=dehors(q+dv+vec2(0.,p[6]*.004),s)*p[2]*(1.+.22*p[4]);
 // la buée monte d'en bas, au rythme de la respiration
 float bu=p[5]*(.42+.58*p[6])*smoothstep(-.75,1.05,m.y/R+(f3(m*13.)-.5)*.9);bu*=1.-smoothstep(.0,.02,length(dv));
 c=mix(c,vec3(.88,.86,.7)*p[2],clamp(bu*.78,0.,.8));c=c*(1.-gt)+vec3(1.,.98,.86)*ecl*p[2];
 // reflet du verre
 float re=smoothstep(.0,.012,.02-abs(length(m-vec2(m.x<0.?-f[0].z:f[0].z,0.))-R*.86))*smoothstep(-.35,-.95,m.y/R)*.22;c+=re*vec3(1.,.96,.8)*p[2]*p[4];
 // le bord : flou, parce qu'il touche presque l'œil
 float on=smoothstep(0.,.18,p[4]);c*=mix(1.,.28+.72*smoothstep(-.002,-R*.3,D),on);
 vec3 k=vec3(.012,.011,.008)+vec3(.21,.18,.095)*exp(-max(D,0.)*34.)*p[2]*(.55+.45*smoothstep(R,-R,m.y))+vec3(.05,.043,.024)*exp(-max(D,0.)*8.)*p[2];
 float an=smoothstep(.0,.007,D)*smoothstep(.03,.016,D);k+=an*vec3(.36,.32,.22)*p[2]*pow(clamp(.5-.5*m.y/R*.9+.12*sin(m.x*40.),0.,1.),1.6);
 k*=.8+.4*f3(m*22.);c=mix(c,k,on*smoothstep(-.012,.008,D));
 c=mix(c,vec3(.796,.757,.486),p[3]);gl_FragColor=vec4(fin(c,.014*(1.-p[3])),1.);}`,
// Marbre noir veiné, dessiné une seule fois. p : pixels par unité, décalage vers le bas
marbre:`float veine(vec2 u,float f,float k){vec2 w=vec2(fbm(u*f*.6+1.7),fbm(u*f*.6+8.3));return exp(-abs(fbm(u*f+w*2.1)-.485)*k);}
void main(){vec2 u=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y+p[1])/p[0],v=mat2(.8,-.6,.6,.8)*u;v*=vec2(.62,1.5);
 float fo=fbm(v*1.5+fbm(v*2.3)*1.5),m=smoothstep(.36,.66,fbm(u*.95+31.)),n2=smoothstep(.4,.7,fbm(u*1.7+57.));
 vec3 c=mix(vec3(.05,.051,.057),vec3(.235,.236,.246),smoothstep(.3,.78,fo));c*=.86+.28*fbm(u*23.);
 float gr=fbm(u*17.+5.),ca=smoothstep(.3,.62,gr),a=veine(v,.8,200.)*(.26+.95*m)*(.35+.65*ca),b=veine(v*vec2(1.25,.9)+9.,1.7,300.)*(.14+.7*n2)*(.35+.65*ca),d=veine(v+21.,3.4,210.)*.34*(.2+m)*ca,e=veine(v*1.4+40.,6.5,170.)*.16*n2;
 // de fines éclaboussures blanches autour des grandes veines, comme dans le vrai marbre
 float ec=veine(v,.8,34.)*m*smoothstep(.5,.8,fbm(u*vec2(47.,58.)));
 c+=vec3(.86,.85,.81)*a+vec3(.6,.59,.57)*b+vec3(.5,.5,.49)*d+vec3(.4)*e+vec3(.26,.255,.245)*ec;
 gl_FragColor=vec4(fin(min(c,vec3(1.)),.012),1.);}`,
// p : ouverture des nuages, hauteur du soleil, papier gris au début, papier bleu à la fin
jour:`float N(vec2 u){vec2 w=vec2(fbm(u*.9+vec2(t*.02,0.)),fbm(u*.9+vec2(4.3,-t*.015)));return fbm(u+w*1.25);}
void main(){vec2 g=gl_FragCoord.xy/r;g.y=1.-g.y;float s=r.x/r.y;vec2 q=vec2(g.x*s,g.y),S=vec2(.5*s,p[1]);vec2 d=S-q;float l=length(d),o=p[0];
 vec2 u=q*vec2(1.7,2.7)*1.35+vec2(t*.022,o*.35);u+=normalize(q-S+.0001)*-o*.35;
 float b=N(u),b2=N(u+normalize(d+.0001)*.13);
 float trou=o*(1.25-l*.75);float D=smoothstep(.16+trou*.52,.42+trou*.5,b);
 float bord=clamp((b-b2)*3.2+.35,0.,1.);
 vec3 ciel=mix(vec3(.4,.69,.88),vec3(1.,.78,.42),exp(-l*1.9));ciel+=vec3(1.,.86,.56)*(exp(-l*8.)*.6+smoothstep(.055,.04,l)*.8);
 vec3 gr=mix(vec3(.35,.36,.38),vec3(.74,.75,.75),b*1.15-.05);vec3 nb=mix(mix(gr*.7,vec3(.78,.5,.42),o*.55*exp(-l*1.2)),vec3(1.,.87,.68),bord*o*(1.2-l*.6));nb=mix(gr,nb,smoothstep(0.,.35,o));
 vec3 c=mix(ciel,nb,D);
 vec2 a=normalize(d+.0001);float ra=pow(fbm(a*2.6+vec2(t*.04,9.))*.62+n(a*8.+vec2(3.,t*.1))*.5,2.2);c+=vec3(1.,.74,.36)*ra*.8*exp(-l*1.1)*smoothstep(.12,.55,o)*(1.-p[3]);c/=max(1.,max(c.r,max(c.g,c.b)));
 c=mix(c,vec3(.769,.776,.769),p[2]);c=mix(c,vec3(.624,.816,.91),p[3]);gl_FragColor=vec4(fin(c,.014*(1.-p[2])*(1.-p[3])),1.);}`};
const progs={};
function programme(nom){
  if(progs[nom]!==undefined)return progs[nom];const P=gl.createProgram();
  for(const[t,s]of[[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,TETE+PROG[nom]]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(nom,gl.getShaderInfoLog(o));gl.attachShader(P,o)}
  gl.bindAttribLocation(P,0,'a');gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return progs[nom]=null;
  const L=n=>gl.getUniformLocation(P,n);return progs[nom]={P,r:L('r'),t:L('t'),p:L('p[0]'),f:L('f[0]'),pl:L('pl')};
}
if(gl){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null})}
// Peint une ambiance dans tout le cadre. Sans carte graphique, un simple dégradé la remplace.
function ciel(c,nom,W,H,T,p,lum=[],pl=[-1,-1,-1],secours=['#05070d','#1a2030']){
  const g=gl&&programme(nom);if(!g){const d=c.createLinearGradient(0,0,0,H);d.addColorStop(0,secours[0]);d.addColorStop(1,secours[1]);c.fillStyle=d;c.fillRect(0,0,W,H);return}
  const e=(W<700?(nom==='masque'?1.05:.9):Math.min(.62,760/W))*ciel.q,w=Math.round(W*e),h=Math.round(H*e);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const P=new Float32Array(8),F=new Float32Array(32);p.forEach((v,i)=>P[i]=v);lum.slice(0,8).forEach((l,i)=>F.set(l,i*4));
  gl.viewport(0,0,w,h);gl.useProgram(g.P);gl.uniform2f(g.r,w,h);gl.uniform1f(g.t,T%600);gl.uniform1fv(g.p,P);gl.uniform4fv(g.f,F);gl.uniform3f(g.pl,...pl);gl.drawArrays(gl.TRIANGLES,0,3);
  c.drawImage(cv,0,0,W,H);
}
ciel.q=1; // baisse avec la qualité générale si l'appareil n'arrive pas à suivre
// Rend une matière dans une image à part, à la finesse voulue (pour ce qui ne bouge pas)
function matiere(nom,w,h,p,vers){const g=gl&&programme(nom);if(!g)return false;cv.width=w;cv.height=h;const P=new Float32Array(8);p.forEach((v,i)=>P[i]=v);gl.viewport(0,0,w,h);gl.useProgram(g.P);gl.uniform2f(g.r,w,h);gl.uniform1f(g.t,0);gl.uniform1fv(g.p,P);gl.drawArrays(gl.TRIANGLES,0,3);vers.drawImage(cv,0,0);return true}
return{ciel,matiere};
})();
