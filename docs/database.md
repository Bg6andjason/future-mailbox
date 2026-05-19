# 資料庫匯入說明

此文件說明如何使用 MySQL Workbench 匯入 Future Mailbox 後端資料庫 schema。

## 需求

- MySQL Server
- MySQL Workbench
- 已建立後端 `.env`

後端資料庫名稱請參考：

```env
DB_NAME=future_mailbox
```

## 建立資料庫

請先在 MySQL Workbench 執行：

```sql
CREATE DATABASE IF NOT EXISTS future_mailbox
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE future_mailbox;
```

若 `.env` 的 `DB_NAME` 有調整，請同步替換上方資料庫名稱。

## Schema 匯入順序

請依序執行：

```txt
apps/backend/src/db/schema/001_create_users_table.sql
apps/backend/src/db/schema/002_create_letters_table.sql
```

執行順序很重要，因為 `letters.user_id` 會透過 foreign key 參照 `users.id`。

## 匯入方式

1. 開啟 MySQL Workbench。
2. 連線至本機或指定的 MySQL Server。
3. 選擇目標 schema，例如 `future_mailbox`。
4. 依序開啟 `apps/backend/src/db/schema/*.sql`。
5. 逐一執行 SQL 檔案。
6. 確認 `users` 與 `letters` 資料表已建立。

## 驗證

可使用以下 SQL 確認資料表：

```sql
SHOW TABLES;
SHOW INDEX FROM users;
SHOW INDEX FROM letters;
```

也可以檢查 foreign key：

```sql
SELECT
  CONSTRAINT_NAME,
  TABLE_NAME,
  REFERENCED_TABLE_NAME
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'future_mailbox'
  AND REFERENCED_TABLE_NAME IS NOT NULL;
```

## Seeds

目前尚未提供 seed SQL。後續若新增 seed，請放置於：

```txt
apps/backend/src/db/seeds/
```

並依檔名前綴編號由小到大執行。
