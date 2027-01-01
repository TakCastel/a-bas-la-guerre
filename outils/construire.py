"""Assemble les pages. Usage : python3 outils/construire.py (demande uharfbuzz, fonttools, brotli)
Les textes viennent d'Alcide, du Petit Ardennais, de son courrier ou de Philippe Déglisière. Les rares phrases écrites pour le site passent par mot()."""
import html,re,os,sys
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from io import BytesIO
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(R)
sys.path.insert(0,'outils')
import discours
CARNET='https://takcastel.github.io/carnet-de-poilu/'
def police(p):
    f=TTFont(p);f.flavor=None;b=BytesIO();f.save(b);return hb.Font(hb.Face(b.getvalue()))
F={'B':police('fonts/bowlby-one-latin-400-normal.woff2'),'G':police('fonts/league-gothic-latin-400-normal.woff2')}
def largeur(k,t):
    b=hb.Buffer();b.add_str(t);b.guess_segment_properties();hb.shape(F[k],b)
    return sum(p.x_advance for p in b.glyph_positions)/F[k].face.upem
def esp(t):t=re.sub(r' (?=[!?;:»])','\u00a0',t);return re.sub(r'(?<=«) ','\u00a0',t)
e=lambda t:html.escape(esp(t),quote=False)
lire=lambda n:open(f'source/{n}.txt').read().strip().split('\n')
def cri(spec,tag='p',cls=''):
    o=[]
    for l in spec.split('|'):
        k,t=l.split(':',1);t=esp(t);a=' acc' if re.search('[ÀÂÉÈÊÔÛÎ]',t) else ''
        o.append(f'<span class="{k.lower()}{a}" style="--r:{largeur(k,t)*1.004:.3f}">{html.escape(t,quote=False)}</span>')
    return f'<{tag} class="cri {cls}">'+' '.join(o)+f'</{tag}>'
def riche(t):return re.sub(r'\[(\d{4}-\d\d-\d\d)\|([^\]]+)\]',rf'<a href="{CARNET}#j\1">\2</a>',e(t))
NOMS='Bocquillon Paulin,Brion Arthur,Chopin Gaston,Chéneaux Jules,Jadon Lucien,Jadon Auguste,Lederné Henri,Michel Marcel,Plumat Félicien,Robert Jules,Sury Louis,Sury Auguste,Sury Léon,Valtier Alfred,Vincent Fernand,Voirin Eugène,Voirin Pol,Liégeart Amédée,Voirin Isidore'.split(',')
def texte(nom,cls=''):
    o=[];fin=[];ouvert=False
    def ferme():
        nonlocal ouvert
        if ouvert:o.append('</div>');ouvert=False
    for l in lire(nom):
        if l.startswith('!!'):ferme();o.append(cri(l[2:].strip()))
        elif l.startswith('!~'):ferme();o.append('<div class="rappel" aria-hidden="true">'+cri(l[2:].strip(),'div')+'</div>')
        elif l.startswith('[[heure'):
            ferme();c,h,m,t=l[8:].split('|');fin.append('</div>');o.append(f'<div class="heure {c}" data-t="{int(h)*60+int(m)}" data-l="{t}">')
        elif l.startswith('[['):
            ferme();k=l[2:];fin.append('</div></div>' if k=='duo' else '</div>')
            o.append('<div class="duo"><div class="case">' if k=='duo' else f'<div class="{k}">' if k=='deux' else f'<div class="bande {k}">')
        elif l=='||':ferme();o.append('</div><div class="case">')
        elif l==']]':ferme();o.append(fin.pop())
        elif l=='@@noms':
            ferme();T=[n.upper() for n in NOMS];g=[T[k:k+2] for k in range(0,18,2)]
            o.append('<div class="bande pierre">'+cri('|'.join('G:'+', '.join(x)+',' for x in g)+'|B:'+T[18])+'</div>')
        elif l.startswith('@e '):
            ferme();a,h,x=l[3:].split('|');o.append(f'<div class="etape" data-l="{html.escape(a)}" data-h="{h}"><h2>{e(a)}</h2>'+(mot(x) if x else '')+'</div>')
        elif l.startswith('=='):ferme();o.append(mot(l[2:]))
        elif l=='@@suite':ferme();o.append('<img class="signature" src="img/signature-petit-ardennais.jpg" width="936" height="144" loading="lazy" alt="(À suivre.) Alcide Déglisière.">')
        else:
            if not ouvert:o.append(f'<div class="texte {cls}">');ouvert=True
            o.append(f'<p>{riche(l)}</p>')
    ferme();assert not fin,(nom,fin);return '\n'.join(o)
