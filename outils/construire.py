"""Assemble index.html. Usage : python3 outils/construire.py (demande uharfbuzz, fonttools, brotli)"""
import html,re,os
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from io import BytesIO
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(R)
CARNET='https://takcastel.github.io/carnet-de-poilu/'
def police(p):
    f=TTFont(p);f.flavor=None;b=BytesIO();f.save(b);return hb.Font(hb.Face(b.getvalue()))
F={'B':police('fonts/bowlby-one-latin-400-normal.woff2'),'G':police('fonts/league-gothic-latin-400-normal.woff2')}
def largeur(k,t):
    b=hb.Buffer();b.add_str(t);b.guess_segment_properties();hb.shape(F[k],b)
    return sum(p.x_advance for p in b.glyph_positions)/F[k].face.upem
def esp(t):  # espaces insécables
    t=re.sub(r' (?=[!?;:»])','\u00a0',t);return re.sub(r'(?<=«) ','\u00a0',t)
e=lambda t:html.escape(esp(t),quote=False)
def cri(spec,tag='p',cls=''):
    """Des lignes qui remplissent toute la largeur, comme les caractères en bois d'une affiche."""
    o=[]
    for l in spec.split('|'):
        k,t=l.split(':',1);t=esp(t)
        o.append(f'<span class="{k.lower()}{" acc" if re.search("[ÀÂÉÈÊÔÛÎ]",t) else ""}" style="--r:{largeur(k,t)*1.004:.3f}">{html.escape(t,quote=False)}</span>')
    return f'<{tag} class="cri {cls}">'+' '.join(o)+f'</{tag}>'
def riche(t):
    t=e(t)
    t=re.sub(r'\[(\d{4}-\d\d-\d\d)\|([^\]]+)\]',rf'<a href="{CARNET}#j\1">\2</a>',t)
    return re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',t)
NOMS='Paulin Bocquillon, Arthur Brion, Gaston Chopin, Jules Chéneaux, Lucien Jadon, Auguste Jadon, Henri Lederné, Marcel Michel, Félicien Plumat, Jules Robert, Louis Sury, Auguste Sury, Léon Sury, Alfred Valtier, Fernand Vincent, Eugène Voirin, Pol Voirin'.split(', ')
CIVILS=['Amédée Liégeart','Isidore Voirin']
def texte(nom,cls=''):
    o=[];fin=[];ouvert=False
    def ferme():
        nonlocal ouvert
        if ouvert:o.append('</div>');ouvert=False
    for l in open(f'source/{nom}.txt').read().strip().split('\n'):
        if l.startswith('!!'):ferme();o.append(cri(l[2:].strip()))
        elif l.startswith('!~'):  # rappel décoratif, déjà dans le texte
            ferme();o.append('<div class="rappel" aria-hidden="true">'+cri(l[2:].strip(),'div')+'</div>')
        elif l.startswith('>>'):ferme();o.append(f'<p class="note">{e(l[2:].strip())}</p>')
        elif l.startswith('[[heure'):
            ferme();c,h,m,t=l[8:].split('|');fin.append('</div></div>')
            o.append(f'<div class="bande heure {c}"><div class="montre"><svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="44"/><path d="M0-36v-6M36 0h6M0 36v6M-36 0h-6"/><path d="M0 6V-20" transform="rotate({int(h)*30+int(m)/2})"/><path d="M0 8V-32" transform="rotate({int(m)*6})"/></svg><h3>{t}</h3></div><div class="fil">')
        elif l.startswith('[['):
            ferme();k=l[2:];fin.append('</div></div>' if k=='duo' else '</div>')
            o.append('<div class="duo"><div class="case">' if k=='duo' else f'<div class="{k}">' if k=='deux' else f'<div class="bande {k}">')
        elif l=='||':ferme();o.append('</div><div class="case">')
        elif l==']]':ferme();o.append(fin.pop())
        elif l=='@@noms':
            T=[n.upper() for n in NOMS+CIVILS];ferme()
            o.append('<div class="bande pierre">'+cri('|'.join('G:'+', '.join(T[k:k+2])+(',' if k+2<len(T) else '') for k in range(0,len(T)-3,2))+'|G:'+', '.join(T[-3:-1])+',|B:'+T[-1]) .replace('|','')+'</div>')
        elif l=='@@suite':
            ferme();o.append('<img class="signature" src="img/signature-petit-ardennais.jpg" width="936" height="144" loading="lazy" alt="(À suivre.) Alcide Déglisière. La signature imprimée dans le journal.">')
        else:
            if not ouvert:o.append(f'<div class="texte {cls}">');ouvert=True
            o.append(f'<p>{riche(l)}</p>')
    ferme();assert not fin,(nom,fin);return '\n'.join(o)
