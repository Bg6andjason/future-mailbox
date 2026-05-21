# Backend Handover

此文件提供 Future Mailbox 後端目前的維護重點。

## Architecture

- Monorepo workspace 包含 `apps/backend`、`apps/frontend`、`packages/shared` 與 `docs`。
- 後端服務使用 Node.js、Express 與 PostgreSQL。
- 資料庫 schema 存放於 `apps/backend/src/db/schema`，可匯入 PostgreSQL 建立資料表。
- 後端 API 依照 route、controller、service、model 分層。

## Checks

```bash
npm run lint:backend
npm run format:check
npm run test:backend
```

## Environment

- 參考 `apps/backend/.env.example` 建立後端 `.env`。
- 確認 `DB_HOST`、`DB_PORT`、`DB_USER`、`DB_PASSWORD`、`DB_NAME` 指向正確 PostgreSQL 環境。
- 確認 `JWT_SECRET` 使用正式環境安全隨機值。
- 確認 `CORS_ORIGIN` 符合前端正式網域。

## Database

依序匯入下列 schema：

1. `apps/backend/src/db/schema/001_create_users_table.sql`
2. `apps/backend/src/db/schema/002_create_letters_table.sql`

## Maintenance Notes

- 新增 API 時維持 validation、service、controller、route 分層。
- 新增資料表時同步更新 `apps/backend/src/db/schema` 與 `docs/database.md`。
- 變更環境變數時同步更新 `.env.example`。
- 變更 API 行為時同步更新 `docs/api.md`。
