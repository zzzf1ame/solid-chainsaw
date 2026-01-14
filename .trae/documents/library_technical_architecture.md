## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[React前端应用]
    B --> C[REST API网关]
    C --> D[Spring Boot后端服务]
    D --> E[MySQL数据库]
    D --> F[Redis缓存]
    
    subgraph "前端层"
        B
    end
    
    subgraph "服务层"
        C
        D
        F
    end
    
    subgraph "数据层"
        E
    end
```

## 2. 技术描述

- **前端**: React@18 + TypeScript + Vite + Ant Design/Tailwind CSS
- **初始化工具**: vite-init
- **后端**: Node.js + Express + TypeScript
- **ORM**: Prisma 或 TypeORM (推荐 Prisma)
- **数据库**: MySQL@8.0
- **缓存**: Redis@6.0 (可选)
- **接口文档**: Swagger/OpenAPI
- **测试框架**: Jest + Supertest (后端) + React Testing Library (前端)

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 首页，图书搜索和推荐 |
| /login | 登录页面 |
| /register | 读者注册页面 |
| /book/:id | 图书详情页面 |
| /profile | 个人中心 |
| /admin | 管理后台首页 |
| /admin/books | 图书管理 |
| /admin/users | 用户管理 |
| /admin/borrowings | 借阅管理 |
| /admin/statistics | 统计报表 |
| /admin/settings | 系统设置 |

## 4. API定义

### 4.1 用户认证相关

**用户登录**
```
POST /api/auth/login
```

请求参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| username | string | 是 | 用户名/邮箱/手机号 |
| password | string | 是 | 密码 |

响应参数：
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| token | string | JWT令牌 |
| user | object | 用户信息 |
| role | string | 用户角色 |

请求示例：
```json
{
  "username": "zhangsan@example.com",
  "password": "123456"
}
```

**读者注册**
```
POST /api/auth/register
```

请求参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| email | string | 是 | 邮箱地址 |
| phone | string | 是 | 手机号 |
| password | string | 是 | 密码 |
| name | string | 是 | 真实姓名 |
| idCard | string | 是 | 身份证号 |

### 4.2 图书管理相关

**获取图书列表**
```
GET /api/books
```

查询参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| page | integer | 否 | 页码，默认1 |
| size | integer | 否 | 每页数量，默认20 |
| keyword | string | 否 | 搜索关键词 |
| category | string | 否 | 分类ID |
| status | string | 否 | 图书状态 |

**创建图书**
```
POST /api/books
```

请求参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| isbn | string | 是 | ISBN号 |
| title | string | 是 | 书名 |
| author | string | 是 | 作者 |
| publisher | string | 是 | 出版社 |
| categoryId | string | 是 | 分类ID |
| totalCopies | integer | 是 | 总册数 |

### 4.3 借阅管理相关

**申请借阅**
```
POST /api/borrowings
```

请求参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| bookId | string | 是 | 图书ID |
| userId | string | 是 | 用户ID |
| borrowDays | integer | 否 | 借阅天数，默认30 |

**归还图书**
```
PUT /api/borrowings/{id}/return
```

**续借图书**
```
PUT /api/borrowings/{id}/renew
```

## 5. 服务器架构图

```mermaid
graph TD
    A[客户端/前端] --> B[API网关层]
    B --> C[认证过滤器]
    C --> D[控制器层]
    D --> E[服务层]
    E --> F[数据访问层]
    F --> G[(MySQL数据库)]
    F --> H[Redis缓存]
    
    subgraph "服务器"
        B
        C
        D
        E
        F
    end
    
    subgraph "数据存储"
        G
        H
    end
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    USER ||--o{ BORROWING : makes
    USER ||--o{ RESERVATION : creates
    BOOK ||--o{ BORROWING : borrowed
    BOOK ||--o{ RESERVATION : reserved
    CATEGORY ||--o{ BOOK : contains
    USER ||--o{ USER_LOG : generates
    
    USER {
        string id PK
        string username
        string email
        string password_hash
        string name
        string role
        string status
        datetime created_at
        datetime updated_at
    }
    
    BOOK {
        string id PK
        string isbn
        string title
        string author
        string publisher
        string category_id FK
        integer total_copies
        integer available_copies
        string status
        datetime created_at
    }
    
    BORROWING {
        string id PK
        string user_id FK
        string book_id FK
        datetime borrow_date
        datetime due_date
        datetime return_date
        string status
        integer renew_count
    }
    
    RESERVATION {
        string id PK
        string user_id FK
        string book_id FK
        datetime reservation_date
        datetime expire_date
        string status
        integer queue_position
    }
    
    CATEGORY {
        string id PK
        string name
        string parent_id
        string description
        integer sort_order
    }
    
    USER_LOG {
        string id PK
        string user_id FK
        string action
        string details
        string ip_address
        datetime created_at
    }
```

### 6.2 数据定义语言

**用户表 (users)**
```sql
-- 创建用户表
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    id_card VARCHAR(18),
    role ENUM('reader', 'admin', 'system_admin') DEFAULT 'reader',
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- 初始化系统管理员
INSERT INTO users (id, username, email, password_hash, name, role) 
VALUES ('admin001', 'admin', 'admin@library.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8i at the salt and hashed password', '系统管理员', 'system_admin');
```

**图书表 (books)**
```sql
-- 创建图书表
CREATE TABLE books (
    id VARCHAR(36) PRIMARY KEY,
    isbn VARCHAR(20) UNIQUE NOT NULL,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(100) NOT NULL,
    publisher VARCHAR(100),
    publish_date DATE,
    category_id VARCHAR(36),
    description TEXT,
    total_copies INT DEFAULT 1,
    available_copies INT DEFAULT 1,
    location VARCHAR(100),
    status ENUM('available', 'borrowed', 'reserved', 'maintenance') DEFAULT 'available',
    cover_image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_isbn (isbn),
    INDEX idx_title (title),
    INDEX idx_author (author),
    INDEX idx_category (category_id),
    FOREIGN KEY (category_id) REFERENCES categories(id)
);
```

**借阅记录表 (borrowings)**
```sql
-- 创建借阅记录表
CREATE TABLE borrowings (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    book_id VARCHAR(36) NOT NULL,
    borrow_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    due_date TIMESTAMP NOT NULL,
    return_date TIMESTAMP NULL,
    status ENUM('active', 'returned', 'overdue', 'renewed') DEFAULT 'active',
    renew_count INT DEFAULT 0,
    fine_amount DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_book_id (book_id),
    INDEX idx_status (status),
    INDEX idx_due_date (due_date),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (book_id) REFERENCES books(id)
);
```

**分类表 (categories)**
```sql
-- 创建分类表
CREATE TABLE categories (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    parent_id VARCHAR(36),
    description TEXT,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_parent_id (parent_id),
    FOREIGN KEY (parent_id) REFERENCES categories(id)
);

-- 初始化基础分类数据
INSERT INTO categories (id, name, description, sort_order) VALUES
('cat001', '文学', '小说、散文、诗歌等文学作品', 1),
('cat002', '科技', '计算机、工程、自然科学等', 2),
('cat003', '历史', '历史、传记、考古等', 3),
('cat004', '经济', '经济、管理、金融等', 4),
('cat005', '艺术', '美术、音乐、舞蹈等', 5);
```