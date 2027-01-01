"""Split a reviewed standalone Arcade export into Play Asset Delivery modules."""
from pathlib import Path
import shutil, sys
source = Path(sys.argv[1])
android = Path(__file__).resolve().parents[1] / 'android'
def pack(key):
    name = 'orbit'+key
    d = android/name/'src/main/assets/orbit'/name
    d.mkdir(parents=True,exist_ok=True)
    (d/'ready.txt').write_text(name)
    return d
s=(source/'index.html').read_text()
s=s.replace('!location.hostname.endsWith(".invalid")','location.hostname==="arcade.orbit.invalid"')
def take(start,end):
    global s
    a=s.index(start)
    b=s.index(end,a)
    result=s[a:b]
    s=s[:a]+s[b:]
    return result
renderer=take('    /*! The MIT License','    const root = document')
farm=take('    function village(', '    const lessonHints =')
s=s.replace('    const lessonHints =','    let gardenCleanup;\n    const lessonHints =')
(pack('clover')/'game.js').write_text(renderer+farm.replace('    let gardenCleanup;',''))
for name,a,b in [('pulse','function race(','function portrait('),('night','function portrait(','function net('),('net','function net(','const types = ['),('blood','const types = [','function links('),('links','function links(','home();'),('wars','function wars(','function hud(')]:
    (pack(name)/'game.js').write_text(take('    '+a,'    '+b))
flight=take('    function dive(','    function hud(')
for name in ['dive','guard']:
    (pack(name)/'game.js').write_text(flight.replace('(game === 6 ? "dive" : "guard")','"'+name+'"'))
shutil.copytree(source/'3d',pack('engine')/'3d',dirs_exist_ok=True)
s=s.replace('[race, night, net, blood, links, wars, dive, dive, farm][i]();','window[["race","night","net","blood","links","wars","dive","dive","farm"][i]]();')
take('    function home()','    function openGame(')
take('    function lessonHub()', '    function lesson(')
take('    home();','  </script>')
s=s.replace('  <script>','  <script src="selected.js"></script>\n  <script>',1)
s=s.replace('  </script>', '''    function home(){location.href="/library"}
    function lessonHub(){location.href="/library?lesson=1"}
    const params=new URLSearchParams(location.search)
    const selection=Number(params.get("id"))
    if(params.get("lesson")==="1") lesson(selection)
    else configure(selection)
  </script>''',1)
assert 'const chapterCases =' in s and 'function race(' not in s
(pack('core')/'game.html').write_text(s)
