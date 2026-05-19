# Database

此資料夾用於管理 Future Mailbox 後端資料庫 SQL 檔案，方便日後透過 MySQL Workbench 匯入並建立資料庫結構。

## 目錄

```txt
src/db/
  schema/
  seeds/
```

## Schema

`schema/` 存放資料表建立語法，檔名依執行順序加上編號。

目前 schema 執行順序：

```txt
schema/001_create_users_table.sql
schema/002_create_letters_table.sql
```

## Seeds

`seeds/` 用於存放初始資料或測試資料 SQL。匯入正式環境前，請先確認 seed 內容不含測試帳號或敏感資料。

## 匯入原則

- 先建立 `.env` 中 `DB_NAME` 對應的資料庫。
- 依照 `schema/` 檔名前綴編號由小到大執行。
- 若需要初始資料，再依照 `seeds/` 檔名前綴編號由小到大執行。
- 匯入後確認 table、index、foreign key 是否建立成功。
