# E-commerce Admin Panel with RBAC

A full-stack E-commerce Admin Panel with **Role-Based Access Control (RBAC)**, built with Node.js/Express + MongoDB on the backend and React on the frontend.

---

## 🏗️ Architecture Overview

```
Ecommerce/
├── backend/                 # Express + TypeScript + MongoDB
│   └── src/
│       ├── config/          # Database connection, permissions config
│       ├── controllers/     # Request handlers (auth, product)
│       ├── middleware/       # Auth, authorization, validation
│       ├── models/          # Mongoose schemas (User, Role, Product, AuditLog)
│       ├── routes/          # API route definitions
│       ├── seeds/           # Database seeding script
│       ├── services/        # Business logic (audit logging)
│       ├── types/           # TypeScript type definitions
│       └── server.ts        # Entry point
│
├── frontend/                # React + Vite
│   └── src/
│       ├── components/      # Reusable UI components
│       ├── context/         # Auth context provider
│       ├── pages/           # Login, ProductList, ProductForm
│       ├── services/        # Axios API service
│       └── App.jsx          # Root component with routing
│
└── README.md
```

---

## 🔑 Test Credentials

| Role    | Email               | Password   |
|---------|---------------------|------------|
| Admin   | admin@example.com   | admin123   |
| Sales   | sales@example.com   | sales123   |

---

## 🚀 Setup Instructions

### Prerequisites

- **Node.js** v18+
- **MongoDB** running locally on port 27017 (or update `.env`)
- **npm** or **yarn**

### 1. Clone the Repository

```bash
git clone <repo-url>
cd Ecommerce
```

### 2. Backend Setup

```bash
cd backend
npm install
```

#### Environment Variables

Create a `.env` file in `/backend` (one is already provided):

```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/ecommerce_admin
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=24h
NODE_ENV=development
```

#### Seed the Database

```bash
npm run seed
```

This will:
- Create **Admin** and **Sales** roles with permissions
- Create one **Admin** user and one **Sales** user
- Create **10 sample products**

#### Start the Backend

```bash
npm run dev
```

Backend runs at: `http://localhost:5001`

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## 🔐 Authentication & Authorization Approach

### Authentication

- **Password Hashing**: Uses `bcryptjs` with 12 salt rounds for secure password storage.
- **JWT (JSON Web Tokens)**: Upon successful login, a JWT is issued containing:
  - `userId`, `email`, `role`, and `permissions[]`
  - Token expires in 24 hours (configurable)
- **Protected Routes**: Every API route except `/api/auth/login` requires a valid JWT in the `Authorization: Bearer <token>` header.
- **Token Verification**: The `authenticate` middleware verifies the token, checks that the user still exists in the database, and loads their current role/permissions.

### Authorization (RBAC)

The system implements a **structured RBAC** with three layers of access control:

#### 1. Permission-Based Guards (`authorize` middleware)
```
product:create   → Only Admin
product:read     → Admin + Sales
product:update   → Admin (full), Sales (limited)
product:delete   → Only Admin
```

#### 2. Dynamic Field-Level Access Control (`filterFieldsByPermission` middleware)
Permissions follow the pattern `resource:action:field`:
```
product:update:name              → Admin + Sales
product:update:price             → Admin + Sales
product:update:description       → Admin only
product:update:sku               → Admin only
product:update:inventory_quantity → Admin only
product:update:status            → Admin only
```

The middleware **strips unauthorized fields** from the request body before it reaches the controller, ensuring server-side enforcement.

#### 3. Role-Based Guards (`authorizeRole` middleware)
A simpler check for routes that only need role verification.

### How It Works End-to-End

1. User logs in → receives JWT with embedded permissions
2. Every request passes through `authenticate` → verifies JWT, loads fresh permissions from DB
3. Route-specific middleware (`authorize` / `filterFieldsByPermission`) checks permissions
4. Controller processes the (potentially filtered) request
5. **All significant actions are logged** to the `AuditLog` collection

---

## 📊 Database Schema Design

### Roles Collection
```
{
  name: string,          // 'admin' | 'sales'
  description: string,
  permissions: string[], // ['product:create', 'product:update:name', ...]
  createdAt, updatedAt
}
```
**Decision**: Permissions are stored as an array of strings on the Role document. This is a **denormalized** approach chosen for simplicity and query performance — permissions are loaded once with the role and embedded in the JWT, avoiding repeated DB lookups on every request.

