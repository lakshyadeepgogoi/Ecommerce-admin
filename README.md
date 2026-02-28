# E-commerce Admin Panel with RBAC

A full-stack E-commerce Admin Panel with **Role-Based Access Control (RBAC)**, built with Node.js/Express + MongoDB on the backend and React on the frontend.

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

