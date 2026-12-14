/** 發布檔靜態校驗：版本、離線相依、同版檔案與禁止恢復的簡報內容。
 * 不啟動瀏覽器，不將此結果當作真人登入或 file:// 離線瀏覽器驗收。
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {unzipSync} from 'fflate';
import {Window} from 'happy-dom';

const version=JSON.parse(fs.readFileSync('package.json','utf8')).version;
const output=path.resolve(process.argv[2]||'release');
// 文件修訂只檢查新增的完整離線包；原始 Release 資產維持發布當時快照。
const options=process.argv.slice(3);
const candidate=options.includes('--candidate');
const revisionArg=options.find(x=>x!=='--candidate');
if(options.filter(x=>x!=='--candidate').length>1)throw Error('Unexpected validation options');
if(revisionArg&&!/^--docs-revision=[1-9]\d*$/.test(revisionArg))throw Error('Use --docs-revision=N with a positive integer');
const revision=revisionArg?.split('=')[1];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const source=fs.readFileSync('docs/installation/content.js','utf8');
const slides=vm.runInNewContext(source+'\nSLIDES;',{}, {timeout:1000});
assert.equal(slides.length,12);
for(const phrase of ["海山國小","新北教育帳號","Safari","Google Drive","43130","完整備份","AI 助教"])assert.ok(source.includes(phrase),phrase);
const win=new Window();
const reports=[];
function checkHtml(name,html,entries){
  win.document.body.innerHTML=html;
  for(const el of win.document.querySelectorAll('[src],link[href],a[href]')){
    const ref=el.getAttribute('src')||el.getAttribute('href');
    if(!ref||/^(https?:|data:|mailto:|#)/.test(ref))continue;
    const clean=decodeURIComponent(ref.split(/[?#]/)[0]);
    const dest=path.posix.normalize(path.posix.join(path.posix.dirname(name),clean));
    assert.ok(entries[dest]||entries[path.posix.join(dest,'index.html')],`${name}: missing ${ref}`);
  }
}
for(const [kind,filename,prefix,deckRoot] of [
  ['guide',`MyPad-HSPS-Guide-${version}${revision ? '.docs.'+revision : ''}.zip`,'MyPad-HSPS-Guide/','MyPad-HSPS-Guide/installation/'],
  ['blue',`MyPad-HSPS-Install-Slides-Blue-${version}.zip`,'MyPad-HSPS-Install-Blue/','MyPad-HSPS-Install-Blue/'],
  ['forest',`MyPad-HSPS-Install-Slides-Forest-${version}.zip`,'MyPad-HSPS-Install-Forest/','MyPad-HSPS-Install-Forest/'],
  ['it',`MyPad-HSPS-IT-Deployment-${version}.zip`,`MyPad-HSPS-${version}/`,null],
]){
  if(revision&&kind!=='guide')continue;
  const entries=unzipSync(fs.readFileSync(path.join(output,filename)));
  for(const [name,bytes] of Object.entries(entries)){
    assert.ok(name.startsWith(prefix)&&!name.includes('..')&&!name.includes('\\'),name);
    assert.ok(!/(client_secret|\.sqlite|\.db$|\.pem$|\.cer$|\/authority\.json$|\/server\.json$|artifacts\/|oauth\.html|oauth\.js)/i.test(name),name);
    if(name.endsWith('.html'))checkHtml(name,Buffer.from(bytes).toString(),entries);
    if(name.endsWith('.css'))for(const match of Buffer.from(bytes).toString().matchAll(/url\(\s*['"]?([^)'"\s]+)/g)){
      const ref=match[1];if(/^(data:|https?:)/.test(ref))continue;
      assert.ok(entries[path.posix.join(path.posix.dirname(name),ref)],`${name}: ${ref}`);
    }
  }
  if(deckRoot){
    for(const file of ['content.js','deck.js','deck.css','blue.html','forest.html'])assert.equal(hash(entries[deckRoot+file]),hash(fs.readFileSync('docs/installation/'+file)),filename+': '+file);
    for(const slide of slides)checkHtml(deckRoot+'blue.html',slide.body,entries);
    const portal=Buffer.from(entries[deckRoot+'index.html']).toString();
    assert.match(portal,/配色，12\s*頁/);
    assert.ok(portal.includes(version)&&!portal.includes('候選版'));
    // 兩色與教學首頁都應帶有可寄信的署名，離線包不可漏帶新版頁尾。
    for(const file of ['blue.html','forest.html','index.html']){
      const html=Buffer.from(entries[deckRoot+file]).toString();
      assert.ok(html.includes('MyPad由板橋國小 楊凱文製作'),file);
      assert.ok(html.includes('href="mailto:coollinyoung@gmail.com"'),file);
    }
  }
  if(kind==='it'||kind==='guide')assert.equal(hash(entries[prefix+'COPYRIGHT.md']),hash(fs.readFileSync('COPYRIGHT.md')));
  if(kind==='it'){
    const sums=Buffer.from(entries[prefix+'SHA256SUMS.txt']).toString().trim().split('\n');
    for(const line of sums){const [,sha,name]=line.match(/^([a-f0-9]{64})  (.+)$/);assert.equal(hash(entries[prefix+name]),sha,name);}
    for(const file of ['HTTPS','INSTALL','VALIDATION','TEACHER-COURSE-TRANSFER','COURSE-PRESENTATIONS'])assert.equal(hash(entries[prefix+'docs/'+file+'.md']),hash(fs.readFileSync('docs/'+file+'.md')),file);
    const exe=`MyPad-HSPS-Setup-${version}-x64.exe`;
    assert.equal(hash(entries[prefix+exe]),hash(fs.readFileSync(path.join(output,exe))));
  }

  reports.push({kind,file:filename,entries:Object.keys(entries).length,sha256:hash(fs.readFileSync(path.join(output,filename)))});
}
const checksumFile=revision?`MyPad-HSPS-Guide-${version}.docs.${revision}.sha256.txt`:'SHA256SUMS.txt';
const sums=fs.readFileSync(path.join(output,checksumFile),'utf8').trim().split('\n');
assert.equal(sums.length,revision?1:6);
for(const line of sums){const [,sha,name]=line.match(/^([a-f0-9]{64})  (.+)$/);assert.equal(hash(fs.readFileSync(path.join(output,name))),sha,name);}
await win.happyDOM.close();
fs.mkdirSync('artifacts',{recursive:true});
fs.writeFileSync(revision?`artifacts/v${version}-docs-${revision}-validation.json`:candidate?'artifacts/candidate-content-validation.json':'artifacts/release-content-validation.json',JSON.stringify({version,revision,candidate,slides:slides.length,staticOnly:true,reports},null,2));
console.log(JSON.stringify({version,candidate,slides:slides.length,packages:reports.length,checksums:sums.length,staticOnly:true}));
