// Browser-only, isolated contract fixture. Never contacts the real project.
// The real server is covered separately by supabase/tests/orbit_study_pilot_rollback.sql.
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dist-native');
const out = process.env.ORBIT_EVIDENCE_DIR || '/tmp/orbit-study-evidence';
await fs.mkdir(out, { recursive: true });
const mime = { '.html':'text/html', '.js':'application/javascript', '.mjs':'application/javascript',
  '.css':'text/css', '.svg':'image/svg+xml', '.json':'application/json', '.woff2':'font/woff2', '.png':'image/png' };
const server = http.createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const rel = pathname === '/' || pathname === '/study-rooms' || pathname === '/timer' ? 'index.html' : pathname.slice(1);
    const file = path.resolve(dist, rel);
    if (!file.startsWith(dist + path.sep)) { res.writeHead(403).end(); return; }
    res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
    res.end(await fs.readFile(file));
  } catch { res.writeHead(404).end('not found'); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {}),
  headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'] });
const account = { id:'00000000-0000-4000-8000-000000000093',email:'study-fixture@example.invalid',
  is_anonymous:false,app_metadata:{provider:'google',providers:['google']},user_metadata:{},aud:'authenticated',role:'authenticated',created_at:'2026-01-01T00:00:00Z' };
const token = Buffer.from('{"alg":"HS256"}').toString('base64url') + '.' +
  Buffer.from(JSON.stringify({sub:account.id,role:'authenticated',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url') + '.fixture';
const rooms = ['pomodoro','deep','library','exam'].map(id => ({ id,count:0,capacity:8 }));
let snap = { enabled:true, acceptedConduct:false, suspended:false, message:null,trialEndsAt:null,
  accessUntil:null,premium:false,xp:0,coins:0,focusMinutes:0,streak:0,minutesToday:0,rooms:[],session:null,peers:[],videoEnabled:false,maxVideoMinutes:0 };
const calls = [];
let rateLimitNextState = false;
let joinCount = 0;
const fixturePeers = [{ token:'00000000-0000-4000-8000-000000000094',name:'Student TEST1' },
  { token:'00000000-0000-4000-8000-000000000095',name:'Student TEST2' }];
const context = await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'});
await context.addInitScript(({account,token})=>{
  localStorage.setItem('orbit-profile-v1',JSON.stringify({display_name:'Orbit Student',year:'third',university:'tnmgr'}));
  localStorage.setItem('orbit:tour-v1',JSON.stringify({seen:1}));
  localStorage.setItem('sb-pmtgeydtqypwrypshhsx-auth-token',JSON.stringify({access_token:token,refresh_token:'fixture-refresh',expires_at:Math.floor(Date.now()/1000)+3600,expires_in:3600,token_type:'bearer',user:account}));
},{account,token});
await context.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url());
  if(url.origin===origin) return route.continue();
  if(url.hostname!=='pmtgeydtqypwrypshhsx.supabase.co') return route.abort();
  const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'};
  const fulfill=(body,status=200)=>route.fulfill({status,headers,body:JSON.stringify(body)});
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
  if(url.pathname==='/auth/v1/user')return fulfill(account);
  if(url.pathname==='/rest/v1/rpc/orbit_study_action'){
    const body=req.postDataJSON(); calls.push(body);
    if (body.p_action === 'state' && rateLimitNextState) {
      rateLimitNextState = false;
      return fulfill({error:'Room refresh limit reached. Please wait a moment.',code:'state_rate_limited',retryAfterSeconds:4});
    }
    // The screen must never upload its private goal or arbitrary personal text.
    assert(Object.keys(body).every(k=>['p_action','p_room','p_session','p_target','p_reason'].includes(k)));
    if(body.p_action==='accept'){snap.acceptedConduct=true;}
    if(body.p_action==='trial'){snap.trialEndsAt=new Date(Date.now()+72*3600000).toISOString();snap.accessUntil=snap.trialEndsAt;snap.rooms=rooms;}
    if(body.p_action==='join'){
      joinCount++;
      snap.session={joinedAt:new Date().toISOString(),lastSeenAt:new Date(Date.now()-(joinCount === 2 ? 55000 : 0)).toISOString(),token:'00000000-0000-4000-8000-000000000096',room:body.p_room,endsAt:new Date(Date.now()+16000).toISOString(),duration:25};
      snap.peers=fixturePeers.slice(); snap.message='Room joined. Your focus timer is running.';
    }
    if(body.p_action==='block'||body.p_action==='report'){
      snap.peers=snap.peers.filter(p=>p.token!==body.p_target);
      snap.message=body.p_action==='report'?'Report submitted; participant hidden.':'Participant blocked.';
    }
    if(body.p_action==='checkin'){
      snap.session=null;snap.peers=[];snap.focusMinutes=25;snap.xp=25;snap.coins=25;snap.minutesToday=25;snap.streak=1;snap.message='Focus session completed. Rewards added.';
    }
    if(body.p_action==='heartbeat'){snap.session.lastSeenAt=new Date().toISOString();snap.message=null;}
    if(body.p_action==='leave'){snap.session=null;snap.peers=[];snap.nextJoinAt=new Date(Date.now()+3000).toISOString();snap.message='You left the room.';}
    return fulfill({...snap,serverNow:new Date().toISOString()});
  }
  // Unrelated app hydration is isolated too. Never send a fixture token outside.
  if(url.pathname.startsWith('/rest/v1/rpc/'))return fulfill(false);
  return fulfill([]);
});
const page=await context.newPage();
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
try {
  await page.goto(origin+'/');
  const homeStudy = page.getByRole('button',{name:'Study Room',exact:true});
  await homeStudy.waitFor({timeout:60000});
  await page.getByLabel('Join our WhatsApp community',{exact:true}).waitFor();
  const games=page.getByLabel('ORBIT Games',{exact:true});
  await games.waitFor();
  await page.screenshot({path:path.join(out,'orbit-android-home-preview-top.png')});
  await homeStudy.scrollIntoViewIfNeeded();
  const g=await games.boundingBox(),s=await homeStudy.boundingBox(),w=await page.getByLabel('Join our WhatsApp community',{exact:true}).boundingBox();
  assert(g && s && w && Math.abs(g.y-s.y)<3 && g.x<s.x && w.y+w.height<=g.y && Math.abs(g.width-s.width)<3);
  await page.screenshot({path:path.join(out,'orbit-android-home-preview-shortcuts.png')});
  assert.equal(calls.length,0);
  console.log('PASS: Android layout preview: full-width WhatsApp above equally sized Games and Study Room shortcuts.');
} finally {await browser.close();await new Promise(r=>server.close(r));}
