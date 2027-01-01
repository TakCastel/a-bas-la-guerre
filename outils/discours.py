"""La page du discours de 1921 : un clip en dix-huit plans, entre des passages à lire.
source/discours-1921.txt : « # lire couleur » = texte normal, « # clip nom hauteur » = plan animé (clip1921.js).
Les lettres des plans animés sont exportées en tracés dans lettres.js, pour être dessinées et déformées sur un canvas."""
import html,json,re
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
POL={'B':'fonts/bowlby-one-latin-400-normal.woff2','G':'fonts/league-gothic-latin-400-normal.woff2'}
MOTS='''B:MESDEMOISELLES,|B:MESDAMES,|B:MESSIEURS,|G:MES CHERS CAMARADES,|B:MES CHERS CAMARADES,|G:MESDEMOISELLES,|G:MESDAMES,|G:MESSIEURS,
B:0|B:1|B:2|B:4|B:5|B:6|B:7|B:8|B:9
B:C’EST LA|B:MOBILISATION !
B:C’EST LA|B:GUERRE,|B:FOLIE,|B:BARBARIE|G:QUI REPREND|B:SES DROITS.
B:UN SOU|G:PAR JOUR|G:PENDANT QUINZE MOIS,|G:POUR FAIRE CE MÉTIER LÀ)
B:AH ! CES HIVERS,|G:CES LONGS HIVERS|G:PASSÉS EN LIGNE,|B:SANS ABRI,|B:SANS FEU,|B:SANS SOMMEIL|G:ET LES PIEDS GELÉS,
G:MÉRITENT D’ÊTRE|B:GRILLÉS|B:À PETIT FEU
G:« CE SONT|B:TOUJOURS LES MÊMES|G:TOUJOURS LES MÊMES|G:QUI SE FONT|B:TUER »
B:LEUR JEUNESSE,|B:LEUR AMOUR,|G:LEURS ESPÉRANCES,|B:LEUR VIE…
B:FAIRE RENDRE|B:GORGE|B:AUX PROFITEURS|G:DE LA GUERRE
B:À BAS|B:LA GUERRE !|G:VIVE LA FRANCE,|G:VIVE LA RÉPUBLIQUE|G:ET VIVE L’HUMANITÉ.
B:LE FRONT.
G:SOUS LES|B:BOMBARDEMENTS|G:CONTINUELS|B:DE TORPILLES|G:ET D’ENGINS|B:DE TOUS|B:CALIBRES,|G:VENANT DE|B:TOUTES|G:LES DIRECTIONS,
G:CES HEURES ENTIÈRES|B:PASSÉES AVEC|B:LE MASQUE|G:SUR LE NEZ,
B:POILUS.|G:NOUS MONTIONS|B:NOTRE CALVAIRE|B:À LA CÔTE 304|G:OU À L’HARTMANNSWILLERKOPF,
G:QUE LA VICTOIRE|B:EST VENUE|G:DÉLIVRER NOS|B:CHAUMIÈRES,
G:CENTIMES|G:FRANCS|B:3|B:SOU|B:SOUS|G:SOIT 22 FRANCS 80.'''
# La version anglaise : les mots de chaque scène (les noms sont ceux de la fonction X dans clip1921.js)
SCENES_EN=dict(
 ouverture=['G:YOUNG LADIES,','G:LADIES,','G:GENTLEMEN,','G:MY DEAR COMRADES,'],ouverture2=['B:YOUNG LADIES,','B:LADIES,','B:GENTLEMEN,','G:MY DEAR COMRADES,'],
 orage=['B:IT IS','B:MOBILISATION!'],orage_h=[.7,2.4],orage_l=[.42,1.7],
 tunnel=[['B:IT IS','B:WAR,'],['B:IT IS','B:MADNESS,'],['B:IT IS','B:BARBARISM'],['G:TAKING HOLD'],['B:ONCE MORE.']],
 tunnel_t=.55,
 front='B:THE FRONT.',
 obus=[['G:UNDER CONSTANT','B:BOMBARDMENT'],['B:BY MORTAR','B:BOMBS'],['G:AND SHELLS','B:OF EVERY','B:CALIBRE,'],['G:COMING FROM','B:EVERY','G:DIRECTION,']],
 gaz=['G:THOSE HOURS','B:ON END','B:SPENT IN','G:OUR GAS MASKS,'],
 fusee=['G:ALWAYS THE SAME','B:POILUS.'],
 cote=['G:WE CLIMBED','B:OUR CALVARY','B:UP HILL 304','G:OR HARTMANNSWILLERKOPF,'],
 jour=['G:NOW THAT VICTORY','B:HAS COME','G:TO FREE OUR','B:HOMES,'],
 sous='G:OR 22 FRANCS 80.',
 hiver=['B:AH! THOSE WINTERS,','G:THOSE LONG WINTERS','G:SPENT IN THE LINE,','B:NO SHELTER,','B:NO FIRE,','B:NO SLEEP,','G:OUR FEET FROZEN,'],
 feu=['G:DESERVE TO BE','B:ROASTED','B:OVER A SLOW FIRE'],
 memes_debut='G:“IT’S',memes_w=[.3,.15],memes_h='G:ALWAYS THE SAME ONES',memes_l='B:ALWAYS THE SAME ONES',memes_fin=['G:WHO GET','B:KILLED”'],
 poussiere=['B:THEIR YOUTH,','B:THEIR LOVE,','G:THEIR HOPES,','B:THEIR LIVES…'],
 gorge1=['B:WRING THEM','B:OUT OF'],gorge2=['G:THE WAR','B:PROFITEERS'],gorge_h=[.8,2.2],gorge_l=[.42,1.1],
 voix_pied=.17, # la place du bas des « p » de « happens »
 abas=['B:DOWN','B:WITH WAR!','G:LONG LIVE FRANCE,','G:LONG LIVE THE REPUBLIC','G:AND LONG LIVE HUMANITY.'])
