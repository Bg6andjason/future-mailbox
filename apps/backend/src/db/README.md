# Database

此資料夾用於管理 Future Mailbox 後端資料庫相關 SQL 檔案，方便日後透過 MySQL Workbench 匯入並建立資料庫結構。

## 目錄

```txt
src/db/
  schema/
  seeds/
```

## 使用方式

- `schema/`：存放資料表建立語法，檔名依執行順序加上編號。
- `seeds/`：存放初始資料或測試資料 SQL。
- 匯入 MySQL Workbench 時，請依檔名前綴編號由小到大執行。

## 命名範例

```txt
schema/001_create_users_table.sql
schema/002_create_letters_table.sql
seeds/001_seed_users.sql
```