def philippe(*p,signe=True):return '<blockquote class="voix">'+''.join(f'<p>{riche(x)}</p>' for x in p)+('<footer>Philippe Déglisière</footer>' if signe else '')+'</blockquote>'
def presse(date,*p,titre='',tag='h3'):
    return f'<blockquote class="presse"><p class="tete">Le Petit Ardennais<small>{date}</small></p>'+(f'<{tag}>{e(titre)}</{tag}>' if titre else '')+''.join(f'<p>{riche(x)}</p>' for x in p)+'</blockquote>'
def image(f,w,h,alt,cls=''):return f'<figure class="{cls}"><img src="img/{f}" width="{w}" height="{h}" loading="lazy" alt="{html.escape(alt)}"></figure>'
def mot(*t):return '<div class="mot">'+''.join(f'<p>{riche(x)}</p>' for x in t)+'</div>'
P={}
# 1919 : ce qui a disparu s'efface quand on passe
inv=''
for l in lire('degats-1919'):
    a,b=l.split('|')
    b=re.sub(r'([^,.:]+(?:[,.:]|$)(?:\d+[^,.:]*[,.:])?)',lambda m:f'<span class="chose">{e(m[1])}</span>',b)
    inv+=f'<section><h2>{e(a)}</h2><p>{b}</p></section>'
P[1919]=('bleu','B:L’ANNÉE|B:DE LA PAIX',cri('B:L’ANNÉE|B:DE LA PAIX','h1')+mot('Alcide Déglisière est fermier aux Hauts-Chemins, un hameau du village de Baâlons, dans les Ardennes. Il a été soldat pendant toute la guerre de 14-18. Pendant ces quatre ans, sa ferme se trouvait dans la zone occupée par l’armée allemande.','Voici la dernière page de son carnet de guerre.')+'<div class="texte"><p>[1919-02-02|Dimanche 2 février], je pars à 13h et Emile Neveux avec son fils viennent m’accompagner jusqu’à Vendresse par les bois d’Omont. Je reviens par la Beauquerie et l’Espérance. Je suis aux Hts Chemins à 6h du soir.</p></div>'.replace('[1919-02-02|Dimanche 2 février]',f'<a href="{CARNET}#j1919-02-02">Dimanche 2 février</a>')
 +cri('B:C’EST FINI !')+'<div class="texte"><p>La guerre et le sale métier militaire ne sont plus qu’un mauvais rêve…</p></div>'
 +mot('L’État doit rembourser les dégâts de la guerre. Alcide fait donc la liste de ce qui a été cassé ou emporté chez lui pendant son absence. La voici en entier.')+f'<div class="manque">{inv}</div>')
# 1921 : le discours
P[1921]=('rose','B:À BAS|B:LA GUERRE !',cri('G:INAUGURATION DU MONUMENT|B:AU CIMETIÈRE|B:DE BAÂLONS','h1')+''+mot('Baâlons est un village de 300 habitants. Le dimanche 14 août 1921, on y inaugure le monument aux morts, devant environ 600 personnes. Quatre hommes font un discours, dont Alcide, qui parle comme ancien combattant.','Deux mots reviennent souvent à cette époque. Les « embusqués » sont les hommes qui se sont arrangés pour éviter le front. Les « profiteurs » sont ceux que la guerre a enrichis. Voici le discours en entier.')+'<p class="date">Baâlons, le 12 août 1921</p></div>'+discours.page(globals())+'<div class="feuille">'
 +mot('Le Petit Ardennais est le journal local. Voici ce qu’il a publié dans les jours qui ont suivi.')+'<div class="face">'
 +presse('17 août 1921','Il est à regretter qu’un passage d’un discours prononcé au cimetière ait suscité au cours même de la cérémonie la protestation unanime des assistants. Toutes les personnes présentes tinrent à manifester leur désapprobation de ces paroles qui par respect pour la mémoire de nos morts n’auraient pas dû être prononcées, ni dans ce lieu, ni en cette circonstance.')
 +presse('','Voulez-vous avoir la bonté d’insérer au sujet de l’inauguration du monument une réponse des poilus ? Vous avez dit qu’un passage du discours de notre camarade avait été désapprouvé par tout le monde présent, nous venons rectifier.','En effet, des murmures se sont fait entendre lorsqu’il parla de ceux qui n’avaient pas fait leur devoir pendant la guerre, des embusqués, des profiteurs de la guerre. Et d’aucuns parmi ceux que cela pouvait intéresser n’étaient pas contents et ça se comprend.','Quant à nous, anciens combattants de Baâlons, de Bouvellemont, nous disons qu’il a dit la vérité et nous l’approuvons. Il n’y avait donc pas unanimité ! Pour un groupe de Poilus : L.C.',titre='On nous écrit')
 +presse('','Le 14 août, à six heures du soir, après l’inauguration du monument commémoratif aux enfants de Baâlons morts pour la France, un vin d’honneur fut servi à la salle d’école, où M. Déglisière Alcide, agriculteur aux « Hauts-Chemins », conseiller municipal, ancien combattant, a fait faire une collecte pour la famille Boulanger, de Blagny, dont la mère est une veuve de guerre ; collecte qui a produit la somme de 64 fr. 50. Nous remercions M. Déglisière Alcide.',titre='Remerciements aux donateurs charitables')+'</div>')
