import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import https from 'node:https';
import { execFileSync } from 'node:child_process';
import { extractFile, listPackage } from '@electron/asar';
import assert from 'node:assert/strict';
import { _electron as electron } from 'playwright';
import { loadDriveClient } from '../src/server/drive-client.mjs';
const release = process.argv.includes('--release');
const version = release ? JSON.parse(fs.readFileSync('package.json','utf8')).version : '0.9.0';
const output = path.resolve(release ? 'release' : process.argv[2] || 'artifacts/preview');
const installer = path.join(output,'MyPad-HSPS-'+(release?'Setup':'Preview')+'-'+version+'-x64.exe');
fs.mkdirSync('artifacts',{recursive:true});
const dest = fs.mkdtempSync(path.resolve('artifacts','check-installer-'));
const appDir = path.join(dest,'app');
const run7zip = (input,dir) => execFileSync(path.resolve('node_modules/electron-winstaller/vendor/7z.exe'),['x',input,'-o'+dir,'-y'],{stdio:'pipe'});
run7zip(installer,dest);
run7zip(path.join(dest,'$PLUGINSDIR/app-64.7z'),appDir);
const file = path.join(appDir,'resources/app.asar');
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
assert.equal(sha(file),sha(path.join(output,'win-unpacked/resources/app.asar')));
const metadata = JSON.parse(extractFile(file,'package.json'));
assert.equal(metadata.name,'hsps-mypad-standalone');
assert.equal(metadata.version,version);
assert.equal(metadata.productName,'HSPS MyPad');
assert.equal(metadata.releaseLabel,release ? version : version+' 試用版');
const banned = /private\.pem|\.sqlite|client_secret|\.pfx$/i;
const resources=path.join(appDir,'resources');
const oauthFiles = ['drive-desktop.json','school-google-project.json'];
const allowed = release ? oauthFiles.map(n=>path.join('resources',n)) : [];
for(const item of [...listPackage(file), ...fs.readdirSync(appDir,{recursive:true})]){
  assert.ok(!banned.test(item));
  if(oauthFiles.includes(path.basename(item).toLowerCase()))assert.ok(allowed.includes(item));
}
if(release){
  for(const f of oauthFiles)assert.equal(sha(path.join(resources,f)),sha(path.join('resources',f)));
  const client=loadDriveClient(resources);
  assert.ok(client.clientId && client.clientSecret);
}
for (const f of ['src/desktop/update-public.pem','src/desktop/panel.html','src/desktop/panel.js','src/desktop/panel-drive.js','src/server/server.mjs','dist/index.html']) {
  assert.ok(extractFile(file,path.normalize(f)).equals(fs.readFileSync(f)),f);
}
const home=path.join(dest,'test-user');
const executablePath=path.join(appDir,'HSPS MyPad.exe');
const env={...process.env};
delete env.ELECTRON_RUN_AS_NODE;
const app=await electron.launch({executablePath,args:['--user-data-dir='+home,'--test-random-port','--manage'],env});
try {
  const page=await app.firstWindow();
  page.setDefaultTimeout(15000);
  await page.locator('#openBoard').waitFor();
  const state=await page.evaluate(()=>window.desktop.state());
  assert.equal(state.dataDirectory,path.join(home,'data'));
  assert.match(await page.title(),/海山國小/);
  assert.ok((await page.locator('#version').innerText()).includes(metadata.releaseLabel));
  await page.locator('[data-panel="storage"]').click();
  await page.locator('#driveAccount').filter({hasText:release?'新北教師登入':'尚未啟用'}).waitFor();
  if(release)assert.ok(await page.locator('#driveSetup').isVisible());
  else assert.ok(await page.locator('#driveAuthorize').isDisabled());
  assert.ok(await page.locator('#backup').isEnabled());
  await page.screenshot({path:release?'artifacts/release-storage.png':'artifacts/preview-storage.png'});
  const ca=JSON.parse(fs.readFileSync(path.join(home,'tls','authority.json'))).cert;
  const query=(route,body)=>new Promise((resolve,reject)=>{
    const req=https.request(state.localUrl+route,{ca,method:body?'POST':'GET',headers:{'Content-Type':'application/json','X-MyPad-Request':'1'}},res=>{
      let data='';
      res.setEncoding('utf8');
      res.on('data',s=>data+=s);
      res.on('end',()=>{try{resolve(JSON.parse(data))}catch(error){reject(error)}});
    });
    req.on('error',reject);
    req.end(body && JSON.stringify(body));
  });
  const status=await query('health');
  assert.equal(status.ok,true);
  assert.deepEqual((await query('api/rpc',{name:'getPublicInfo'})).value.loginProviders,{ntpc:true});
  assert.deepEqual(await app.evaluate(({app,BrowserWindow})=>{
    const prefs=BrowserWindow.getAllWindows()[0].webContents.getLastWebPreferences();
    return [app.isPackaged,prefs.sandbox,prefs.contextIsolation,prefs.nodeIntegration];
  }),[true,true,true,false]);
  console.log('PASS: unpacked NSIS, HSPS title/version, isolated SQLite, health, local backup available, Drive '+(release?'configured (no live login)':'off')+'. SHA256 '+sha(installer));
}finally{
  await app.evaluate(({app})=>{app.isQuitting=true});
  await app.close();
}
