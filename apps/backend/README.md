# Backend

此資料夾用於 Future Mailbox 後端 API 服務。

後續技術棧：

- Node.js
- Express
- MySQL

## 開發指令

```bash
npm --workspace apps/backend run dev
```

正式啟動：

```bash
npm --workspace apps/backend run start
```

環境變數請參考 `.env.example` 建立 `.env`。

## API

```txt
GET /health
```