### Users Collection
```
{
  name: string,
  email: string (unique),
  password: string (bcrypt hashed, select: false),
  role: ObjectId → Role,
  createdAt, updatedAt
}
```
**Decision**: Each user has a single role (one-to-many relationship via `ObjectId` ref). This keeps the schema simple. If many-to-many were needed, a `UserRoles` join collection would be added.

### Products Collection
```
{
  name, description, price, sku (unique), inventory_quantity,
  status: 'active' | 'inactive',
  deletedAt: Date | null,   // Soft delete
  createdAt, updatedAt
}
```
**Decision**: `deletedAt` enables **soft deletes** — Mongoose `pre` middleware on `find`, `findOne`, and `countDocuments` automatically excludes soft-deleted products. The `sku` field is unique and uppercased for consistency.

### AuditLogs Collection
```
{
  userId, userName, userEmail,
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGIN_FAILED',
  resource, resourceId,
  changes: { field: { from, to } },
  ipAddress, timestamp
}
```
**Decision**: Audit logs are **append-only** and capture the diff of changes for update operations. They support accountability and debugging. Indexed on `userId`, `resource`, and `timestamp` for efficient querying.

---

## 🛡️ Bonus Features Implemented

| Feature | Status |
|---------|--------|
| Structured RBAC with Role + Permission tables | ✅ |
| Middleware-based permission guards | ✅ |
| Dynamic field-level access control | ✅ |
| Audit logs with change tracking | ✅ |
| Soft deletes | ✅ |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint         | Access  | Description        |
|--------|------------------|---------|--------------------|
| POST   | /api/auth/login  | Public  | Login & get JWT    |
| GET    | /api/auth/me     | Auth    | Get current user   |

### Products
| Method | Endpoint            | Access         | Description        |
|--------|---------------------|----------------|--------------------|
| GET    | /api/products       | Auth           | List all products  |
| GET    | /api/products/:id   | Auth           | Get single product |
| POST   | /api/products       | Admin only     | Create product     |
| PUT    | /api/products/:id   | Auth (filtered)| Update product     |
| DELETE | /api/products/:id   | Admin only     | Soft delete product|

### Query Parameters for GET /api/products
- `page` — Page number (default: 1)
- `limit` — Items per page (default: 10, max: 100)
- `search` — Search by name, SKU, or description
- `status` — Filter by 'active' or 'inactive'

---

## 🎨 Frontend Features

- **Login Page**: Email/password form with one-click demo credential buttons
- **Product List**: Searchable, filterable, paginated product table with RBAC-aware actions
- **Product Form**: Dynamic field-level permissions — Sales users see disabled/read-only fields with a clear info banner
- **Permission-Aware UI**:
  - Sales users see no "Add Product" or "Delete" buttons
  - Sales users can only edit `name` and `price` fields in the edit form
  - Admin users have full control over all fields and actions
- **Toast Notifications**: Success/error feedback for all operations
- **Responsive Design**: Works on desktop, tablet, and mobile

---

## 🧪 HTTP Status Codes

| Code | Usage                                          |
|------|-------------------------------------------------|
| 200  | Successful GET, PUT, DELETE                     |
| 201  | Successful POST (resource created)              |
| 400  | Validation errors, duplicate SKU                |
| 401  | Missing/invalid/expired token                   |
| 403  | Insufficient permissions                        |
| 404  | Resource not found                              |
| 500  | Internal server error                           |

---

## 📁 Key Design Decisions

1. **TypeScript Backend**: Provides type safety, better IDE support, and catches errors at compile time.
2. **Granular Permissions**: Instead of just checking roles, the system checks specific permissions like `product:update:name`, making it easy to add new fields or roles.
3. **Server-Side Enforcement**: All authorization is enforced on the backend. The frontend is permission-aware for UX but never trusted for security.
4. **Audit Trail**: Every create, update, delete, and login action is logged with the full change diff.
5. **Soft Deletes**: Products are never physically deleted — the `deletedAt` timestamp is set, and Mongoose pre-hooks filter them out automatically.
