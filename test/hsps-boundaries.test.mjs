import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { bindSchoolDrive } from '../tools/configure-school-drive.mjs';
import { loadDriveClient,validateSchoolClient } from '../src/server/drive-client.mjs';
const base=JSON.parse(fs.readFileSync('resources/school-google-project.json'));
const fixture={project_id:'hsps-mypad',client_id:'101-example.apps.googleusercontent.com',client_secret:'fake-example'};
test('HSPS uses an independent installer, app name, update path, network port and session',()=>{
  const pkg=JSON.parse(fs.readFileSync('package.json'));
  assert.equal(pkg.build.appId,'tw.hsps.mypad.standalone');
  assert.equal(pkg.build.productName,'HSPS MyPad');
  assert.equal(pkg.build.nsis.shortcutName,'海山國小 MyPad');
  assert.equal(pkg.name,base.edition);
  assert.equal(pkg.repository.url,'https://github.com/coollinyoung/hsps-mypad-standalone.git');
  for(const name of ['src/desktop/panel.js','src/desktop/main.cjs','src/server/server.mjs']){
    const file=fs.readFileSync(name,'utf8');
    assert.match(file,/43130/);
    assert.doesNotMatch(file,/43110|43120/);
  }
  assert.match(fs.readFileSync('src/server/server.mjs','utf8'),/hsps_mypad_session=/);
  assert.equal(crypto.createPublicKey(fs.readFileSync('src/desktop/update-public.pem')).asymmetricKeyType,'ed25519');
});
test('a matched but non-school project must still be rejected',()=>{
  for (const project of ['pcps-mypad','magnetic-alloy-517217-k7','unrelated','hsps-mypad-other']) {
    assert.throws(()=>validateSchoolClient({installed:{...fixture,project_id:project}},
      {...base,projectId:project,clientId:fixture.client_id}),/海山國小/);
  }
});
test('first-time binding rejects wrong maintainer, web clients, mismatches and tokens without leaving credentials',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hsps-bind-'));
  const policy=path.join(dir,'school-google-project.json');
  const input=path.join(dir,'fixture.json');
  const dummy='test@example.invalid';
  const original=JSON.stringify({...base,maintainerSha256:crypto.createHash('sha256').update(dummy).digest('hex'),clientId:null});
  fs.writeFileSync(policy,original);
  t.after(()=>{fs.unlinkSync(input);fs.unlinkSync(policy);fs.rmdirSync(dir)});
  for(const [body,user,project] of [[{installed:fixture},'wrong@example.invalid'],[{web:fixture},dummy],[{installed:fixture},dummy,'hsps-different'],[{installed:{...fixture,refresh_token:'do-not-store'}},dummy]]) {
    fs.writeFileSync(input,JSON.stringify(body));
    assert.throws(()=>bindSchoolDrive(dir,input,project||'hsps-mypad',user));
    assert.equal(fs.readFileSync(policy,'utf8'),original);
    assert.deepEqual(loadDriveClient(dir),{clientId:''});
    assert.equal(fs.readdirSync(dir).length,2);
  }
});
test('binding to the confirmed ID rejects a lookalike project and a replaced maintainer policy',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hsps-end-to-end-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const user='fixture@example.invalid', input=path.join(dir,'example.json');
  const policyFile=path.join(dir,'school-google-project.json');
  const clientFile=path.join(dir,'drive-desktop.json');
  assert.equal(base.projectId,'hsps-mypad');
  const digest=crypto.createHash('sha256').update(user).digest('hex');
  const config={...base,clientId:null,maintainerSha256:digest};
  fs.writeFileSync(policyFile,JSON.stringify(config));
  fs.writeFileSync(input,JSON.stringify({installed:{...fixture,project_id:'hsps-mypad-other'}}));
  assert.throws(()=>bindSchoolDrive(dir,input,base.projectId,user),/電腦版/);
  assert.ok(!fs.existsSync(clientFile));
  fs.writeFileSync(input,JSON.stringify({installed:fixture}));
  assert.throws(()=>bindSchoolDrive(dir,input,base.projectId,user),/海山國小/);
  assert.ok(!fs.existsSync(clientFile));
  assert.deepEqual(fs.readdirSync(dir).sort(),['example.json','school-google-project.json']);
});
test('the confirmed project accepts its desktop config and rejects an absent secret or a substituted client',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hsps-runtime-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  fs.writeFileSync(path.join(dir,'school-google-project.json'),JSON.stringify({...base,clientId:fixture.client_id}));
  const writeClient=installed=>fs.writeFileSync(path.join(dir,'drive-desktop.json'),JSON.stringify({installed}));
  writeClient(fixture);
  assert.deepEqual(loadDriveClient(dir),{clientId:fixture.client_id,clientSecret:fixture.client_secret});
  writeClient({...fixture,client_secret:' '});
  assert.throws(()=>loadDriveClient(dir),/缺少用戶端/);
  writeClient({...fixture,client_id:'other.apps.googleusercontent.com'});
  assert.throws(()=>loadDriveClient(dir),/海山國小/);
});