# 1925 : la lettre, collée bande par bande
def bandes(nom):
    o=[];n=0
    for l in lire(nom):
        if l.startswith(('[[',']]','||','!~')):continue
        if l.startswith('!!'):o.append(cri(l[2:].strip()))
        else:n+=1;o.append(f'<p class="collage c{n%5}">{riche(l)}</p>')
    return '\n'.join(o)
P[1925]=('orange','B:SOIT,|B:JE RELÈVE|B:LE DÉFI.',cri('G:ÉLECTIONS À BAÂLONS','h1')+mot('En mai 1925, toutes les communes de France élisent leur conseil municipal. Voici la lettre qu’Alcide envoie au journal après le vote.','Les « cléricaux » sont ceux qui veulent que l’Église ait du pouvoir en politique. Les « camps volants » sont les nomades, les gens sans maison fixe. Ici, c’est une insulte. « A.C. » veut dire anciens combattants. « P.C.D.F. » veut dire « pauvres couillons du front », le surnom que les soldats se donnaient entre eux.')+'<p class="date">Le Petit Ardennais, 17 mai 1925</p><div class="mur">'+bandes('lettre-1925')+'</div>')
# 1927 : les faits divers, et le troupeau traverse
MOUTON='<svg viewBox="0 0 120 84" aria-hidden="true"><path d="M34 54v26M46 56v24M76 56v24M88 54v26" stroke="#000" stroke-width="7" fill="none"/><path d="M22 40c-8-2-9-15 1-17 0-11 14-15 20-8 6-9 20-9 25-1 8-6 20-1 20 8 10 1 13 13 5 19 1 11-11 17-19 12-6 8-19 8-24 1-9 5-21 1-22-6-3 0-6-3-6-8z"/><path d="M88 26c4-9 15-12 22-7 7 5 8 14 3 19-5 6-17 5-22-1z"/><circle cx="106" cy="25" r="2.6" fill="var(--p)"/></svg>'
P[1927]=('vert','B:MOUTON|B:ÉCRASÉ|G:PAR UNE AUTO',cri('B:MOUTON|B:ÉCRASÉ|G:PAR UNE AUTO','h1')+mot('Alcide élève des moutons, fait son cidre et achète des bois. Voici ce qui reste de cette vie à la ferme : deux articles du journal, une lettre et un plan.')+'<div class="troupeau" aria-hidden="true"><div>'+MOUTON*12+'</div></div><div class="unes">'
 +'<div>'+presse('23 juin 1927','Dimanche soir, vers 19h30, M. Déglisière-Belhommet, agriculteur, revenait des champs avec son troupeau de moutons. Entendant une auto dans la descente de Rougemont, il arrêta son troupeau, par prudence, à plusieurs mètres de la grand’route.','L’auto conduite par M. Dufeux, boucher, à Baâlons, qui roulait rapidement, happa l’un des moutons qui venait de sauter sur la route. L’animal passa sous la voiture et eut la tête broyée.','M. Dufeux paya la moitié de la valeur du mouton qui fut le lendemain débité dans le pays.')+'</div>'
 +'<div>'+mot('Un autre article sur les Hauts-Chemins, paru en octobre 1921.')+image('chien-dans-les-airs.jpg',870,934,'Le Petit Ardennais, 27 octobre 1921. Baâlons-Les Hauts-Chemins. Un chien dans les airs ! Jeudi dernier, un marchand ambulant de Saint-Menges conduisait une petite voiture à deux roues attelée d’un chien, transportant de la mercerie et des vêtements confectionnés. L’attelage sortait de la cour d’un cultivateur et traversait la petite ligne à voie étroite lorsque les deux roues de la voiture se heurtèrent contre les rails. L’attelage fit un saut de 4 mètres de longueur et le pauvre toutou se trouvait suspendu à un mètre dans les airs.','coupure')+'</div>'
 +'<div>'+mot('Une lettre reçue par Alcide. « 11 H 29 A 34 CA », c’est un peu plus de 11 hectares, soit environ seize terrains de football.')+'<blockquote class="courrier"><p>Poix-Terron, le 4-4-27</p><p>Monsieur,</p><p>J’ai l’honneur de vous informer que je suis chargé par le propriétaire actuel de vendre le bois dit de St Croix enclavé dans vos propriétés.</p><p>Je viens donc vous demander s’il n’entrerait pas dans vos intentions de faire l’acquisition de cette parcelle qui fait 11 H 29 A 34 CA. Si cela pouvait vous intéresser, je viendrai vous rendre visite sous peu avec le propriétaire.</p><p>Je vous recommande la discrétion absolue afin que cela ne vienne pas aux oreilles de Henriot ou de sa valetaille ; il n’y a que Mr Ch Cheneaux de la gare de Baâlons et Mr Guillardelle Gaston qui en sont au courant, à qui j’ai recommandé la discrétion la plus absolue, afin que s’il y a lieu, vous puissiez faire l’affaire en douce et à l’insu de ceux qui éventuellement pourraient la convoiter.</p><p>À vous lire, agréez, Monsieur, mes sincères salutations.</p><p>G. Hins</p></blockquote></div>'
 +'<div>'+mot('Alcide achète le bois le 19 mai 1927, pour 4 500 francs. Ce plan de ses terres a été dessiné à la main.')+image('plan-sainte-croix.jpg',796,618,'Plan dessiné à la main des terres autour de Sainte-Croix.')+'</div></div>'
 +mot('Alcide aime aussi ses pommiers. Le village compte alors cinq pressoirs à cidre, dont le sien. En 1936, la ferme vend plus de 55 tonnes de pommes et fait 2 550 litres de cidre. Voici les Hauts-Chemins sur une carte ancienne.')
 +image('carte-haut-chemin.jpg',1354,905,'Carte ancienne : le Haut Chemin, le château des Loches, Beauvois.','large claire'))
