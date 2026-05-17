# Future Mailbox 專案說明

Future Mailbox 是一個數位時間膠囊前端原型。使用者可以寫信給未來的自己或他人，替信件設定解鎖時間或條件，等到適合的時刻再開啟閱讀。整體產品語氣偏沉靜、儀式感與個人記憶管理，畫面以深色介面、卡片、時間軸、封存狀態與解鎖動畫為主。

目前專案是純前端 Demo / Prototype，主要資料都放在 React state、mock data、localStorage 與 sessionStorage，尚未串接真實後端、帳號系統、通知服務或資料庫。

## 技術棧

- React 19
- TypeScript
- Vite 6
- React DOM
- React Router DOM，目前只包了 `HashRouter`，實際路由切換主要由 `App.tsx` 內的 screen state 控制
- Tailwind CSS CDN，由 `index.html` 直接注入設定
- Material Symbols icons，由 Google Fonts 載入
- Google Fonts：Inter、Noto Sans TC、Noto Serif TC、Merriweather

## 執行指令

```bash
npm install
npm run dev
npm run build
npm run preview
```

開發伺服器預設設定在 `vite.config.ts`：

- host: `0.0.0.0`
- port: `3000`

## 專案結構

```text
frontend/
  App.tsx                         App 狀態中心、mock data、畫面切換與主要 handler
  index.tsx                       React mount 入口
  index.html                      Tailwind CDN、字體、Material Symbols、root element
  types.ts                        Screen、Letter、User 等共用型別
  vite.config.ts                  Vite 設定與 alias
  metadata.json                   應用名稱與描述
  future_mailbox_hero.png         本地圖片資產
  components/                     各畫面與共用 UI 元件
  hooks/useSwipeBack.ts           全域左緣滑動返回偵測 hook
  migrated_prompt_history/        遷移過來的 prompt 歷史紀錄
```

## 核心資料模型

主要型別定義在 `types.ts`。

`Screen` 表示目前顯示的頁面，例如 Landing、Inbox、Drafts、Archive、UserCenter、Compose、LockSettings、LetterDetail、設定頁與 UnsealRitual。

`Letter` 是信件資料模型，包含：

- `id`
- `title`
- `preview`
- `content`
- `dateCreated`
- `unlockDate`
- `unlockCondition`
- `type`
- `status`
- `isLocked`
- `imageUrl`
- `isDeleted`
- `isArchived`

`LetterStatus` 目前有 `ready`、`locked`、`future`、`draft`、`new_arrival`。

`LetterType` 目前有 `growth`、`life_event`、`time_capsule`、`support`。

## 主要流程

### 1. 進入 App

`LandingScreen` 是首頁。使用者點擊進入後，`App.tsx` 將 `currentScreen` 切到 `Screen.Inbox`。

### 2. 收件匣

`InboxScreen` 顯示非草稿、非封存信件。功能包含：

- 搜尋標題與 preview
- 依全部、新到、可讀、鎖定篩選
- 卡片式信件列表
- 可批次選取 ready / new_arrival 信件並封存
- 浮動撰寫按鈕進入寫信流程

`new_arrival` 信件開啟時會先進入 `UnsealRitualScreen`，完成解封後才進入詳細閱讀頁。

### 3. 選擇信件類型

`LetterTypeSelectionScreen` 讓使用者選擇信件類型。不同類型會影響鎖定規則：

- `time_capsule`：以日期解鎖
- `life_event`：以條件文字解鎖
- `growth`：日期與條件都需要
- `support`：日期或條件其一即可

### 4. 撰寫信件

`ComposeScreen` 提供標題、內文、自動調整高度的 textarea、本機圖片上傳預覽，以及下一步進入鎖定設定。圖片使用 `URL.createObjectURL`，目前只存在瀏覽器 session。

### 5. 鎖定設定

`LockSettingsScreen` 依信件類型顯示日期選擇器、條件文字框或兩者。確認後會建立或更新一封 locked letter，並回到 Inbox。

### 6. 解封儀式

`UnsealRitualScreen` 提供互動式開鎖體驗：

- 條件型信件會先要求使用者確認條件是否達成
- 可延後 1 天、7 天或 30 天
- 日期型信件以長按集氣的方式完成解封
- 解封完成後更新信件狀態為 `ready`

### 7. 信件詳細頁

`LetterDetailScreen` 會根據 `isLocked` 顯示兩種狀態：

- 鎖定狀態：模糊內容、顯示鎖頭與倒數 UI
- 解鎖狀態：顯示封面圖、標題、日期、內文、分享與封存操作

已封存的信件在詳細頁會顯示刪除操作。

### 8. 草稿

`DraftsScreen` 顯示 `status === "draft"` 的信件，支援搜尋、編輯草稿、批次選取與批次刪除。

### 9. 時間軸與封存

