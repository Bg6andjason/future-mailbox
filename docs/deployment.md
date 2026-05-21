# Deployment

此文件說明 Future Mailbox 後端部署時需要的設定。

## Start Backend

```bash
npm --workspace apps/backend run start
```

或從 monorepo root 執行：

```bash
npm run start:backend
```

## Environment Variables

```env
NODE_ENV=production
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_USER=future_mailbox_user
DB_PASSWORD=<strong-password>
DB_NAME=future_mailbox
DB_CONNECTION_LIMIT=10

JWT_SECRET=<strong-random-secret>
JWT_EXPIRES_IN=7d

CORS_ORIGIN=https://example.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100

LETTERS_DELIVERY_JOB_ENABLED=true
LETTERS_DELIVERY_CRON=*/1 * * * *
TRUST_PROXY=1
```

## PostgreSQL

資料庫 schema 匯入方式請見：

```txt
docs/database.md
```

部署建議：

- 使用獨立 PostgreSQL 帳號，不使用 superuser。
- 只授予應用程式需要的 database 權限。
- 建立 `future_mailbox` database。
- 確認 PostgreSQL timezone 與應用程式時間策略一致。

## Proxy

若後端位於 Nginx、Load Balancer 或 PaaS proxy 後方，請設定：

```env
TRUST_PROXY=1
```

## PM2

```bash
pm2 start apps/backend/src/server.js --name future-mailbox-backend
pm2 save
```

常用指令：

```bash
pm2 status
pm2 logs future-mailbox-backend
pm2 restart future-mailbox-backend
```

## Graceful Shutdown

後端會處理：

```txt
SIGINT
SIGTERM
```

關閉流程：

1. 停止 letters delivery job。
2. 停止接收新的 HTTP request。
3. 關閉 PostgreSQL connection pool。
4. 結束 process。

## Release Checks

```bash
npm run lint:backend
npm run format:check
npm run test:backend
```