# 1931 : la journée, l'horloge avance avec la lecture
P[1931]=('lilas','G:DIX-SEPT ANS EN ARRIÈRE|B:VERDUN','<div class="texte0">'+cri('G:DIX-SEPT ANS EN ARRIÈRE|B:VERDUN','h1')+image('petit-ardennais-verdun.jpg',1612,678,'Le Petit Ardennais : Dix-sept ans en arrière. Verdun. Une page d’histoire. L’épopée du 45e territorial.','large')
 +mot('Pendant l’été 1931, Alcide retourne à Verdun, où il s’est battu. Il y passe une journée, en voiture, avec des amis. Il la raconte ensuite dans Le Petit Ardennais, les 20 et 27 septembre.','Voici son article en entier. Les noms de lieux en gros ont été ajoutés pour qu’on s’y retrouve. L’horloge suit la journée. Alcide ne donne que quelques heures, le reste est estimé.','Quand une date est soulignée, on peut cliquer dessus pour lire ce qu’il avait écrit ce jour-là dans son carnet de guerre.')+'</div>'
 +'<div class="bande jour"><div class="montre" aria-hidden="true"><svg viewBox="-50 -50 100 100"><circle r="44"/><path d="M0-36v-6M36 0h6M0 36v6M-36 0h-6"/><path id="h" d="M0 6V-20"/><path id="m" d="M0 8V-32"/></svg><p><b></b><span></span></p></div><div class="fil">'+texte('verdun-1931')+'</div></div>')
