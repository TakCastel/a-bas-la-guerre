"""Image affichée quand on partage le lien. Usage : python3 outils/partage.py (demande playwright)"""
import os,re
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
t=re.search(r'<h1.*?</h1>',open(R+'/index.html').read(),re.S)[0]
h=f'''<base href="file://{R}/"><link rel=stylesheet href=style.css><style>body{{width:1200px;height:630px;background:#ffc91f;overflow:hidden;position:relative}}
.g{{position:absolute;left:44px;top:14px;width:650px;container-type:inline-size}}.g .cri{{margin:0;text-align:left}}.g p{{font:400 72px/1 var(--gothique);margin-top:26px}}
img{{position:absolute;right:0;top:0;width:464px;height:644px;filter:contrast(1.25)}}</style><div class=g>{t}<p>Alcide Déglisière, 1919-1939</p></div><img src=img/portrait-alcide.jpg>'''
open(R+'/_p.html','w').write(h)
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':1200,'height':630});g.goto(f'file://{R}/_p.html');g.wait_for_timeout(600);g.screenshot(path=R+'/img/partage-fr.jpg',type='jpeg',quality=88)
os.remove(R+'/_p.html')
