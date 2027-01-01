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
  localStorage.setItem('orbit-profile-v1',JSON.stringify({display_name:'Test student',year:'first',university:'kuhs'}));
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
  assert.equal(await page.getByLabel('ORBIT Games',{exact:true}).count(), 0);
  const wa = await page.getByLabel('Join our WhatsApp community',{exact:true}).boundingBox();
  const study = await homeStudy.boundingBox();
  assert(wa && study && wa.y + wa.height <= study.y && Math.abs(wa.width - study.width) < 2);
  await homeStudy.scrollIntoViewIfNeeded();
  await page.screenshot({path:path.join(out,'study-home-entry.png')});
  assert.equal(calls.length,0, 'Home cards must not poll study-room RPCs');
  const roomTitle=page.getByText('Study together, focus better.',{exact:true});
  const homeTab=page.getByRole('tab',{name:'Home',exact:true});
  await homeStudy.click();
  await roomTitle.waitFor();
  await homeTab.click();
  await homeStudy.waitFor();
  await page.waitForURL(origin+'/');
  assert.equal(await homeStudy.count(),1,'Only one visible Home screen should remain');
  assert.equal(new URL(page.url()).pathname,'/','Selected Home tab must return to the root URL');
  await homeStudy.click();
  await roomTitle.waitFor();
  await page.getByRole('tab',{name:'Timer',exact:true}).click();
  await page.getByLabel('Virtual Study Room',{exact:true}).waitFor();
  await homeTab.click();
  await homeStudy.waitFor();
  await page.waitForURL(origin+'/');
  assert.equal(await homeStudy.count(),1,'Only one visible Home screen should remain');
  assert.equal(new URL(page.url()).pathname,'/','Switching back to Home must not restore Study Rooms');
  await page.goto(origin+'/timer');
  const timerStudy = page.getByLabel('Virtual Study Room',{exact:true});
  await timerStudy.waitFor({timeout:60000});
  await timerStudy.scrollIntoViewIfNeeded();
  await page.screenshot({path:path.join(out,'study-timer-entry.png')});
  await timerStudy.click();
  await page.getByText('Study together, focus better.',{exact:true}).waitFor();
  await page.goto(origin+'/study-rooms');
  await roomTitle.waitFor({timeout:60000});
  await homeTab.click();
  await homeStudy.waitFor();
  await page.waitForURL(origin+'/');
  assert.equal(await homeStudy.count(),1,'Only one visible Home screen should remain');
  assert.equal(new URL(page.url()).pathname,'/','Deep-linked room must return to Home on one tap');
  await page.goto(origin+'/study-rooms');
  await roomTitle.waitFor({timeout:60000});
  await page.getByText('ORBIT STUDY',{exact:true}).waitFor();
  await page.getByText(/No invitation required/).waitFor();
  assert.equal(await page.getByText(/invite-only pilot/i).count(),0,'Production must not display pilot copy');
  const accept=page.getByLabel('Accept and continue',{exact:true});
  await accept.waitFor({timeout:15000}); assert.equal(await accept.getAttribute('aria-disabled'),'true');
  await page.getByLabel('I confirm I am 18 or older and agree to the study room conduct rules',{exact:true}).click();
  await accept.click();
  await page.getByLabel('Start 3-day trial',{exact:true}).waitFor();
  await page.getByLabel('Start 3-day trial',{exact:true}).click();
  await page.getByLabel('Join room',{exact:true}).first().waitFor();
  await page.getByText(/Trial remaining:/).waitFor();
  await page.screenshot({path:path.join(out,'study-rooms-lobby.png'),fullPage:true});
  await page.getByLabel('Join room',{exact:true}).last().click();
  await page.getByText('YOU ARE IN THE ROOM',{exact:true}).waitFor();
  assert.equal(calls.filter(c=>c.p_action==='join').at(-1).p_room,'exam');
  const beforeLeaves=calls.filter(c=>c.p_action==='leave').length;
  await homeTab.click();
  await homeStudy.waitFor();
  await homeStudy.click();
  await page.getByText('YOU ARE IN THE ROOM',{exact:true}).waitFor();
  assert.equal(calls.filter(c=>c.p_action==='leave').length,beforeLeaves,'Navigation must not send an automatic leave');
  const goal=page.getByLabel('Private study goal',{exact:true});
  await goal.waitFor(); await goal.fill('Fixture only — revise anatomy');
  await page.screenshot({path:path.join(out,'study-rooms-session.png'),fullPage:true});
  await page.getByLabel('Block',{exact:true}).first().click();
  await page.getByText('Student TEST1',{exact:true}).waitFor({state:'hidden'});
  await page.getByLabel('Report',{exact:true}).first().click();
  await page.getByLabel('spam',{exact:true}).click();
  await page.getByText('Report submitted; participant hidden.',{exact:true}).waitFor();
  await page.getByLabel('Complete focus & claim rewards',{exact:true}).waitFor({timeout:30000});
  await page.getByLabel('Complete focus & claim rewards',{exact:true}).click();
  await page.getByText('Focus session completed. Rewards added.',{exact:true}).waitFor();
  await page.getByText('25/240 check-in-confirmed session minutes today. Take regular breaks; rewards are capped.',{exact:true}).waitFor();
  assert(calls.some(c=>c.p_action==='accept')&&calls.some(c=>c.p_action==='trial')&&calls.some(c=>c.p_action==='checkin'));
  assert(!JSON.stringify(calls).includes('revise anatomy'));
  assert.deepEqual(errors,[]);
  await page.screenshot({path:path.join(out,'study-rooms-reward.png'),fullPage:true});
  // A refresh cooldown must not prevent a room action or spam the RPC.
  rateLimitNextState = true;
  await page.getByLabel('Refresh',{exact:true}).click();
  await page.getByText(/Try again in \d+s/).waitFor();
  const cooling = page.getByLabel(/^Refresh in \d+s$/);
  assert.equal(await cooling.getAttribute('aria-disabled'),'true');
  assert.notEqual(await page.getByLabel('Join room',{exact:true}).first().getAttribute('aria-disabled'),'true');
  const beforeCooldown = calls.length;
  await page.waitForTimeout(500);
  assert.equal(calls.length,beforeCooldown,'Cooldown must not cause automatic retry spam');
  await page.getByLabel('Refresh',{exact:true}).waitFor({timeout:10000});
  const dueHeartbeat=page.waitForRequest(req=>req.url().includes('/rpc/orbit_study_action') && req.method()==='POST' && req.postDataJSON().p_action==='heartbeat',{timeout:15000});
  await page.getByLabel('Join room',{exact:true}).first().click();
  await page.getByText('YOU ARE IN THE ROOM',{exact:true}).waitFor();
  const heartbeatRequest=await dueHeartbeat;
  assert.equal(heartbeatRequest.postDataJSON().p_session,'00000000-0000-4000-8000-000000000096','The heartbeat must use the server session token');
  await page.getByLabel('Leave room',{exact:true}).click();
  await page.getByText('You left the room.',{exact:true}).waitFor();
  const joinCooling=page.getByLabel(/^Join in \d+s$/).first();
  assert.equal(await joinCooling.getAttribute('aria-disabled'),'true');
  await page.getByLabel('Join room',{exact:true}).first().waitFor({timeout:10000});
  // Real UI must fail closed when a paused snapshot is returned by the server.
  snap={...snap,enabled:false,acceptedConduct:false,accessUntil:null,rooms:[],session:null,peers:[],message:'Study rooms are temporarily unavailable.'};
  await page.getByLabel('Refresh',{exact:true}).click();
  await page.getByText('Study rooms are temporarily unavailable.',{exact:true}).first().waitFor();
  assert.equal(await page.getByLabel('Join room',{exact:true}).first().getAttribute('aria-disabled'),'true');
  console.log('PASS: Home and Pomodoro native-web navigation, no lobby polling from Home, direct Study Rooms route, explicit consent, trial, room join, goal stays local, block, report, completion, rewards, cooldown and pause denial; all external requests intercepted.');
} finally {await browser.close();await new Promise(r=>server.close(r));}
