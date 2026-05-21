# Database Setup

此文件說明如何建立 Future Mailbox 後端使用的 PostgreSQL 資料庫。

## Requirements

- PostgreSQL Server
- 可執行 SQL 的工具，例如 `psql`、pgAdmin，或資料庫管理介面
- 已依照 `apps/backend/.env.example` 建立後端 `.env`

後端預設資料庫名稱：

```env
DB_NAME=future_mailbox
```

## Create Database

請先建立資料庫：

```sql
CREATE DATABASE future_mailbox;
```

若 `.env` 的 `DB_NAME` 有調整，請同步替換上方資料庫名稱。

## Import Schema

依序執行下列 schema 檔：

```txt
apps/backend/src/db/schema/001_create_users_table.sql
apps/backend/src/db/schema/002_create_letters_table.sql
```

`letters.user_id` 會建立 foreign key，指向 `users.id`。

## Verify

可用下列 SQL 確認資料表與索引：

```sql
\dt
\di
```

也可以查詢 foreign key：

```sql
SELECT
  conname AS constraint_name,
  conrelid::regclass AS table_name,
  confrelid::regclass AS referenced_table_name
FROM pg_constraint
WHERE contype = 'f';
```

## Seeds

若未來需要 seed SQL，建議放在：

```txt
apps/backend/src/db/seeds/
```