# 1932 : l'enterrement, un paragraphe à la fois
P[1932]=('gris','G:CHER MONSIEUR|B:TOUPET,','<div class="deuil"><div class="pas">'+mot('En 1921, M. Toupet était maire de Poix-Terron, le bourg voisin. Lui aussi avait fait un discours devant le monument aux morts de Baâlons. Alcide parle à son enterrement, le 10 février 1932.','« L.d.d.H. et de C. » veut dire Ligue des droits de l’Homme et du citoyen. Et quand Alcide parle des « républicains », il parle de la gauche.')+'</div>'
 +''.join('<div class="pas">'+(cri(l[2:].strip()) if l.startswith('!!') else cri('G:CHER MONSIEUR|B:TOUPET,','h1') if l.startswith('Cher Monsieur') else f'<div class="texte"><p>{riche(l)}</p></div>')+'</div>' for l in lire('toupet-1932'))+'</div>')
# 1937 : l'éphéméride
PAP=['jaune2','bleu','vert','rose','jaune','orange','lilas','rouge','vert2','gris','bleu','jaune2']
P[1937]=('jaune2','G:MOIS PAR MOIS|G:SON EMPLOI DU TEMPS',cri('G:MOIS PAR MOIS|G:SON EMPLOI DU TEMPS','h1')+mot('1937 est la dernière année complète d’Alcide à la tête de sa ferme. Il a de nouveau une place au conseil municipal. Son petit-fils Philippe a recopié son agenda.','« CM » veut dire conseil municipal et « f » veut dire francs. Une « germe » est une jeune brebis. La « goutte » est de l’eau-de-vie.')
 +'<div class="bande ephemeride">'+''.join('<section style="--p:var(--{})"><div>{}<ul>{}</ul></div></section>'.format(PAP[k],cri('B:'+l.split('|')[0].upper(),'h2'),''.join(f'<li>{e(x)}</li>' for x in l.split('|')[1].split(' / '))) for k,l in enumerate(lire('agenda-1937')))+'</div>')
# 1938 : le troupeau s'en va, bête par bête
def betes(n,mot,cols):return f'<div class="betes" style="--n:{cols};--r:{(largeur("B",mot)+.3)*cols:.2f}" aria-hidden="true">'+f'<span class="chose">{mot}</span>'*n+'</div>'
P[1938]=('rouge','B:12 VACHES|B:36 AGNEAUX',cri('G:LA VENTE MOBILIÈRE|B:D’ALCIDE','h1')+mot('Alcide va avoir 60 ans et prend sa retraite. En février 1938, il loue sa ferme à un autre fermier. La vente a lieu le 6 mars.')+'<div class="depart">'
 +philippe('Alcide vend ses 12 vaches pour 25 000 francs',signe=False)+betes(12,'VACHE',3)+philippe('et 36 agneaux à 230 francs la pièce,',signe=False)+betes(36,'AGNEAU',6)+philippe('10 germes pour 4000 francs',signe=False)+betes(10,'GERME',5)+philippe('et 2 béliers pour 600 francs.')+betes(2,'BÉLIER',2)+'</div>'
 +mot('Un petit train passait devant chez lui. Le 24 juin, on enlève les rails.')+'<div class="rails" aria-hidden="true">'+'<i class="chose"></i>'*14+'</div>'
 +mot('Fin septembre, ce sont les accords de Munich. Daladier, pour la France, et Chamberlain, pour le Royaume-Uni, cèdent à Hitler en espérant éviter la guerre. Alcide écrit dans son journal :')
 +cri('G:« LES 4 GRANDS|B:HOMMES ? »')+'<div class="texte"><p>(Hitler Mussolini Daladier et Chamberlain) se mettent d’accord pour livrer au Reich une grande partie de la Tchécoslovaquie (ainsi d’ailleurs qu’à la Pologne et la Hongrie)</p></div>')
