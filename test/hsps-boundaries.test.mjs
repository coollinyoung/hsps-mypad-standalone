import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { bindSchoolDrive } from '../tools/configure-school-drive.mjs';
import { loadDriveClient,validateSchoolClient } from '../src/server/drive-client.mjs';
const base=JSON.parse(fs.readFileSync('resources/school-google-project.json'));
const fixture={project_id:'hsps-sample',client_id:'101-example.apps.googleusercontent.com',client_secret:'fake-example'};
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
  for (const project of ['pcps-mypad','magnetic-alloy-517217-k7','unrelated']) {
    assert.throws(()=>validateSchoolClient({installed:{...fixture,project_id:project}},
      {...base,projectId:project,clientId:fixture.client_id}),/海山國小/);
  }
});
test('first-time binding rejects wrong maintainer, web clients, mismatches and tokens without leaving credentials',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hsps-bind-'));
  const policy=path.join(dir,'school-google-project.json');
  const input=path.join(dir,'fixture.json');
  const dummy='test@example.invalid';
  const original=JSON.stringify({...base,maintainerSha256:crypto.createHash('sha256').update(dummy).digest('hex'),clientId:null,projectId:null});
  fs.writeFileSync(policy,original);
  t.after(()=>{fs.unlinkSync(input);fs.unlinkSync(policy);fs.rmdirSync(dir)});
  for(const [body,user,project] of [[{installed:fixture},'wrong@example.invalid'],[{web:fixture},dummy],[{installed:fixture},dummy,'hsps-different'],[{installed:{...fixture,refresh_token:'do-not-store'}},dummy]]) {
    fs.writeFileSync(input,JSON.stringify(body));
    assert.throws(()=>bindSchoolDrive(dir,input,project||'hsps-sample',user));
    assert.equal(fs.readFileSync(policy,'utf8'),original);
    assert.deepEqual(loadDriveClient(dir),{clientId:''});
    assert.equal(fs.readdirSync(dir).length,2);
  }
});
