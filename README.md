# À bas la guerre !

La vie d'Alcide Déglisière entre les deux guerres, 1919-1939 : ses discours, ses lettres au journal, sa ferme.
C'est la suite du [Carnet de poilu](https://takcastel.github.io/carnet-de-poilu/).

- `source/*.txt` : les textes, à corriger ici. Une ligne qui commence par `!!` devient un titre d'affiche (`B:` lettres larges, `G:` lettres étroites, `|` nouvelle ligne).  `[[duo`, `[[deux`, `[[noir`, `[[blanc`, `[[jaune` et `[[heure` ouvrent une mise en page, `]]` la ferme.
- `python3 outils/construire.py` : reconstruit toutes les pages (demande `uharfbuzz`, `fonttools` et `brotli`).
- `style.css` : la mise en page. Chaque année a son papier de couleur. Le blanc est réservé à l'État, comme le voulait la loi de 1881.
- `python3 outils/partage.py` : image de partage.

Le discours de 1921 existe aussi en anglais (`en/`). Le texte est dans `source/discours-1921-en.txt`, et les mots dessinés dans les scènes sont dans `SCENES_EN` (`outils/discours.py`). Les deux doivent rester identiques.

Le site en ligne vient de la branche `gh-pages`, copie exacte de `main`. Pour mettre à jour : `git push origin main main:gh-pages`.

Textes et documents réunis par Philippe Déglisière. Polices : Bowlby One, League Gothic, Besley, Old Standard TT (licence SIL OFL).

`source/discours-1921.txt` : le discours, découpé en blocs. Chaque phrase n'y est qu'une fois.

- `# lire couleur` : un passage qui se lit normalement, sur le papier de cette couleur.
- `# clip nom distance` : une scène animée. Le nom renvoie à une animation de `clip1921.js`. La distance est ce qu'il faut défiler pour passer d'une phrase à la suivante, en % de l'écran : 60 veut dire un peu plus d'un demi-écran.
- `# reste couleur`, `# noms couleur distance`, `# encre` : la phrase qui reste à l'écran, la liste des noms, la phrase qui se remplit d'encre.
- Une ligne qui commence par `=` est une explication ajoutée, `@` place une photo.

`ambiance.js` calcule les ciels, la fumée, le gaz et les nuages avec la carte graphique (WebGL). Si l'appareil n'en a pas, un dégradé les remplace. S'il a du mal à suivre, la finesse du dessin baisse toute seule.

Les animations de cette page utilisent GSAP et ScrollTrigger (copies dans `vendor/`, licence gratuite de GSAP). `outils/discours.py` fabrique `lettres.js`, le dessin des lettres utilisé par les animations. Sans JavaScript, ou si le visiteur a demandé moins d'animations, le discours s'affiche en entier, sans bouger.