# 1939 : le papier devient blanc
P[1939]=('vert2','B:DÉFENSE|G:DE PÉNÉTRER ET D’ENLEVER DU BOIS|B:D. A.',
 '<div class="blanchit">'+mot('Voici les notes d’Alcide en 1939, dans l’ordre. « St Croix » est le bois qu’il a acheté en 1927. « CM » veut dire conseil municipal.')+texte('carnet-1939')+mot('La France entre en guerre le 3 septembre 1939. Le fils d’Alcide s’appelle Jean, son gendre s’appelle André. Deux mois plus tard, son cousin Sosthène lui écrit.')+'<p class="date">Inaumont, le 15-11-39</p><div class="texte"><p>Chères cousines et cher Alcide,</p><p>Nous voici une fois de plus engagés dans une catastrophe à laquelle nous ne croyions plus car il avait été dit par chacun des vieux briscards de 14-18 ; c’est la der des ders, à présent vivons notre vie joyeuse, tranquille, l’avenir est souriant et tout à coup, bernique, voilà des affiches blanches de collées sur les murs de nos villes et villages […]</p><p>Vois-tu, mon vieux Alcide, tu as fait la guerre 14-18, moi aussi, comme les copains, tu t’impatientais qu’elle ne finissait pas, tu en avais assez bien entendu ; ton fils, ton gendre y sont retournés, mon fils aîné est prêt d’y aller, d’autres suivent, est-ce cela que nous avons voulu […]</p><p>Je te crois assez intelligent pour comprendre et j’attends ta réponse. […]</p><p>Votre cousin, Landragin Sosthène</p></div>'+mot('On ne sait pas ce qu’Alcide a répondu. Dix-huit ans plus tôt, devant le monument aux morts de Baâlons, il avait dit :')
 +cri('G:« ILS SONT MORTS POUR QUE|B:DANS VINGT ANS|G:PAREILLE BOUCHERIE|B:NE SE RENOUVELLE|B:PLUS »')+'<p class="date">Déglisière Alcide, 1921</p>'+mot('Jean est fait prisonnier en juin 1940. Il passe presque cinq ans en captivité en Allemagne et rentre en mai 1945. Alcide a pu le revoir. Il meurt le 20 février 1947, à 68 ans.')+'</div>')
