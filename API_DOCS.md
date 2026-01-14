# 图书馆管理系统 API 文档

## 1. 基础信息
- **Base URL**: `/api`
- **认证方式**: Bearer Token (JWT)
- **请求格式**: JSON

## 2. 认证接口 (Auth)

### 用户注册
- **URL**: `/auth/register`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "username": "zhangsan",
    "email": "zhangsan@example.com",
    "password": "password123",
    "name": "张三",
    "phone": "13800000000",
    "idCard": "110101199001011234"
  }
  ```

### 用户登录
- **URL**: `/auth/login`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "username": "zhangsan", // 或 email
    "password": "password123"
  }
  ```
- **Response**:
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "user": { ... }
  }
  ```

### 获取个人信息
- **URL**: `/auth/profile`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer <token>`

---

## 3. 图书管理 (Books)

### 获取图书列表
- **URL**: `/books`
- **Method**: `GET`
- **Query Params**:
  - `page`: 页码 (默认1)
  - `limit`: 每页数量 (默认10)
  - `search`: 搜索关键词 (书名/作者/ISBN)
  - `categoryId`: 分类ID

### 获取图书详情
- **URL**: `/books/:id`
- **Method**: `GET`

### 创建图书 (管理员)
- **URL**: `/books`
- **Method**: `POST`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
  ```json
  {
    "isbn": "9787111111111",
    "title": "测试图书",
    "author": "测试作者",
    "publisher": "测试出版社",
    "categoryId": "category_id",
    "totalCopies": 5,
    "description": "描述...",
    "location": "A-1-1"
  }
  ```

### 更新图书 (管理员)
- **URL**: `/books/:id`
- **Method**: `PUT`

### 删除图书 (管理员)
- **URL**: `/books/:id`
- **Method**: `DELETE`

---

## 4. 借阅管理 (Borrowings)

### 借阅图书
- **URL**: `/borrowings`
- **Method**: `POST`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
  ```json
  {
    "bookId": "book_uuid"
  }
  ```

### 我的借阅记录
- **URL**: `/borrowings/my`
- **Method**: `GET`
- **Query Params**:
  - `status`: active (进行中) / returned (已归还) / overdue (逾期)

### 归还图书
- **URL**: `/borrowings/:id/return`
- **Method**: `PUT`

### 续借图书
- **URL**: `/borrowings/:id/renew`
- **Method**: `PUT`

---

## 5. 分类管理 (Categories)

### 获取分类列表
- **URL**: `/categories`
- **Method**: `GET`

### 创建分类 (管理员)
- **URL**: `/categories`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "name": "文学",
    "description": "...",
    "sortOrder": 1
  }
  ```

---

## 6. 管理员功能 (Admin)

### 获取仪表盘数据
- **URL**: `/admin/dashboard`
- **Method**: `GET`
- **Response**: 包含图书总数、用户总数、借阅统计、热门排行等。

### 获取用户列表
- **URL**: `/admin/users`
- **Method**: `GET`
- **Query Params**: `page`, `limit`, `search`, `role`

### 更新用户
- **URL**: `/admin/users/:id`
- **Method**: `PUT`
- **Body**:
  ```json
  {
    "role": "admin", // reader, admin
    "status": "active" // active, inactive, suspended
  }
  ```
