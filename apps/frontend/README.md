# 📮 Future Mailbox (未來信箱)

![Future Mailbox Hero](./future_mailbox_hero.png)

> **寄一封信給未來的自己，封存此刻的珍貴感受。**

「未來信箱」是一款數位時光膠囊應用程式。它讓使用者能夠撰寫信件、設定解鎖條條件或日期，並將這些珍貴的回憶安全地封存起來，直到合適的時機到來。

## ✨ 核心功能

- **時光書寫 (Compose)**：優雅的撰寫介面，支持文字與情感的抒發。
- **時光鎖定 (Time Lock)**：預約解鎖日期，或者設定特定的目標作為解鎖門檻。
- **時光機 (Archive)**：以時間軸方式回顧你的成長路徑，查看過去已解鎖與尚未揭曉的信件。
- **解鎖儀式 (Unseal Ritual)**：在讀取信件前，透過特有的視覺引導儀式，帶領你重新找回書寫時的心情。
- **個人時光管理**：完整的草稿箱、回收站以及個人設定功能，守護每一份思緒。
- **引導系統 (Onboarding)**：完善的新手教學，幫助你快速上手。

## 🎨 設計理念

本專案採用 **Futuristic Minimalism (未來極簡主義)** 風格：
- **深色調基礎**：營造寧靜、專注的沈浸式體驗。
- **青瓦綠 (Primary Teal)**：象徵希望與成長的神祕色彩。
- **磨砂玻璃效果 (Glassmorphism)**：展現層次感與現代感。
- **流暢動畫 (Motion)**：使用 Framer Motion 打造細膩的轉場與互動反饋。

## 🛠 關鍵技術

- **前端框架**: [React 19](https://react.dev/)
- **路由管理**: [React Router v7](https://reactrouter.com/)
- **樣式工具**: [Tailwind CSS](https://tailwindcss.com/)
- **動畫庫**: [Motion (Framer Motion)](https://motion.dev/)
- **類型檢查**: [TypeScript](https://www.typescriptlang.org/)
- **建置工具**: [Vite 6](https://vitejs.dev/)
- **圖示庫**: [Lucide React](https://lucide.dev/)

## 📂 專案結構

```text
/
├── components/          # UI 元件與各個畫面鏡像
│   ├── PageLayout.tsx   # 通用佈局
│   ├── InboxScreen.tsx  # 收件匣介面
│   └── ...
├── hooks/               # 自定義 React Hooks (如 useSwipeBack)
├── types.ts             # 全域資料類型定義
├── App.tsx              # 應用程式主入口與路徑配置
├── index.html           # HTML 模板與全域樣式配置
└── ...
```

## 🚀 快速開始

### 1. 安裝依賴
```bash
npm install
```

### 2. 啟動開發伺服器
```bash
npm run dev
```

### 3. 建置生產環境
```bash
npm run build
```

## 📱 手勢操作

- **邊緣滑動返回**：在支援的畫面上，從螢幕左側向右滑動即可返回上一頁，提供順滑的行動端體驗。

## 📜 許可證

本專案基於 MIT 許可證開源。
