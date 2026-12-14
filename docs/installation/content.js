// 兩套配色共用一份校內教學。
const SLIDES = [
  {
    "chapter": "開始",
    "title": "海山國小 MyPad",
    "lead": "先準備一台 Windows 教師電腦，學生用瀏覽器加入。",
    "body": "<div class=\"split wide\"><div><ol class=\"steps\"><li><div><b>核對版本</b><p>桌面捷徑是「海山國小 MyPad」，左側顯示 HSPS MyPad。</p></div></li><li><div><b>確認備份方式</b><p>0.9.0 試用版可匯出本機 ZIP，Google Drive 等待校方開通。</p></div></li><li><div><b>查看教學</b><p>右方 QR 碼連到安裝說明。課堂用的班級 QR 碼請從看板開啟。</p></div></li></ol></div><div style=\"text-align:center\"><button class=\"qr-button\" data-image aria-label=\"放大教學 QR 碼\"><img src=\"assets/guide-qr.svg\" alt=\"安裝教學 QR 碼\" style=\"width:min(220px,55vw)\"></button><p><button data-qr class=\"button\">分享安裝教學</button></p></div></div>"
  },
  {
    "chapter": "安裝",
    "title": "在教師電腦安裝",
    "lead": "同一台電腦可分別保存海山版與其他版本的課程。",
    "body": "<ol class=\"steps\"><li><div><b>確認檔案</b><p>向資訊組取得 MyPad-HSPS-Preview-0.9.0-x64.exe，核對 SHA-256。</p></div></li><li><div><b>保留既有資料</b><p>使用預設安裝位置，不要選其他版本的資料夾。保留課程時勿勾選重設。</p></div></li><li><div><b>開啟教學空間</b><p>從海山國小 MyPad 捷徑進入管理畫面。不要先移除舊程式。</p></div></li></ol>"
  },
  {
    "chapter": "網路",
    "title": "先讓學生裝置連到教師主機",
    "lead": "學校 Wi-Fi 須允許學生裝置與教師主機互連。",
    "body": "<ol class=\"steps\"><li><div><b>選擇網路</b><p>在「教學空間」選取與學生設備相通的校園網路。</p></div></li><li><div><b>確認埠號</b><p>請資訊組確認授課網段能連到主機 TCP 43130。</p></div></li><li><div><b>分享網址</b><p>分享管理畫面顯示的校園網址。127.0.0.1 僅限這台主機使用。</p></div></li></ol>"
  },
  {
    "chapter": "憑證",
    "title": "核對 HTTPS 憑證",
    "lead": "每台主機有自己的憑證。請由資訊組確認來源。",
    "body": "<ol class=\"steps\"><li><div><b>教師主機</b><p>在「HTTPS 連線」核對指紋，依校方政策信任這台主機的憑證。</p></div></li><li><div><b>學生裝置</b><p>交給資訊組的檔案只需公開 .cer，勿提供私鑰或程式資料夾。</p></div></li><li><div><b>看到警告時</b><p>請先停止，核對連線網址和憑證。不要略過安全警告。</p></div></li></ol>"
  },
  {
    "chapter": "登入",
    "title": "用新北教育帳號開課",
    "lead": "Drive 是否開通不影響新北登入。",
    "body": "<ol class=\"steps\"><li><div><b>第一次進入</b><p>在教師電腦開啟教學空間，依官方頁面登入新北教師帳號。</p></div></li><li><div><b>建立看板</b><p>回到「我的看板」，建立課程，寫下標題並安排欄位。</p></div></li><li><div><b>邀請學生</b><p>開啟班級 QR 碼，或提供校園網址和六位數班級代碼。</p></div></li></ol>"
  },
  {
    "chapter": "學生",
    "title": "用 iPad 或 MacBook 加入",
    "lead": "教師主機在上課期間要保持開啟。",
    "body": "<ol class=\"steps\"><li><div><b>用 Safari 開啟</b><p>掃班級 QR 碼或輸入教師提供的網址。請避開通訊軟體內建瀏覽器。</p></div></li><li><div><b>留在同一分頁</b><p>完成新北教育帳號驗證，回到「我的看板」加入指定課程。</p></div></li><li><div><b>共用裝置</b><p>下課時登出 MyPad 與校方帳號，交給下一位學生前再確認。</p></div></li></ol>"
  },
  {
    "chapter": "備課",
    "title": "用看板外觀安排教學活動",
    "lead": "切換版面後，貼文和附件仍留在原看板。",
    "body": "<ol class=\"steps\"><li><div><b>選一種版面</b><p>依活動選用欄位、電子牆、表格、時間軸或地圖。</p></div></li><li><div><b>掌握進度</b><p>用欄位顯示設定控制學生可見內容。以圖釘置頂，或設定貼文出現與結束時間。</p></div></li><li><div><b>準備地圖任務</b><p>在地圖放下圖釘，選擇附近地名。街道與地址查詢需要網路，請避免標示住家。</p></div></li></ol>"
  },
  {
    "chapter": "互動",
    "title": "在貼文旁管理討論",
    "lead": "授課教師可直接處理學生的貼文、留言與回覆。",
    "body": "<ol class=\"steps\"><li><div><b>閱讀討論</b><p>留言裡的網址可開啟。若來源網站允許，畫面也會顯示預覽。</p></div></li><li><div><b>刪除前先確認</b><p>在對應貼文或留言旁按刪除，核對要處理的內容及受影響的回覆。</p></div></li><li><div><b>課程分享</b><p>匯出教材或課程簡報前，請先檢查是否含學生姓名與作品。</p></div></li></ol>"
  },
  {
    "chapter": "AI 助教",
    "title": "先預覽欄位和貼文，再確認發布",
    "lead": "練習請匯入不含個資的範例，無須提供模型金鑰。",
    "body": "<ol class=\"steps\"><li><div><b>準備內容</b><p>在「AI 助教」選擇建立欄位與貼文，使用不含學生個資的題目。</p></div></li><li><div><b>檢查草稿</b><p>調整欄名、順序和貼文所屬欄位，確認無誤再發布。</p></div></li><li><div><b>外部串接</b><p>串接模型前先核對費用與資料範圍。請勿在公開檔案放入 API 金鑰。</p></div></li></ol>"
  },
  {
    "chapter": "備份",
    "title": "課後匯出本機 ZIP",
    "lead": "試用階段請優先用本機完整備份。",
    "body": "<ol class=\"steps\"><li><div><b>開始備份</b><p>開啟管理畫面的「資料與備份」，往下找到「完整備份」。</p></div></li><li><div><b>妥善保存</b><p>另存至受保護的位置。完整 ZIP 含班級資料，請勿放到公開連結。</p></div></li><li><div><b>還原前</b><p>先另存目前課程，核對備份內容與數量。還原會取代目前看板。</p></div></li></ol>"
  },
  {
    "chapter": "Google Drive",
    "title": "校方開通後，教師各自授權",
    "lead": "0.9.0 試用版顯示「尚未啟用」。以下操作適用於後續已設定的安裝包。",
    "body": "<ol class=\"steps\"><li><div><b>確認帳號</b><p>教師登入後按「授權 Google Drive」，核對要儲存備份的帳號。</p></div></li><li><div><b>匯出備份</b><p>選擇匯出備份 ZIP 到 Google Drive。MyPad 資料夾內同日檔名從 -1、-2 依序編號。</p></div></li><li><div><b>匯入備份</b><p>選擇從 Google Drive 匯入備份 ZIP，檢查內容後再決定是否還原。</p></div></li></ol>"
  },
  {
    "chapter": "維護",
    "title": "更新前先備份",
    "lead": "海山版使用自己的更新來源。請勿用其他學校的安裝程式覆蓋。",
    "body": "<ol class=\"steps\"><li><div><b>確認版本</b><p>公開版本以海山版 GitHub Releases 為準。目前僅提供校內試用。</p></div></li><li><div><b>保持授課</b><p>有正式版後可先下載，等下課再按「結束授課並更新」。</p></div></li><li><div><b>保留資料</b><p>請勿勾選「重設」或先解除安裝。重新開啟後核對版本、課程、附件和網址。</p></div></li></ol>"
  }
];