def voix(*p):return '<div class="voix">'+''.join(f'<p>{riche(x)}</p>' for x in p)+'</div>'
def image(f,w,h,alt,leg='',cls=''):
    return f'<figure class="{cls}"><img src="img/{f}" width="{w}" height="{h}" loading="lazy" alt="{html.escape(alt)}">'+(f'<figcaption>{riche(leg)}</figcaption>' if leg else '')+'</figure>'
def presse(date,*p,titre=''):
    return f'<blockquote class="presse"><h3>Le Petit Ardennais<small>{date}</small></h3>'+(f'<h4>{e(titre)}</h4>' if titre else '')+''.join(f'<p>{riche(x)}</p>' for x in p)+'</blockquote>'
def affiche(an,couleur,titre,*corps):
    return f'<section id="a{an}" class="affiche" style="--p:var(--{couleur})"><div class="feuille">\n<p class="an">{an}</p>\n{titre}\n'+'\n'.join(corps)+'\n</div></section>'

S=[]
S.append(affiche(1919,'bleu',cri('B:L’ANNÉE|B:DE LA PAIX','h2'),
 voix('[1919-02-02|Le 2 février 1919], à six heures du soir, Alcide rentre aux Hauts-Chemins. La ferme a passé quatre ans du côté allemand. Il fait le tour, il compte, et il écrit pièce par pièce ce qui a été cassé, coupé ou emporté.'),
 cri('G:1 CHEVAL NOIR, 1 JUMENT GRISE,|B:5 VACHES|G:7 GÉNISSES, 3 BŒUFS, 4 VEAUX,|B:40 BREBIS|G:65 MOUTONS ET AGNEAUX,|B:1 CHIEN|G:DE BERGER, 100 POULES, 80 LAPINS','p','rare'),
 '<dl class="inventaire">'+''.join('<div><dt>{}</dt><dd>{}</dd></div>'.format(*map(riche,l.split('|'))) for l in open('source/degats-1919.txt').read().strip().split('\n'))+'</dl>'))

S.append(affiche(1921,'rose',cri('G:INAUGURATION DU MONUMENT|B:AU CIMETIÈRE|B:DE BAÂLONS','h2'),
 voix('Le village a 300 habitants et 19 morts à graver. Le dimanche 14 août, environ 600 personnes se serrent autour de la pierre, sous l’orage. Le maire parle, puis un pompier, puis Alcide.'),
 texte('discours-1921','discours'),
 '<div class="face">'+presse('17 août 1921','Il est à regretter qu’un passage d’un discours prononcé au cimetière ait suscité au cours même de la cérémonie la protestation unanime des assistants. Toutes les personnes présentes tinrent à manifester leur désapprobation de ces paroles qui par respect pour la mémoire de nos morts n’auraient pas dû être prononcées, ni dans ce lieu, ni en cette circonstance.')
 +presse('Quelques jours plus tard','Des murmures se sont fait entendre lorsqu’il parla de ceux qui n’avaient pas fait leur devoir pendant la guerre, des embusqués, des profiteurs de la guerre. Et d’aucuns parmi ceux que cela pouvait intéresser n’étaient pas contents et ça se comprend.','Quant à nous, anciens combattants de Baâlons, de Bouvellemont, nous disons qu’il a dit la vérité et nous l’approuvons. Il n’y avait donc pas unanimité !','Pour un groupe de Poilus : L.C.',titre='On nous écrit')+'</div>',
 voix('Le même soir, il fait passer le chapeau pour une veuve de guerre de Blagny. Il récolte 64 francs 50.')))

