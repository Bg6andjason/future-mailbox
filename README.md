# Future Mailbox

Future Mailbox 是一個以 monorepo 管理的專案，後端技術棧規劃為 Node.js、Express 與 MySQL。

## 專案結構

```txt
future-mailbox/
  apps/
    backend/
  packages/
    shared/
  docs/
  frontend/
```

## Workspace 說明

- `apps/backend`：後端 API 服務，後續會建立 Express 與 MySQL 相關功能。
- `packages/shared`：跨應用共用模組預留位置。
- `docs`：專案文件與資料庫匯入說明。
- `frontend`：既有前端應用，暫時保留原位置以避免混入搬移變更。

