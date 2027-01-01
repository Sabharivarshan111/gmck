"""Screenshot-only fixture: exact signed APK, offline disposable emulator; no auth credentials."""
import json, os, sys, sqlite3, subprocess, time
from pathlib import Path
sys.path.insert(0, str(Path('mobile/scripts').resolve()))
os.environ['ORBIT_PACKAGE']='com.aistudio.mbbsqbank.aycxvd'
os.environ['ORBIT_SCREENSHOT_OUT']='artifacts/android-home'
import native_screenshot_driver as d
p=d.PACKAGE
def adb(*args, check=True, capture=False):
    return d.adb(*args,check=check,capture=capture)
def shell(*args):
    return adb('shell',*args,capture=True).stdout.strip()
adb('root'); adb('wait-for-device')
adb('shell','wm','size','1080x2340'); adb('shell','wm','density','440')
adb('shell','cmd','uimode','night','yes',check=False)
adb('shell','svc','wifi','disable',check=False)
adb('shell','svc','data','disable',check=False)
adb('shell','cmd','connectivity','airplane-mode','enable',check=False)
apk=next(Path('downloaded-apk').rglob('*.apk'))
adb('install','-r',str(apk))
adb('shell','am','start','-n',f'{p}/.MainActivity')
time.sleep(15)
adb('shell','am','force-stop',p)
dbdir=f'/data/user/0/{p}/databases'
print('Database directory:',shell('ls','-l',dbdir))
storage=f'{dbdir}/AsyncStorage'
uid=shell('stat','-c','%u',storage)
assert uid.isdecimal(), f'Invalid fixture owner: {uid}'
tmp=Path('/tmp/orbit-home-db')
tmp.mkdir(exist_ok=True)
for suffix in ('','-wal','-shm'):
    adb('pull',storage+suffix,str(tmp/('AsyncStorage'+suffix)),check=(suffix==''))
db=sqlite3.connect(tmp/'AsyncStorage')
print('Local fixture database tables:', db.execute('select name from sqlite_master where type=?',('table',)).fetchall())
for key,value in [('orbit-profile-v1',json.dumps({'display_name':'Orbit Student','year':'third','university':'tnmgr','preparationGoal':'university-pyqs'})),('orbit:tour-v1',json.dumps({'seen':1})),('orbit:theme-preference','dark')]:
    db.execute('insert or replace into Storage ("key","value") values (?,?)',(key,value))
db.commit(); db.execute('pragma wal_checkpoint(truncate)'); db.close()
adb('push',str(tmp/'AsyncStorage'),'/data/local/tmp/orbit-home-storage')
adb('shell',f'cp /data/local/tmp/orbit-home-storage {storage} && rm -f {storage}-wal {storage}-shm && chown {uid}:{uid} {storage} && chmod 660 {storage} && restorecon {storage}')
adb('shell','am','start','-n',f'{p}/.MainActivity')
time.sleep(15)
d.shot('orbit-android-home-top')
d.wait_visible('Home',tries=8)
if d.visible('Skip the walkthrough'): d.tap('Skip the walkthrough')
if d.visible('Close the walkthrough'): d.tap('Close the walkthrough')
d.shot('orbit-android-home-top')
d.scroll_to_tappable('ORBIT Games',tries=12)
assert d.visible('Study Room') and d.visible('ORBIT Games'), 'Both Android study and games shortcuts must be visible'
d.shot('orbit-android-home-shortcuts')
print('PASS: real Android APK, visible ORBIT Games and Study Room cards')