S.append(affiche(1925,'orange',cri('G:ÉLECTIONS MUNICIPALES|B:BATTU','h2'),
 voix('Alcide mène la liste de gauche à Baâlons, et il perd. Le 17 mai, Le Petit Ardennais imprime ses remerciements aux électeurs.'),
 texte('lettre-1925')))

S.append(affiche(1927,'vert',cri('B:SES MOUTONS|B:SES POMMIERS|B:SES BOIS','h2'),
 voix('Entre deux batailles, il y a la ferme. Il fait son cidre avec son propre pressoir, un des cinq du village, et vend ses pommes. En mai 1927, il achète 11 hectares à Sainte-Croix pour 4 500 francs. Le vendeur avait demandé que ça reste entre eux, « en douce », pour que les voisins n’en sachent rien.'),
 '<div class="face images">'+image('plan-sainte-croix.jpg',796,618,'Plan dessiné à la main des terres autour de Sainte-Croix, avec les bois, le chemin de fer et la maison.','Le plan de ses terres, dessiné à la main : les bois, les arbres fruitiers, la maison, le chemin de fer.')
 +image('carte-haut-chemin.jpg',1354,905,'Carte ancienne en couleurs : le Haut Chemin, le château des Loches, Beauvois.','Le Haut Chemin sur une vieille carte, avec le château des Loches et Beauvois.')+'</div>',
 '<div class="face">'+presse('23 juin 1927','Dimanche soir, vers 19h30, M. Déglisière-Belhommet, agriculteur, revenait des champs avec son troupeau de moutons. Entendant une auto dans la descente de Rougemont, il arrêta son troupeau, par prudence, à plusieurs mètres de la grand’route.','L’auto conduite par M. Dufeux, boucher, à Baâlons, qui roulait rapidement, happa l’un des moutons qui venait de sauter sur la route. L’animal passa sous la voiture et eut la tête broyée.','M. Dufeux paya la moitié de la valeur du mouton qui fut le lendemain débité dans le pays.',titre='Mouton écrasé par une auto')
 +image('chien-dans-les-airs.jpg',870,934,'Le Petit Ardennais, 27 octobre 1921. Baâlons-Les Hauts-Chemins. Un chien dans les airs ! Un marchand ambulant de Saint-Menges conduisait une petite voiture à deux roues attelée d’un chien, transportant de la mercerie et des vêtements. L’attelage sortait de la cour d’un cultivateur et traversait la petite ligne à voie étroite lorsque les deux roues se heurtèrent contre les rails. L’attelage fit un saut de 4 mètres et le pauvre toutou se trouvait suspendu à un mètre dans les airs. Il n’y eut pas de victime.','Aux Hauts-Chemins, il se passe aussi ça. Le Petit Ardennais, 27 octobre 1921.','coupure')+'</div>'))

S.append(affiche(1931,'lilas',cri('G:DIX-SEPT ANS APRÈS|B:RETOUR|B:À VERDUN','h2'),
 voix('Le fiancé de sa fille a une voiture, et il peut difficilement refuser ça à son futur beau-père. Ils partent à cinq heures du matin et rentrent en pleine nuit. Alcide note tout et en fait un article, publié en deux fois, les 20 et 27 septembre 1931.','Les dates soulignées ouvrent son carnet au même jour, seize ou dix-sept ans plus tôt.'),
 image('petit-ardennais-verdun.jpg',1612,678,'Titre du journal : Dix-sept ans en arrière. Verdun. Une page d’histoire. L’épopée du 45e territorial.','','large'),
 texte('verdun-1931')))

S.append(affiche(1932,'gris','<div class="deuil">'+cri('G:MONSIEUR TOUPET','h2')+
 voix('Le 10 février, on enterre M. Toupet, l’ancien compagnon des campagnes électorales. Alcide parle au nom de la Ligue des droits de l’Homme.')+texte('toupet-1932')+'</div>'))

