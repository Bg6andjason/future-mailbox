# 正式環境部署設定

此文件整理 Future Mailbox 後端正式環境部署時需要確認的設定。

## 啟動指令

後端 production 啟動指令：

```bash
npm --workspace apps/backend run start
```

若從 monorepo 根目錄啟動：

```bash
npm run start:backend
```

## 必要環境變數

```env
NODE_ENV=production
PORT=3000

DB_HOST=localhost
DB_PORT=3306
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

## MySQL

部署前請先完成資料庫 schema 匯入：

```txt
docs/database.md
```

正式環境建議：

- 使用獨立 MySQL 帳號，不使用 root。
- 僅授權此服務需要的 database。
- 定期備份 `future_mailbox` database。
- 確認 MySQL timezone 與應用程式時間策略一致。

## Proxy

若後端位於 Nginx、Load Balancer 或 PaaS proxy 後方，請設定：

```env
TRUST_PROXY=1
```

這會讓 Express 信任 proxy header，讓 rate limit 與來源 IP 判斷更準確。

## PM2 範例

可使用 PM2 管理 Node.js process：

```bash
pm2 start apps/backend/src/server.js --name future-mailbox-backend
pm2 save
```

查看狀態：

```bash
pm2 status
pm2 logs future-mailbox-backend
```

重啟：

```bash
pm2 restart future-mailbox-backend
```

## Graceful Shutdown

後端 server 會處理：

```txt
SIGINT
SIGTERM
```

收到關閉訊號時會：

1. 停止未來信件排程。
2. 停止接收新的 HTTP request。
3. 關閉 MySQL connection pool。
4. 結束 process。

## 部署前檢查

部署前建議執行：

```bash
npm run lint:backend
npm run format:check
npm run test:backend
```

確認通過後再部署。
