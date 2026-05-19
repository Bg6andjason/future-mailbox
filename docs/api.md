# 後端 API 文件

Future Mailbox 後端 API 預設掛載於：

```txt
http://localhost:3000
```

主要 API prefix：

```txt
/api
```

## 回應格式

成功回應：

```json
{
  "success": true,
  "message": "操作成功訊息",
  "data": {}
}
```

錯誤回應：

```json
{
  "success": false,
  "message": "錯誤訊息",
  "errors": null
}
```

資料驗證錯誤的 `errors` 會是陣列：

```json
[
  {
    "path": "body.email",
    "message": "Invalid email"
  }
]
```

## 認證方式

需要登入的 API 使用 Bearer token：

```txt
Authorization: Bearer <JWT_TOKEN>
```

## Health

### GET `/health`

檢查後端服務狀態。

Response:

```json
{
  "success": true,
  "message": "Backend service is healthy",
  "data": {
    "status": "ok"
  }
}
```

### GET `/api/health`

同 `/health`，提供 API prefix 版本。

## Auth

### POST `/api/auth/register`

註冊會員。

Request:

```json
{
  "name": "Ryan",
  "email": "ryan@example.com",
  "password": "password123"
}
```

Response:

```json
{
  "success": true,
  "message": "會員註冊成功",
  "data": {
    "user": {
      "id": 1,
      "name": "Ryan",
      "email": "ryan@example.com",
      "createdAt": "2026-05-19T00:00:00.000Z",
      "updatedAt": "2026-05-19T00:00:00.000Z"
    },
    "token": "<JWT_TOKEN>"
  }
}
```

### POST `/api/auth/login`

會員登入。

Request:

```json
{
  "email": "ryan@example.com",
  "password": "password123"
}
```

Response:

```json
{
  "success": true,
  "message": "會員登入成功",
  "data": {
    "user": {
      "id": 1,
      "name": "Ryan",
      "email": "ryan@example.com"
    },
    "token": "<JWT_TOKEN>"
  }
}
```

### GET `/api/auth/me`

查詢目前登入會員。

Auth: required

Response:

```json
{
  "success": true,
  "message": "目前會員查詢成功",
  "data": {
    "id": 1,
    "name": "Ryan",
    "email": "ryan@example.com"
  }
}
```

## Users

### POST `/api/users`

建立使用者。此 API 目前接收已雜湊後的密碼，主要保留給內部或後續服務層使用；一般會員註冊請使用 `/api/auth/register`。

Request:

```json
{
  "name": "Ryan",
  "email": "ryan@example.com",
  "passwordHash": "<HASHED_PASSWORD>"
}
```

### GET `/api/users/:id`

依 id 查詢使用者。

Response:

```json
{
  "success": true,
  "message": "使用者查詢成功",
  "data": {
    "id": 1,
    "name": "Ryan",
    "email": "ryan@example.com",
    "createdAt": "2026-05-19T00:00:00.000Z",
    "updatedAt": "2026-05-19T00:00:00.000Z"
  }
}
```

## Letters

Letters API 皆需要登入。

### POST `/api/letters`

建立未來信件。

Auth: required

Request:

```json
{
  "title": "給未來的自己",
  "content": "記得回頭看看現在的你。",
  "deliverAt": "2030-01-01T00:00:00.000Z"
}
```

Response:

```json
{
  "success": true,
  "message": "未來信件建立成功",
  "data": {
    "id": 1,
    "userId": 1,
    "title": "給未來的自己",
    "content": null,
    "deliverAt": "2030-01-01T00:00:00.000Z",
    "status": "pending",
    "isReadable": false
  }
}
```

### GET `/api/letters`

查詢自己的未來信件列表。

Auth: required

Pending 或 cancelled 信件會隱藏內容，回傳 `content: null`。

### GET `/api/letters/:id`

查詢單一未來信件。

Auth: required

### PATCH `/api/letters/:id`

更新 pending 狀態的未來信件。

Auth: required

Request:

```json
{
  "title": "更新後標題",
  "content": "更新後內容",
  "deliverAt": "2030-02-01T00:00:00.000Z"
}
```

所有欄位皆可選，但至少需要提供一個欄位。

### DELETE `/api/letters/:id`

取消 pending 狀態的未來信件。

Auth: required

Response:

```json
{
  "success": true,
  "message": "未來信件取消成功",
  "data": {
    "id": 1,
    "status": "cancelled",
    "content": null,
    "isReadable": false
  }
}
```

## 狀態規則

Letters 狀態：

```txt
pending
delivered
cancelled
```

- `pending`：尚未到期，內容不可讀取。
- `delivered`：已到期，內容可讀取。
- `cancelled`：已取消，內容不可讀取。

系統會在讀取信件與排程工作中，將已到期的 `pending` 信件更新為 `delivered`。
