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
  vec3 ref=max(c-nuit,0.)*fl*.6*smoothstep(.9,.0,pr);float P=0.;for(int i=0;i<8;i++){vec4 F=f[i];if(F.z>0.){vec2 d=vec2(q.x-F.x*s,(g.y-hz-.17)*2.1);P+=F.z*exp(-dot(d,d)*5.);}}
  c=ref+p[5]*P*mix(vec3(.5,.33,.2),vec3(.62,.72,.86),p[4])*(.16+1.05*bo*bo*1.5)*(1.-fl*.35);}
 float br=p[6]*smoothstep(.35,.0,abs(g.y-hz-.03))*fbm(q*vec2(2.6,6.)+vec2(t*.09,0.));c=mix(c,mix(vec3(.17,.13,.12),vec3(.36,.38,.42),p[4])*(.25+I2*1.6),clamp(br*1.3,0.,.9));
 gl_FragColor=vec4(fin(c*p[7],.035),1.);}`,
// p : épaisseur du gaz, avancée du nuage, jour, papier plat
gaz:`void main(){vec2 g=gl_FragCoord.xy/r;g.y=1.-g.y;float s=r.x/r.y;vec2 q=vec2(g.x*s,g.y);float hz=.56;
 vec3 c=mix(vec3(.36,.36,.27),vec3(.72,.69,.47),smoothstep(0.,hz,g.y));if(g.y>hz)c=mix(vec3(.25,.23,.14),vec3(.05,.045,.025),smoothstep(hz,1.,g.y))*(.7+.6*fbm(vec2(q.x*8.,(g.y-hz)*30.)));
 for(int i=0;i<3;i++){float k=float(i),z=1.+k*.75;vec2 u=q*vec2(1.5,2.5)/z*2.3+vec2(-t*(.05+.035*k)+k*3.7,k*9.+t*.018);vec2 w=vec2(fbm(u+t*.03),fbm(u+4.7-t*.025));float b=fbm(u+w*1.7);
  float ht=hz+.2-p[1]*(.62+.16*k)+(b-.5)*.34;float d=smoothstep(ht-.05,ht+.26,g.y+(b-.5)*.3)*smoothstep(.16,.62,b+p[0]*.42-.05);
  vec3 G=mix(vec3(.4,.34,.1),vec3(.9,.79,.42),b*.95+.12*(1.-g.y));c=mix(c,G,clamp(d*(.5+.32*p[0]+.1*k),0.,.96));}
 c*=p[2];c=mix(c,vec3(.796,.757,.486),p[3]);gl_FragColor=vec4(fin(c,.04*(1.-p[3])),1.);}`,
// p : lumière (x, y), force, papier gris, défilement de la pierre, resserrement de la lumière
pierre:`float R(vec2 u){return fbm(u*5.)*.1+fbm(u*70.)*.34+n(u*210.)*.56;}
void main(){vec2 g=gl_FragCoord.xy/r;g.y=1.-g.y;float s=r.x/r.y;vec2 q=vec2(g.x*s,g.y),u=q+vec2(3.,p[4]);float e=.0022,a=R(u);
 vec3 N=normalize(vec3((a-R(u+vec2(e,0.)))*.5,(a-R(u+vec2(0.,e)))*.5,.06));vec2 v=vec2(p[0]*s,p[1])-q;vec3 L=normalize(vec3(v*1.2,.2));
 float d=dot(v*vec2(.8,1.25),v*vec2(.8,1.25)),li=p[2]*(exp(-d*p[5])+.12*exp(-d*p[5]*.25));
 vec3 c=mix(vec3(.17,.168,.165),vec3(.33,.32,.3),smoothstep(.3,.7,a));c*=.72+.5*fbm(u*vec2(1.6,2.3)+4.);
 c*=vec3(.055,.058,.07)+li*vec3(1.25,1.02,.72)*(.25+1.15*max(dot(N,L),0.));
 c=mix(c,vec3(.769,.776,.769),p[3]);gl_FragColor=vec4(fin(c,.03*(1.-p[3])),1.);}`,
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
 c=mix(c,vec3(.769,.776,.769),p[2]);c=mix(c,vec3(.624,.816,.91),p[3]);gl_FragColor=vec4(fin(c,.03*(1.-p[2])*(1.-p[3])),1.);}`};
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
  const e=W<700?.62:Math.min(.5,560/W),w=Math.round(W*e),h=Math.round(H*e);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const P=new Float32Array(8),F=new Float32Array(32);p.forEach((v,i)=>P[i]=v);lum.slice(0,8).forEach((l,i)=>F.set(l,i*4));
  gl.viewport(0,0,w,h);gl.useProgram(g.P);gl.uniform2f(g.r,w,h);gl.uniform1f(g.t,T%600);gl.uniform1fv(g.p,P);gl.uniform4fv(g.f,F);gl.uniform3f(g.pl,...pl);gl.drawArrays(gl.TRIANGLES,0,3);
  c.drawImage(cv,0,0,W,H);
}
return{ciel};
})();