ANS=list(P)
RES={1919:'Il rentre et trouve sa ferme vidée',1921:'Son discours devant le monument aux morts',1925:'Il perd les élections et répond dans le journal',1927:'Les moutons, les bois et les pommiers',1931:'Il retourne sur le champ de bataille',1932:'Son discours à l’enterrement d’un ami politique',1937:'Une année dans son agenda',1938:'Il loue la ferme et vend ses bêtes',1939:'La guerre recommence'}
def nav(ici=None):return '<nav class="ans" aria-label="Années">'+''.join(f'<a href="{a}.html" style="--p:var(--{P[a][0]})"'+(' aria-current="page"' if a==ici else '')+f'>{a}</a>' for a in ANS)+'</nav>'
SITE='https://takcastel.github.io/a-bas-la-guerre/'
import hashlib
def v(f):return f+'?v='+hashlib.md5(open(f,'rb').read()).hexdigest()[:8]   # change quand le fichier change : le navigateur ne garde pas l'ancien
def page(f,titre,corps,theme,cls='',scripts='',lang='fr',d=None):
    an=f[:4] if f[:4].isdigit() else None;b='../' if '/' in f else '';im=f'partage-{an or lang}.jpg'
    d=d or (RES[int(an)]+'. Les textes d’Alcide Déglisière, paysan et ancien combattant des Ardennes.' if an else 'La vie d’Alcide Déglisière entre les deux guerres, avec ses discours, ses lettres et ses agendas.')
    autres=f'<link rel="alternate" hreflang="fr" href="{SITE}1921.html"><link rel="alternate" hreflang="en" href="{SITE}en/">\n' if an=='1921' or lang=='en' else ''
    os.makedirs(os.path.dirname(f) or '.',exist_ok=True)
    open(f,'w').write(f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{titre}</title>
<meta name="description" content="{d}">
<meta name="theme-color" content="{theme}">
<meta property="og:type" content="book"><meta property="og:title" content="{titre}"><meta property="og:description" content="{d}">
<meta property="og:url" content="{SITE}{f.replace('index.html','')}">
<meta property="og:image" content="{SITE}img/{im}?v=2"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{titre}">
<meta property="og:site_name" content="{'Down with war!' if lang=='en' else 'À bas la guerre !'}"><meta property="og:locale" content="{'en_GB' if lang=='en' else 'fr_FR'}">
<meta name="twitter:card" content="summary_large_image">
{autres}<link rel="icon" href="{b}img/icone.svg" type="image/svg+xml">
<link rel="preload" href="{b}fonts/bowlby-one-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{b}{v("style.css")}">
</head>
<body class="{cls}">
{corps}
{scripts}<script src="{b}{v("defile.js")}"></script>
</body>
</html>''')
C=dict(re.findall(r'--(\w+):(#\w+)',open('style.css').read()))
mur=''.join(f'<a href="{a}.html" style="--p:var(--{P[a][0]})"><span class="n">{a}</span><div>{cri(P[a][1],"div")}<p class="res">{e(RES[a])}</p></div></a>' for a in ANS)
page('index.html','À bas la guerre ! Alcide Déglisière, 1919-1939',f'''<header class="affiche une" style="--p:var(--jaune)"><div class="feuille"><div class="haut"><div>{cri('B:À BAS|B:LA GUERRE !','h1')}<p class="nom">Alcide Déglisière, 1919-1939</p>{mot('Alcide Déglisière était fermier dans les Ardennes et soldat de la guerre de 14-18. Il en est revenu vivant, et en colère contre la guerre.','Ce site raconte les vingt ans qui ont suivi, avec ses propres textes : ses discours, ses lettres au journal, ses agendas. Chaque affiche ouvre une année.')}</div>
<img class="portrait" src="img/portrait-alcide.jpg" width="576" height="800" alt="Alcide Déglisière" fetchpriority="high"></div></div></header>
<main class="placard">{mur}</main>
<footer class="bas"><a href="{CARNET}">Carnet de poilu, 1914-1919</a><p>Textes réunis et transcrits par Philippe Déglisière, son petit-fils. Les fautes de transcription ont été corrigées.</p></footer>''',C['jaune'],'accueil')
CLIP=lambda b,l:''.join(f'<script src="{b}{v(x)}"></script>' for x in ('vendor/gsap.min.js','vendor/EasePack.min.js','vendor/ScrollTrigger.min.js',l,'ambiance.js','clip1921.js'))
for k,a in enumerate(ANS):
    c,_,corps=P[a];s=ANS[k+1] if k+1<len(ANS) else None
    suite=f'<a class="apres" href="{s}.html" style="--p:var(--{P[s][0]})"><span class="n">{s}</span>{cri(P[s][1],"div")}<p class="res">{e(RES[s])}</p></a>' if s else f'<a class="apres" href="{CARNET}" style="--p:var(--jaune)"><span class="n">1914-1919</span>{cri("B:CARNET|B:DE POILU","div")}</a>'
    page(f'{a}.html',f'{a}. Alcide Déglisière, À bas la guerre !',f'''<header class="barre"><a href="index.html">Alcide Déglisière</a>{'<a class="langue" href="en/" hreflang="en" lang="en">Read in English</a>' if a==1921 else ''}{nav(a)}</header>
<main class="affiche a{a}" style="--p:var(--{c})"><div class="feuille">{corps}</div></main>
{suite}''',C[c],f'an{a}',CLIP('','lettres.js') if a==1921 else '')
# Le discours de 1921 en anglais : même page, mêmes scènes, autres mots (source/discours-1921-en.txt et SCENES_EN dans discours.py)
page('en/index.html','Down with war! A speech by Alcide Déglisière, 1921',f'''<header class="barre"><a href="../index.html">Alcide Déglisière</a><a class="langue" href="../1921.html" hreflang="fr" lang="fr">Lire en français</a></header>
<main class="affiche a1921" style="--p:var(--rose)"><div class="feuille">{cri('G:UNVEILING OF THE MEMORIAL|B:IN THE CEMETERY|B:OF BAÂLONS','h1')}{mot('Alcide Déglisière was a farmer in the Ardennes, in north-eastern France, and a soldier for the whole of the First World War. On Sunday 14 August 1921, his village of 300 people unveils its war memorial, in front of a crowd of about 600. Four men give a speech. Alcide speaks as a veteran.','“Poilus”, which means “hairy ones”, is what the French called their soldiers. “Shirkers” were the men who had found a way to avoid the front. Here is the whole speech.')}<p class="date">Baâlons, 12 August 1921</p></div>{discours.page(globals(),discours.EN)}</main>
<a class="apres" href="{CARNET}en/" style="--p:var(--jaune)"><span class="n">1914-1919</span>{cri("B:HIS WAR|B:DIARY","div")}<p class="res">Alcide’s war, day by day, in English</p></a>
<footer class="bas"><a href="../index.html" hreflang="fr">The rest of this site, in French</a><p>Speech collected and transcribed by Philippe Déglisière, Alcide’s grandson. Translated from the French.</p></footer>''',C['rose'],'an1921 an-en',CLIP('../','lettres-en.js'),'en','In August 1921, a French farmer back from the trenches speaks at the unveiling of his village’s war memorial.')
print([ (a,len(open(f'{a}.html').read())) for a in ANS])
