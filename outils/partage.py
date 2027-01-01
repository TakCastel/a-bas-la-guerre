"""Images affichées quand on partage un lien : une affiche par page, avec son titre et sa couleur. Usage : python3 outils/partage.py (demande playwright)"""
import os,re,sys
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s=open(R+'/index.html').read()
L=[('fr','var(--jaune)',re.search(r'<h1.*?</h1>',s,re.S)[0],'Alcide Déglisière, 1919-1939')]
for a,c,t,r in re.findall(r'<a href="(\d{4})\.html" style="--p:([^"]+)"><span class="n">\d+</span><div>(<div class="cri.*?</div>)<p class="res">(.*?)</p>',s,re.S):L.append((a,c,t,f'{a}. {r}'))
sys.path.insert(0,R+'/outils');import construire   # reconstruit les pages et donne cri()
L.append(('en','var(--rose)',construire.cri('B:DOWN|B:WITH WAR!','h1'),'1921. A French soldier speaks at his village’s war memorial'))
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':1200,'height':630})
    for a,c,t,r in L:
        open(R+'/_p.html','w').write(f'''<!doctype html><meta charset=utf-8><base href="file://{R}/"><link rel=stylesheet href=style.css><style>body{{width:1200px;height:630px;background:{c};overflow:hidden;position:relative;margin:0}}
.affiche-og{{position:absolute;left:50%;width:1080px;container-type:inline-size}}.affiche-og .cri{{margin:0;text-align:left}}p{{position:absolute;left:0;right:0;bottom:34px;font:400 66px/1 var(--gothique);margin:0;text-align:center;color:#000}}</style><div class=affiche-og>{t}</div><p>{r}</p>''')
        g.goto(f'file://{R}/_p.html');g.wait_for_timeout(500)
        # le titre prend toute la place au-dessus de la ligne du bas
        g.evaluate("""()=>{const e=document.querySelector('.affiche-og'),b=()=>{let h=1e9,l=-1e9;for(const s of e.querySelectorAll('.cri span')){const r=document.createRange();r.selectNodeContents(s);const q=s.getBoundingClientRect(),acc=s.classList.contains('acc')?q.height*.2:0;h=Math.min(h,q.top-acc);l=Math.max(l,q.bottom)}return[h,l]};
          let w=1080;e.style.width=w+'px';while(w>300){const[h,l]=b();if(l-h<=440)break;w-=10;e.style.width=w+'px'}
          e.style.marginLeft=-w/2+'px';e.style.top='0px';const[h,l]=b();e.style.top=(36+(458-(l-h))/2-h)+'px'}""")
        g.wait_for_timeout(100);g.screenshot(path=f'{R}/img/partage-{a}.jpg',type='jpeg',quality=88)
os.remove(R+'/_p.html')