`ArchiveScreen` 將非草稿信件以時間軸方式呈現，並支援排序：

- 建立時間新到舊
- 建立時間舊到新
- 解鎖時間近到遠

已封存的信件在時間軸中會先被遮罩，需要使用者點擊揭示。

`ArchivedManagementScreen` 是封存信件管理頁，只顯示已封存、未刪除、未鎖定的信件，支援單筆或批次刪除。刪除在資料模型上是 soft delete，會設定 `isDeleted: true`。

### 10. 使用者中心與設定

`UserCenterScreen` 包含未登入的 mock 登入 / 註冊表單，以及已登入的使用者資料、統計數字、設定入口與登出。

相關設定頁：

- `AccountSettingsScreen`：修改名稱、頭像、密碼欄位、刪除帳號 mock 操作
- `NotificationSettingsScreen`：Email 與推播通知偏好，會寫入 localStorage
- `PrivacySettingsScreen`：搜尋隱私、預設私密、2FA、裝置 session mock 管理
- `HelpScreen`：快速指南、FAQ、重置教學
- `AboutScreen`：版本與產品說明

## 導覽與互動

專案沒有使用 URL route 做主要畫面管理，而是由 `App.tsx` 的 `currentScreen` state 切換畫面。

共用導覽元件是 `PageLayout`：

- 桌面版左側 sidebar
- sidebar 可收合
- sidebar 寬度可拖曳調整
- sidebar 狀態會保存到 localStorage
- 手機版底部 tab navigation
- 支援傳入浮動操作按鈕 `fab`

多個頁面包在 `SwipeBackPage` 中，支援手機左緣滑動返回。另有 `hooks/useSwipeBack.ts`，但目前主要使用的是 `SwipeBackPage` component。

## Onboarding

`OnboardingOverlay` 是自製教學遮罩系統，支援指定 target id、responsive target ids、手動定位、高亮元素、tooltip、welcome modal 與 mobile swipe gesture 教學。

`App.tsx` 內定義了不同頁面的 onboarding steps：

- Inbox
- Compose
- Lock Settings
- Archive
- Swipe Back / Back Button

是否看過教學會存在 localStorage：

- `fm_ob_inbox`
- `fm_ob_compose`
- `fm_ob_lock`
- `fm_ob_archive`
- `fm_ob_swipe_back`

## 本地儲存

目前使用 localStorage / sessionStorage 模擬偏好與一次性狀態。

localStorage：

- onboarding 是否完成
- sidebar 寬度與收合狀態
- 通知設定

sessionStorage：

- `fm_sim_unlock_shown`：控制本 session 是否已顯示過模擬解鎖通知

## UI 風格

整體是深色、低飽和、時間膠囊感的產品 UI：

- 背景色：`#171b1a`
- 主色：`#5e8d83`
- 卡片色：`#1c242f`
- 次層色：`#2a3441`
- 主要字體：Inter / Noto Sans TC
- 閱讀內文字體：Noto Serif TC / Merriweather
- 圖示：Material Symbols

介面大量使用 sticky header、卡片列表、timeline、modal、toast、blur / backdrop blur、hover / active transition、mobile bottom nav 與 desktop sidebar。

## 目前限制與注意事項

- 目前不是完整 production app，沒有後端資料持久化。
- 登入、註冊、通知、密碼更新、刪除帳號都是 mock 行為。
- mock data 與大量文案集中在 `App.tsx` 與各 component 中。
- 部分中文文案在目前檔案中呈現亂碼，推測是曾經發生編碼或匯入轉換問題。
- `migrated_prompt_history` 內有大型歷史紀錄 JSON，包含過去 prompt 與附件資料，檔案很大，不屬於執行時核心程式碼。
- `index.html` 使用 Tailwind CDN 與 import map，同時 `package.json` 也宣告 React/Vite 依賴；若要正式化專案，建議改為標準 Tailwind build pipeline。
- `vite.config.ts` 讀取 `GEMINI_API_KEY` 並注入 `process.env`，但目前程式碼中沒有看到實際 API 呼叫。
- 圖片上傳使用 object URL，只在目前瀏覽器 session 可用。
- 信件日期多是字串，排序用字串轉換粗略解析；正式資料層應改成 ISO date 或 timestamp。

## 建議後續整理方向

1. 修復中文文案編碼，將文案抽出到集中管理檔案。
2. 拆分 `App.tsx` 中的 mock data、onboarding config、screen navigation handlers。
3. 建立資料層，例如 repository / service，讓 mock data 與未來 API 能替換。
4. 將信件日期改為結構化欄位，避免排序與顯示互相耦合。
5. 將 Tailwind CDN 改為專案內建設定與編譯流程。
6. 補上真實路由或明確決定維持 screen-state app。
7. 加入基本測試，至少覆蓋信件建立、鎖定條件、封存、刪除與 onboarding 狀態。
