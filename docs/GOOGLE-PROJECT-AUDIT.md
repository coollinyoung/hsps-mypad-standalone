# 海山國小 MyPad｜請資訊組協助建立 Google Cloud 專案

2026-12-14 已以校方指定帳號完成身分驗證。Google Cloud 資源清單沒有可用專案。建立專案畫面要求選取上層機構或資料夾，清單僅有「無組織」，並提示缺少 `resourcemanager.projects.create`。未建立專案、啟用 API 或建立用戶端。

## 校方可選擇其中一種方式

1. 在校方指定的 Google Cloud 資料夾授予海山 MyPad 維護帳號「專案建立者」`roles/resourcemanager.projectCreator`，使其能在該位置建立 HSPS MyPad 專案。請參閱 [Google 專案建立權限](https://docs.cloud.google.com/resource-manager/docs/creating-managing-projects)。
2. 由管理員代建 HSPS MyPad，建議專案 ID 為 `hsps-mypad`，若已被占用可使用 `hsps-mypad-` 加識別尾碼。請管理員啟用 Google Drive API，或在該專案授予必要的[服務啟用權限](https://docs.cloud.google.com/service-usage/docs/enable-disable)，並讓維護帳號可管理該專案的 [OAuth 設定](https://docs.cloud.google.com/iam/docs/roles-permissions/oauthconfig)。無需授予整個機構的管理權。

請回覆專案 ID 及是否已開通存取。請勿把密碼、驗證碼、用戶端 JSON 或教師資料貼到對話、公開 Issue 或 GitHub。請勿改用個人或他校專案。

[下一步，設定 Drive](DRIVE-PUBLISHER.md)
