# 海山 Google Drive 設定｜維護者

先完成[專案權限](GOOGLE-PROJECT-AUDIT.md)。本機信箱比對只能防止誤用，無法代替 Google IAM 驗證。請先在主控台核對目前帳號、校方專案與權限。

1. 依 [Google Drive 桌面應用快速入門](https://developers.google.com/workspace/drive/api/quickstart/nodejs) 啟用 Google Drive API。核對 OAuth 同意畫面的應用程式、聯絡信箱及受眾。由校方決定適用範圍，不擅自對外發布。
2. 使用 [drive.file](https://developers.google.com/workspace/drive/api/guides/api-specific-auth) 存取教師選取或 MyPad 建立的檔案。建立「電腦版應用程式」OAuth 用戶端，以系統瀏覽器、PKCE 及本機回呼授權。不要建立網頁型用戶端、共用使用者權杖或服務帳戶金鑰。
3. 把下載的電腦版 JSON 存放在維護者的私人目錄。於本專案執行下列命令，替換路徑和信箱。專案 ID 固定為 `hsps-mypad`。信箱使用校方指定的維護帳號。首次設定程式拒絕覆蓋既有用戶端。

~~~powershell
npm run drive:bind -- "C:\private\client_secret_desktop.json" "hsps-mypad" "校方維護信箱"
node tools/check-drive-client.mjs
npm run dist
node tools/verify-package.mjs
node tools/check-preview.mjs --release
~~~

4. 核對 `resources/school-google-project.json` 公開識別資料。`resources/drive-desktop.json` 在正式桌面程式中作為 installed-app 設定分送，不能當作機密伺服器金鑰。不要將原始 JSON 或更新簽章私鑰提交 GitHub。授權權杖僅留在授權者的電腦。
5. 以授權教師驗收取消、重試、選取教材、匯出兩份 ZIP、下載核對與隔離還原後，記錄結果。不得將模擬結果寫成實機授權通過。
