# À bas la guerre !

La vie d'Alcide Déglisière entre les deux guerres, 1919-1939 : ses discours, ses lettres au journal, sa ferme.
C'est la suite du [Carnet de poilu](https://takcastel.github.io/carnet-de-poilu/).

- `source/*.txt` : les textes, à corriger ici. Une ligne qui commence par `!!` devient un titre d'affiche (`B:` lettres larges, `G:` lettres étroites, `|` nouvelle ligne).  `[[duo`, `[[deux`, `[[noir`, `[[blanc`, `[[jaune` et `[[heure` ouvrent une mise en page, `]]` la ferme.
- `python3 outils/construire.py` : reconstruit toutes les pages (demande `uharfbuzz`, `fonttools` et `brotli`).
- `style.css` : la mise en page. Chaque année a son papier de couleur. Le blanc est réservé à l'État, comme le voulait la loi de 1881.
- `python3 outils/partage.py` : image de partage.

Textes et documents réunis par Philippe Déglisière. Polices : Bowlby One, League Gothic, Besley, Old Standard TT (licence SIL OFL).

`source/discours-1921.txt` : une scène par bloc `# couleur / animation / grandes lettres / explication`. Les lignes qui commencent par `~` se lisent normalement, sans animation.