def mots(x):return [x] if isinstance(x,str) and x[1:2]==':' else [m for y in (x.values() if isinstance(x,dict) else x) for m in mots(y)] if isinstance(x,(list,dict)) else []
MOTS_EN='|'.join(mots(SCENES_EN)+['B:%d'%i for i in range(10)]+['G:CENTIMES','G:FRANCS','B:SOU','B:SOUS'])
FR=dict(src='discours-1921',lettres='lettres.js',mots=MOTS,scenes=None,voix=('« Pars','tranquille,','quoi qu’il','arrive,'),seul='Ils ont donné tout.',photo='Des soldats français installent un réseau de fils barbelés dans un champ.',base='')
EN=dict(src='discours-1921-en',lettres='lettres-en.js',mots=MOTS_EN,scenes=SCENES_EN,voix=('“Go, and','don’t worry.','Whatever','happens,'),seul='They gave everything.',photo='French soldiers setting up barbed wire in a field.',base='../')
PHRASES=dict(orage=4,front=2,obus=1,fusee=1)
def lettres(V):
    G={};M={};C={}
    for k,p in POL.items():
        f=TTFont(p);gs=f.getGlyphSet();ordre=f.getGlyphOrder();f.flavor=None
        bp=BoundsPen(gs);gs[f.getBestCmap()[ord('H')]].draw(bp);C[k]=round(bp.bounds[3])
        from io import BytesIO
        b=BytesIO();f.save(b);h=hb.Font(hb.Face(b.getvalue()))
        for t in sorted({m[2:] for l in V['mots'].split('\n') for m in l.split('|') if m[0]==k}):
            u=hb.Buffer();u.add_str(re.sub(r' (?=[!»])','\u00a0',t));u.guess_segment_properties();hb.shape(h,u)
            x=0;L=[];B=[]
            for i,q in zip(u.glyph_infos,u.glyph_positions):
                n=ordre[i.codepoint];bp=BoundsPen(gs);gs[n].draw(bp)
                if bp.bounds:
                    if k+n not in G:
                        s=SVGPathPen(gs,ntos=lambda v:str(round(v)));gs[n].draw(TransformPen(s,(1,0,0,-1,0,0)));G[k+n]=s.getCommands()
                    a=bp.bounds;L.append([k+n,x,round(a[0]),round(-a[3]),round(a[2]),round(-a[1])]);B.append((x+a[0],-a[3],x+a[2],-a[1]))
                x+=q.x_advance
            M[k+':'+t]=dict(b=[round(min(v[0] for v in B)),round(min(v[1] for v in B)),round(max(v[2] for v in B)),round(max(v[3] for v in B))],l=L)
    j=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
    open(V['lettres'],'w').write('window.LETTRES='+j(dict(g=G,m=M,c=C))+';\n'+('window.SCENES='+j(V['scenes'])+';\n' if V['scenes'] else ''))
