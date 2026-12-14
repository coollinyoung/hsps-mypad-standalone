# 海山國小 MyPad｜既有專案授權

2026-12-14 已使用校方維護帳號確認 Google Cloud 專案 **HSPS Mypad**，ID 為 `hsps-mypad`。請沿用該專案，不需再建立專案或申請專案配額。海山版在設定、啟動及封裝時均核對此 ID。

## 請校方管理員協助

請在[海山專案 IAM](https://console.cloud.google.com/iam-admin/iam?project=hsps-mypad) 核對校方指定的維護帳號，保留既有權限，只在此專案補上所需角色。

| 主控台畫面 | 維護帳號目前缺少的權限 | 建議角色 |
|---|---|---|
| [品牌](https://console.cloud.google.com/auth/branding?project=hsps-mypad)與[用戶端](https://console.cloud.google.com/auth/clients?project=hsps-mypad) | `clientauthconfig.clients.list`、`oauthconfig.verification.get` | [OAuth Config Editor](https://docs.cloud.google.com/iam/docs/roles-permissions/oauthconfig)（`roles/oauthconfig.editor`），另需能建立電腦版用戶端 |
| 用戶端 | `iam.serviceAccounts.list` | [Service Account Viewer](https://docs.cloud.google.com/iam/docs/roles-permissions/iam)（`roles/iam.serviceAccountViewer`） |

[Google Drive API](https://console.cloud.google.com/apis/library/drive.googleapis.com?project=hsps-mypad) 顯示無權查看啟用狀態。請管理員確認已啟用，若要讓維護帳號查詢狀態，可加 [Service Usage Viewer](https://docs.cloud.google.com/iam/docs/roles-permissions/serviceusage)（`roles/serviceusage.serviceUsageViewer`）。無須授予機構管理員或專案擁有者，也不需建立服務帳戶金鑰。

完成後，用維護帳號重新開啟「品牌」與「用戶端」確認可用，再依[校方設定](DRIVE-PUBLISHER.md)建立電腦版 OAuth、核對安裝檔與教師授權。不要把密碼、金鑰、原始 JSON、教師資料或校方主控台畫面提交到公開倉庫。
