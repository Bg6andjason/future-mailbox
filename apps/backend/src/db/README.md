# Database

此資料夾用於管理 Future Mailbox 後端資料庫 SQL 檔案，方便日後匯入 PostgreSQL 並建立資料庫結構。

## Structure

```txt
src/db/
  schema/
  seeds/
```

## Schema

`schema/` 存放資料表結構。請依序執行：

```txt
schema/001_create_users_table.sql
schema/002_create_letters_table.sql
```

## Seeds

`seeds/` 可放置測試或初始化資料 SQL。正式環境匯入 seed 前，請先確認資料內容與安全性。
