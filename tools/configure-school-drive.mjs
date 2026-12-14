/** 校方在 Cloud 主控台核對帳號與專案後，才在維護電腦執行。此工具不建立雲端資源。 */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { loadDriveClient, schoolProjectId } from '../src/server/drive-client.mjs';

export function bindSchoolDrive(resources, source, project, email) {
  const policyPath = path.join(resources, 'school-google-project.json');
  const clientPath = path.join(resources, 'drive-desktop.json');
  const current = JSON.parse(fs.readFileSync(policyPath,'utf8'));
  const digest = createHash('sha256').update(email.trim().toLowerCase()).digest('hex');
  if (current.maintainerSha256 !== digest) throw Error('維護帳號與海山指定帳號不符。');
  if (project !== schoolProjectId || current.projectId !== schoolProjectId)
    throw Error('請核對海山專案 ID，僅接受 hsps-mypad。');
  if (fs.existsSync(clientPath) || current.clientId)
    throw Error('已有綁定。這是首次設定工具，不會覆寫既有用戶端。');
  let config;
  try {
    if (fs.statSync(source).size > 32768) throw Error();
    config = JSON.parse(fs.readFileSync(source,'utf8').replace(/^\uFEFF/,''));
  } catch { throw Error('無法讀取用戶端 JSON，請核對檔案。'); }
  const installed = config?.installed;
  if (installed?.project_id !== project || typeof installed.client_secret !== 'string' ||
      !installed.client_secret.trim() || typeof installed.client_id !== 'string')
    throw Error('請選擇該海山專案下載的電腦版應用程式 JSON。');
  const policy = {schema:current.schema,edition:current.edition,maintainerSha256:digest,
    projectId:project,clientId:installed.client_id,status:'configured-awaiting-live-test'};
  // 非公開的中間檔也留在忽略的路徑。校方用戶端及公開政策均須通過打包程式的驗證。
  const staging = fs.mkdtempSync(path.join(resources,'.drive-'));
  const tempClient = path.join(staging,'drive-desktop.json');
  const tempPolicy = path.join(staging,'school-google-project.json');
  try {
    fs.writeFileSync(tempClient, JSON.stringify(config), {flag:'wx',mode:0o600});
    fs.writeFileSync(tempPolicy, JSON.stringify(policy,null,2)+'\n', {flag:'wx'});
    loadDriveClient(staging);
    fs.copyFileSync(tempClient,clientPath,fs.constants.COPYFILE_EXCL);
    try { fs.renameSync(tempPolicy,policyPath); }
    catch (error) { fs.unlinkSync(clientPath); throw error; }
  } finally {
    for (const f of [tempClient,tempPolicy]) if (fs.existsSync(f)) fs.unlinkSync(f);
    fs.rmdirSync(staging);
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const [source,project,email] = process.argv.slice(2);
  if (!source || !project || !email) throw Error('用法 npm run drive:bind -- <電腦版 JSON 路徑> <專案 ID> <校方維護信箱>');
  bindSchoolDrive(path.resolve(import.meta.dirname,'../resources'),source,project,email);
  console.log('已核對本機設定。請另外驗收實際 Google 授權及 ZIP 備份與還原。');
}
