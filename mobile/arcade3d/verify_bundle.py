"""Run after the existing signing workflow. Requires the JDK command-line tools."""
import hashlib
import re
import subprocess
import sys
import zipfile
from pathlib import Path

FINGERPRINT = 'AF6E598E0162D40398C7053268E01261E0E5135E8BA5B3EA23EBBF51B6D8DEFE'
PACKAGE = 'com.aistudio.mbbsqbank.aycxvd'
PACKS = ['core','pulse','night','net','blood','links','wars','dive','guard','clover','engine']

def require(condition, issue):
    if not condition:
        raise SystemExit(issue)

def attribute(manifest, key):
    # aapt2 XmlAttribute.name (2) immediately followed by its raw value (3).
    name = key.encode()
    marker = bytes([18,len(name)]) + name + bytes([26])
    _, found, tail = manifest.partition(marker)
    require(found and tail and tail[0]<128, 'Missing manifest attribute '+key)
    return tail[1:1+tail[0]].decode()

def inspect(path, prior=False):
    version = 38 if prior else 39
    cert = subprocess.check_output(['keytool','-J-Duser.language=en','-printcert','-jarfile',str(path)],text=True)
    digest = re.search(r'SHA256:\s*([A-Fa-f0-9:]+)',cert)
    require(digest and digest[1].replace(':','').upper()==FINGERPRINT, 'Wrong upload certificate')
    with zipfile.ZipFile(path) as z:
        manifest = z.read('base/manifest/AndroidManifest.xml')
        require(attribute(manifest,'package')==PACKAGE, 'Wrong Android package')
        require(attribute(manifest,'versionCode')==str(version),'Wrong versionCode')
        require(attribute(manifest,'versionName')=='0.0.0.'+str(version),'Wrong versionName')
        print('Verified identity',PACKAGE,version,FINGERPRINT)
        if prior: return
        require('base/assets/library.html' in z.namelist(), 'Launcher missing')
        require(not any(k.startswith('base/assets/orbit/') or k.endswith('.wasm') and k.startswith('base/') for k in z.namelist()),'Game assets leaked into base')
        for name in PACKS:
            module='orbit'+name
            xml=z.read(module+'/manifest/AndroidManifest.xml')
            require(b'on-demand' in xml, module+' is not on demand')
            leaf={'core':'game.html','engine':'3d/index.wasm'}.get(name,'game.js')
            require(z.getinfo(module+'/assets/orbit/'+module+'/'+leaf).file_size>0,'Empty asset')
            print(module, sum(i.compress_size for i in z.infolist() if i.filename.startswith(module+'/assets/')))
        print('AAB SHA256', hashlib.sha256(path.read_bytes()).hexdigest())

if __name__=='__main__':
    inspect(Path(sys.argv[1]), '--previous' in sys.argv[2:])
