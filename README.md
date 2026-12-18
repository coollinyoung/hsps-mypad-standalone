# 海山國小 MyPad

MyPad 海山國小版｜海山國小專用的 Windows 共學牆，目前仍待校方完成授權設定，尚未正式發布。

## 自訂帳號顯示名稱（2026-12-14）

在「我的看板」或「功能表」→「我的帳號」選「更改顯示名稱」，輸入 1 至 20 個字後按「儲存」。選「恢復原名」可改回登入姓名。名稱跟著登入帳號保存在這個 MyPad 站台。所有看板的新舊貼文、留言和回覆會使用新名稱。登入姓名、教師名冊、作品歸屬與權限維持原樣。

這項修正已在原始碼與隔離測試環境驗證，尚未發行至教師電腦。

## 看板工具對齊修正（2026-12-14）

開啟「功能表」→「看板工具」。九個選項使用等寬圖示欄，同一欄的圖示和文字起點一致。窄畫面自動排成單欄。「指定同儕互評」切換為「我的互評與回饋」，或「欄位顯示設定」更新隱藏數量時，圖示仍保留。長文字換行從文字起點接續。按鈕依原權限顯示。

這項修正已在原始碼與隔離測試包驗證，尚未發行至教師電腦。

教師用 Windows 11 x64 主機保存課程與附件，學生用校園網路上的瀏覽器加入。新北市教育帳號負責登入，Google Drive 是教師選用的教材與備份服務。

**目前為校內試用版 0.9.0。** 請向資訊組取得安裝程式。試用版提供看板、課程轉移、完整本機 ZIP、五種版面、AI 助教與教師管理。校方已建立 Google Cloud 專案 `hsps-mypad`，待補齊 OAuth 管理權限並完成 Drive 驗收。1.0.0 尚未發布。

## 教師入口

- [安裝與第一次上課](docs/INSTALL.md) · [iPad 與 Safari](docs/SAFARI.md) · [HTTPS](docs/HTTPS.md)
- [課程轉移](docs/TEACHER-COURSE-TRANSFER.md) · [教師刪除操作](docs/TEACHER-DELETION.md) · [AI 助教與 API](docs/AI-ASSISTANT.md)
- [Drive 授權與備份](docs/TEACHER-GOOGLE-DRIVE.md) · [隱私說明](docs/PRIVACY.md) · [版本與交付狀態](docs/FINAL-DELIVERY-v1.0.0.md)

## 資訊組與維護者

請先看[Google 專案權限](docs/GOOGLE-PROJECT-AUDIT.md)、[用戶端設定](docs/DRIVE-PUBLISHER.md)、[部署指南](docs/SCHOOL-DEPLOYMENT.md)、[驗收紀錄](docs/VALIDATION.md)及。

在 Windows 使用 Node.js 24，執行 `npm ci`、`npm run build`、`npm test`。執行 `npm run preview` 建立無 Drive 的試用包，再執行 `node tools/check-preview.mjs` 解包驗證。正式建置 `npm run dist` 先檢查校方 OAuth 設定。切勿提交憑證、簽章私鑰或教師資料。

以[板橋國小版 v1.0.23](https://github.com/coollinyoung/pcps-mypad-standalone/tree/f5803d43ec4e52471eaa68de1b1b9ce5dc8b7315)為範本。兩版資料目錄、連接埠、安裝識別與更新簽章各自獨立。

MyPad由板橋國小 楊凱文製作　[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