MOIS=[('Janvier','Fermeture de la chasse. Conseil municipal à 7 h du soir. Achat de sapins, de pruniers et d’un marronnier. Plantation de 30 peupliers aux Loches.'),('Février','Un jeune taureau pour 2 000 F, vente du gros pour 3 000 F.'),('Mars','On tue le cochon. Mort de Médor. Piquets à poser.'),('Avril','180 litres de lie font 15 litres de goutte. Pailla greffe la pépinière : croquet, reine-claude, pommes hâtives.'),('Mai','240 escargots.'),('Juin','174,5 kg de laine à Poix. Début des foins. Démission du cabinet Blum.'),('Juillet','Incendie à la ferme des Loches, tout est brûlé. Le 20, fin des foins.'),('Août','Inauguration du monument américain de Montfaucon, retour à 11 h du soir. Conseil municipal : séance orageuse, hurlements de bêtes fauves.'),('Septembre','Ouverture de la chasse, 1 sanglier. Le chien Rip, acheté 40 F. Cinéma à Bouvellemont : films de guerre.'),('Octobre','Élections cantonales. Fin des betteraves.'),('Novembre','3 sangliers et 2 chevreuils. Retour de Poix à moto.'),('Décembre','Location de la ferme chez le notaire.')]
S.append(affiche(1937,'jaune2',cri('G:DOUZE MOIS DANS|B:SON AGENDA','h2'),
 voix('Il a retrouvé sa place au conseil municipal, et ça crie toujours autant. Il va avoir 60 ans et prépare sa retraite.'),
 '<dl class="mois">'+''.join(f'<div><dt>{m}</dt><dd>{e(t)}</dd></div>' for m,t in MOIS)+'</dl>',
 '<div class="bande pommes"><div class="duo"><div class="case">'+image('comptes-ferme.jpg',492,623,'Feuille quadrillée manuscrite : Ferme des Hauts Chemins, surfaces des pâtures, prés, terres, friches et bois.','Les comptes de la ferme : pâtures, prés, terres, bois, parcelle par parcelle.','')+'</div><div class="case">'+voix('L’automne d’avant, la ferme avait vendu')+'<div class="rappel">'+cri('B:55 956|G:KILOS DE POMMES','p')+'</div>'+voix('et tiré 2 550 litres de cidre. Un cheval noir, les yeux bandés, tournait pour les écraser.')+'</div></div></div>'))

def lot(spec,prix):return f'<li>{cri(spec,"div")}<span class="prix">{e(prix)}</span></li>'
S.append(affiche(1938,'rouge',cri('B:VENTE','h2'),
 voix('En février, il loue la ferme, 52 hectares. Le 6 mars, le notaire vend le matériel. Les bêtes partent aussi.'),
 '<ul class="lots">'+lot('B:12 VACHES','25 000 francs')+lot('B:36 AGNEAUX','230 francs la pièce')+lot('G:10 JEUNES BREBIS','4 000 francs')+lot('G:2 BÉLIERS','600 francs')+'</ul>',
 voix('Le 24 juin, on démonte les rails du petit train qui passait devant chez lui.','Fin septembre, Hitler, Mussolini, Daladier et Chamberlain signent les accords de Munich. Dans son journal de bord, Alcide écrit « Les 4 grands hommes ? », avec le point d’interrogation.')))

S.append(affiche(1939,'vert2',cri('B:DÉFENSE|G:DE PÉNÉTRER ET D’ENLEVER DU BOIS|G:DANS LA COUPE|B:D. A.','h2'),
 voix('C’est la pancarte qu’il plante à Sainte-Croix le 3 avril. Au conseil municipal, l’adjoint « prend sa casquette, sa canne et fiche le camp ». On reparle de la fameuse réunion de Poix, où Alcide a traité un homme de fripouille à propos d’une blessure de juillet 1916. Au conseil de juin, avec le maire et l’institutrice, il prépare l’évacuation des Ardennes en cas de guerre.')))