def page(c,V=FR):
    """c : les fonctions de construire.py (riche, e, esp, mot, NOMS, cri, largeur)."""
    lettres(V);o=[];avant=''
    for b in re.split(r'(?m)^# ',open(f'source/{V["src"]}.txt').read())[1:]:
        t,*P=[x for x in b.strip().split('\n')];P=[x for x in P if x.strip()];k,*a=t.split()
        par=lambda q:c['mot'](q[1:]) if q[0]=='=' else f'<figure class="photo"><img src="{V["base"]}img/{q[1:]}.jpg" width="1120" height="664" loading="lazy" alt="{V["photo"]}"></figure>' if q[0]=='@' else f'<p>{c["riche"](q)}</p>'
        if k=='lire':
            o.append(f'<div class="lire{" suite" if a[0]==avant else ""}" style="--p:var(--{a[0]})"><div class="texte">'+''.join(par(q) for q in P if q[0]!='@')+'</div>'+''.join(par(q) for q in P if q[0]=='@')+'</div>')
        elif k=='clip':
            n,h=a;a=[''];dom=''
            dit=''.join(f'<p>{c["riche"](q.lstrip("="))}</p>' for q in P)
            if n in PHRASES:dom='<div class="eclairs" aria-hidden="true">'+''.join(f'<p>{c["riche"](q)}</p>' for q in P[:PHRASES[n]])+'</div>'
            if n=='sous':dom=f'<p class="legende" aria-hidden="true">{c["riche"](re.split(" 456",P[0][1:])[0])}</p>'
            if n=='poussiere':dom=f'<p class="seul" aria-hidden="true">{V["seul"]}</p>'
            if n=='voix':
                v=[]
                for l in V['voix']:
                    v.append('<span class="ligne">'+''.join(f'<i>{html.escape(x)}</i>' if x!='\u00a0' and x!=' ' else '&nbsp;' for x in c['esp'](l))+'</span>')
                dom='<p class="grossevoix" aria-hidden="true">'+''.join(v)+'</p>'
            o.append(f'<section class="clip c-{n}" data-clip="{n}" data-pas="{h}"><div class="cadre"><div class="dit">{dit}</div>'+('' if n=='voix' else '<canvas aria-hidden="true"></canvas>')+dom+'</div></section>')
        elif k=='reste':
            o.append(f'<div class="lire reste" style="--p:var(--{a[0]})"><div class="ancre"><p>{c["e"](P[0])}</p></div><div class="texte">'+''.join(par(q) for q in P[1:])+'</div></div>')
        elif k=='noms':
            o.append(f'<div class="lire" style="--p:var(--{a[0]})"><div class="texte">{par(P[0])}</div></div><section class="clip c-noms" data-clip="noms" data-pas="{a[1]}"><div class="cadre"><div class="dit"><ul>'+''.join(f'<li>{c["e"](n)}</li>' for n in c['NOMS'])+'</ul></div><canvas aria-hidden="true"></canvas></div></section>');a=['']
        elif k=='encre':
            o.append(f'<div class="lire encre{" suite" if a[0]==avant else ""}" style="--p:var(--{a[0]})"><p>'+' '.join(f'<span>{x}</span>' for x in c['e'](P[0]).split(' '))+'</p></div>')
        avant=a[0]
    return '\n'.join(o)
