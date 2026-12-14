import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import https from 'node:https';
import { execFileSync } from 'node:child_process';
import { extractFile, listPackage } from '@electron/asar';
import assert from 'node:assert/strict';
import { _electron as electron } from 'playwright';
const output = path.resolve('artifacts/preview');
const installer = path.join(output,'MyPad-HSPS-Preview-0.9.0-x64.exe');
const dest = fs.mkdtempSync(path.join(output,'check-'));
const appDir = path.join(dest,'app');
const run7zip = (input,dir) => execFileSync(path.resolve('node_modules/electron-winstaller/vendor/7z.exe'),['x',input,'-o'+dir,'-y'],{stdio:'pipe'});
run7zip(installer,dest);
run7zip(path.join(dest,'$PLUGINSDIR/app-64.7z'),appDir);
const file = path.join(appDir,'resources/app.asar');
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
assert.equal(sha(file),sha(path.join(output,'win-unpacked/resources/app.asar')));
const metadata = JSON.parse(extractFile(file,'package.json'));
assert.equal(metadata.name,'hsps-mypad-standalone');
assert.equal(metadata.version,'0.9.0');
assert.equal(metadata.productName,'HSPS MyPad');
assert.match(metadata.releaseLabel,/試用版/);
const banned = /drive-desktop\.json|private\.pem|\.sqlite|client_secret|school-google-project\.json|\.pfx$/i;
assert.ok(![...listPackage(file), ...fs.readdirSync(appDir,{recursive:true})].some(s=>banned.test(s)));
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
  assert.match(await page.locator('#version').innerText(),/0\.9\.0 試用版/);
  await page.locator('[data-panel="storage"]').click();
  await page.locator('#driveAccount').filter({hasText:'尚未啟用'}).waitFor();
  assert.ok(await page.locator('#driveAuthorize').isDisabled());
  assert.ok(await page.locator('#backup').isEnabled());
  await page.screenshot({path:'artifacts/preview-storage.png'});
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
  console.log('PASS: unpacked NSIS, HSPS title/version, isolated SQLite, health, local backup available, Drive off. SHA256 '+sha(installer));
}finally{
  await app.evaluate(({app})=>{app.isQuitting=true});
  await app.close();
}