fin='<section id="fin" class="affiche" style="--p:#fff"><div class="feuille">'+cri('B:MOBILISATION|B:GÉNÉRALE','h2')+voix(
 'En France, depuis 1881, le papier blanc est réservé aux affiches de l’État. Toutes les autres doivent être en couleur.')+'''
<div class="texte agenda"><p>Mobilisation partielle, à Poix avec G. Potier le matin et à Baâlons le soir.</p><p>Plus d’Humanité (le journal).</p><p>Mobilisation générale. Conseil municipal à 17 h : le maire G. Potier nous fait ses adieux… il part demain. Il ne reste plus que Gency, Prévoteaux, Dufeux, et moi.</p></div>
'''+voix('Son fils Jean est mobilisé, son gendre aussi. En novembre, son cousin Sosthène, ancien poilu comme lui, lui écrit :')+'''
<div class="texte"><p>Nous voici une fois de plus engagés dans une catastrophe à laquelle nous ne croyions plus car il avait été dit par chacun des vieux briscards de 14-18 : c’est la der des ders, à présent vivons notre vie joyeuse, tranquille, l’avenir est souriant et tout à coup, bernique, voilà des affiches blanches de collées sur les murs de nos villes et villages.</p><p>[…]</p><p>Vois-tu, mon vieux Alcide, tu as fait la guerre 14-18, moi aussi, comme les copains, tu t’impatientais qu’elle ne finissait pas, tu en avais assez bien entendu ; ton fils, ton gendre y sont retournés, mon fils aîné est prêt d’y aller, d’autres suivent, est-ce cela que nous avons voulu ?</p></div>
'''+voix('On n’a pas la réponse d’Alcide. Mais il avait dit, devant le monument, dix-huit ans plus tôt :')+cri('G:« ILS SONT MORTS POUR QUE|B:DANS VINGT ANS|G:PAREILLE BOUCHERIE|B:NE SE RENOUVELLE|B:PLUS »')+voix(
 'Jean est fait prisonnier le 21 juin 1940. Il rentre en mai 1945. Alcide est encore là pour le voir revenir. Il meurt le 20 février 1947, à 68 ans.')+f'<p class="suite"><a href="{CARNET}">Lire son carnet de guerre, 1914-1919</a></p></div></section>'
S.append(fin)
ANS=[(1919,'bleu'),(1921,'rose'),(1925,'orange'),(1927,'vert'),(1931,'lilas'),(1932,'gris'),(1937,'jaune2'),(1938,'rouge'),(1939,'vert2')]
desc='Discours, lettres au journal, moutons et pommiers : la vie d’Alcide Déglisière, fermier des Ardennes et ancien poilu, entre les deux guerres.'
page=f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>À bas la guerre ! Alcide Déglisière, 1919-1939</title>
<meta name="claude:search" content="{desc} Une page à lire de haut en bas, faite comme une suite d’affiches de village en couleur.">
<meta name="description" content="{desc}">
<meta name="theme-color" content="#ffc91f">
<meta property="og:type" content="book">
<meta property="og:title" content="À bas la guerre ! Alcide Déglisière, 1919-1939">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="https://takcastel.github.io/a-bas-la-guerre/">
<meta property="og:image" content="https://takcastel.github.io/a-bas-la-guerre/img/partage-fr.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="img/icone.svg" type="image/svg+xml">
<link rel="preload" href="fonts/bowlby-one-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="affiche une" style="--p:var(--jaune)"><div class="feuille">
<div class="haut"><div>{cri('B:À BAS|B:LA GUERRE !','h1')}
<p class="nom">Alcide Déglisière, 1919-1939</p>
<div class="intro"><p>En février 1919, Alcide referme son <a href="{CARNET}">carnet de poilu</a> et rentre à sa ferme de Baâlons, dans les Ardennes. Il a 40 ans, une femme, deux enfants, et il n’a plus envie de se taire.</p><p>Voici ses vingt ans de paix, avec ses discours, ses lettres au journal, ses moutons et ses pommiers.</p></div></div>
<img class="portrait" src="img/portrait-alcide.jpg" width="576" height="800" alt="Portrait d’Alcide Déglisière, moustache et barbe blanchies." fetchpriority="high"></div>
<nav aria-label="Les années">{''.join(f'<a href="#a{a}" style="--p:var(--{c})">{a}</a>' for a,c in ANS)}</nav>
</div></header>
<main>
{chr(10).join(S)}
</main>
<footer><p>Textes d’Alcide Déglisière (1878-1947), réunis et transcrits par son petit-fils Philippe Déglisière. L’orthographe et la ponctuation ont été légèrement corrigées. Presse : Le Petit Ardennais.</p></footer>
</body>
</html>'''
open('index.html','w').write(page);print(len(page))
