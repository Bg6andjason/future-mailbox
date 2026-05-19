# 後端維護與交付檢查清單

此文件作為 Future Mailbox 後端交付前的最後檢查項目，協助後續維護者確認服務可以被建置、測試、部署與持續維護。

## 交付範圍

- Monorepo workspace 已納入 `apps/backend`、`apps/frontend`、`packages/shared` 與 `docs`。
- 後端服務使用 Node.js、Express 與 MySQL。
- 資料庫 schema 存放於 `apps/backend/src/db/schema`，可匯入 MySQL Workbench 建立資料表。
- 後端 API 已包含健康檢查、會員驗證、使用者與未來信件功能。
- 後端測試已覆蓋健康檢查、錯誤處理、會員驗證、使用者與未來信件 API。

## 交付前檢查

```bash
npm run lint:backend
npm run format:check
npm run test:backend
```

三項指令皆通過後，才建議進行部署或交付驗收。

## 環境設定檢查

- 依照 `apps/backend/.env.example` 建立後端 `.env`。
- 確認 `DB_HOST`、`DB_PORT`、`DB_USER`、`DB_PASSWORD`、`DB_NAME` 指向正確 MySQL 環境。
- 確認 `JWT_SECRET` 使用正式環境專用密鑰。
- 確認 `CORS_ORIGIN` 只允許正式前端網域。
- 確認正式環境不提交 `.env` 或任何私密憑證。

## 資料庫檢查

依序匯入下列 schema：

1. `apps/backend/src/db/schema/001_create_users_table.sql`
2. `apps/backend/src/db/schema/002_create_letters_table.sql`

匯入完成後，確認資料表與外鍵關聯皆建立成功。

## 維護建議

- 新增 API 時，同步新增 validation、service、controller、route 與整合測試。
- 新增資料表時，將 schema 檔案放入 `apps/backend/src/db/schema`，並使用流水號命名。
- 調整環境變數時，同步更新 `.env.example` 與部署文件。
- 修改錯誤格式或 API 回應格式時，同步更新 `docs/api.md`。
- 發布前固定執行 lint、format check 與 test，避免回歸問題。

## 交付狀態

目前後端已具備基礎可維護架構，可支援前端串接、MySQL 匯入與正式環境部署準備。
