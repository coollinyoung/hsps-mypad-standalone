# 海山國小資訊組部署指南

- 校內試用版 0.9.0 預設為目前使用者安裝。確認產品 HSPS MyPad、捷徑「海山國小 MyPad」及 [SHA-256](VALIDATION.md)。不要指定板橋版或一般版安裝位置。
- 教師主機預設 HTTPS TCP 43130。請只在授課網段依校方政策確認可達，並依 [HTTPS 指南](HTTPS.md) 核對主機憑證。
- 目前以本機 ZIP 備份。資料在 %APPDATA%\HSPS MyPad\data，勿複製其他版本的權杖、資料目錄及私鑰。跨校版轉移使用[課程 ZIP](TEACHER-COURSE-TRANSFER.md)。
- 正常更新保留資料。請先另存受保護的完整備份，勿勾選重設或先解除安裝。未完成 Google 設定、授權與實際更新驗收前，不進行全校派送。

[Google Cloud 權限需求](GOOGLE-PROJECT-AUDIT.md) · [教師教學](INSTALL.md)
