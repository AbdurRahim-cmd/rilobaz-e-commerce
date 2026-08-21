# Rilobaz E-commerce REST API

## Technical Evaluation – Node.js Developer

This project is a backend REST API developed as part of the technical evaluation for the **Mid-Level Node.js Developer** position.

The API provides the core functionality required for a basic E-commerce application, including authentication, category management, product management, and order management.

---

## Tech Stack

- **Node.js**
- **Express.js**
- **MongoDB**
- **Mongoose**
- **JWT**
- **Argon2**
- **Zod**
- **Helmet**
- **CORS**
- **Morgan**
- **Express Rate Limit**
- **Swagger / OpenAPI**
- **Jest**
- **Supertest**
- **MongoDB Memory Server**

---

## Implemented Features

### Authentication

- User registration
- User login
- JWT access token
- JWT refresh token
- Protected routes
- Authenticated user information
- Password hashing using Argon2

### Authorization

Two roles are supported:

- `CUSTOMER`
- `ADMIN`

Admin-only operations are protected using role-based authorization middleware.

### Categories

- Create category
- Update category
- Delete category
- Get categories
- Get category by ID
- Nested categories
- Category tree
- Parent category validation
- Duplicate category protection

### Products

- Create product
- Update product
- Delete product
- Get product by ID
- Product listing
- Admin product listing
- Search products
- Filter by category
- Filter by price range
- Pagination
- Sorting
- Stock management
- Product status management
- Sale price validation
- Automatic SKU generation

### Orders

- Create order
- Get customer's orders
- Get order by ID
- Admin view of all orders
- Update order status
- Order ownership validation
- Product availability validation
- Stock validation
- Stock update during order creation
- MongoDB transaction for order creation

### API Security & Middleware

- JWT authentication
- Role-based authorization
- Request validation using Zod
- Centralized error handling
- 404 handling
- Helmet security headers
- CORS
- API rate limiting
- HTTP request logging using Morgan

---

# Project Structure

```text
rilobaz-e-commerce/
│
├── src/
│   ├── config/
│   ├── constants/
│   ├── middlewares/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── categories/
│   │   ├── products/
│   │   └── orders/
│   ├── utils/
│   ├── app.js
│   └── server.js
│
├── docs/
│   └── swagger.js
│
├── tests/
│   ├── integration/
│   └── setup.js
│
├── .env.example
├── .gitignore
├── .dockerignore
├── Dockerfile
├── jest.config.js
├── package.json
├── package-lock.json
└── README.md
```

---

# Requirements

Make sure the following are installed:

- Node.js 22+
- npm
- MongoDB

---

# Setup

## 1. Clone the repository

```bash
git clone <GITHUB_REPOSITORY_URL>
```

## 2. Navigate to the project

```bash
cd rilobaz-e-commerce
```

## 3. Install dependencies

```bash
npm install
```

---

# Environment Configuration

Create a `.env` file in the project root.

Use `.env.example` as the template.

### Windows PowerShell

```powershell
Copy-Item .env.example .env
```

### macOS / Linux

```bash
cp .env.example .env
```

Example:

```env
PORT=5000

MONGO_URI=mongodb://localhost:27017/ecommerce_db?replicaSet=rs0

JWT_ACCESS_SECRET=your_access_secret
JWT_ACCESS_EXPIRES_IN=15m

JWT_REFRESH_SECRET=your_refresh_secret
JWT_REFRESH_EXPIRES_IN=7d

NODE_ENV=development|test
```

> The actual `.env` file is intentionally excluded from the repository.

---

# Run the Application

## Development

```bash
npm run dev
```

The server will start at:

```text
http://localhost:5000
```

## Production

```bash
npm start
```

---

# API Documentation

Swagger/OpenAPI documentation is available at:

```text
http://localhost:5000/api-docs
```

Swagger provides interactive documentation for all available API endpoints.

It includes:

- Request body schemas
- Query parameters
- Path parameters
- Authentication requirements
- JWT Bearer authentication
- API examples
- Endpoint descriptions

---

# Authentication in Swagger

### 1. Register

```http
POST /api/auth/register
```

Example:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### 2. Login

```http
POST /api/auth/login
```

Example:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

The login response provides an access token and refresh token.

### 3. Authorize Swagger

Open:

```text
http://localhost:5000/api-docs
```

Click **Authorize** and provide:

```text
Bearer <ACCESS_TOKEN>
```

Protected endpoints can then be tested directly from Swagger UI.

---

# API Endpoints

## Health

| Method | Endpoint  | Access |
| ------ | --------- | ------ |
| GET    | `/health` | Public |

## Authentication

| Method | Endpoint             | Access        |
| ------ | -------------------- | ------------- |
| POST   | `/api/auth/register` | Public        |
| POST   | `/api/auth/login`    | Public        |
| GET    | `/api/auth/me`       | Authenticated |

## Categories

| Method | Endpoint               | Access |
| ------ | ---------------------- | ------ |
| GET    | `/api/categories`      | Public |
| GET    | `/api/categories/tree` | Public |
| GET    | `/api/categories/:id`  | Public |
| POST   | `/api/categories`      | Admin  |
| PUT    | `/api/categories/:id`  | Admin  |
| DELETE | `/api/categories/:id`  | Admin  |

## Products

| Method | Endpoint                   | Access |
| ------ | -------------------------- | ------ |
| GET    | `/api/products`            | Public |
| GET    | `/api/products/:id`        | Public |
| GET    | `/api/products/admin/list` | Admin  |
| POST   | `/api/products`            | Admin  |
| PUT    | `/api/products/:id`        | Admin  |
| DELETE | `/api/products/:id`        | Admin  |

## Orders

| Method | Endpoint                       | Access        |
| ------ | ------------------------------ | ------------- |
| POST   | `/api/orders`                  | Authenticated |
| GET    | `/api/orders/my-orders`        | Authenticated |
| GET    | `/api/orders/:id`              | Authenticated |
| GET    | `/api/orders/admin/all`        | Admin         |
| PATCH  | `/api/orders/admin/:id/status` | Admin         |

---

# Testing

The project includes integration tests using:

- Jest
- Supertest
- MongoDB Memory Server

The tests use an isolated MongoDB environment and do not require the application's development database.

## Run all tests

```bash
npm test
```

## Watch mode

```bash
npm run test:watch
```

## Test coverage

```bash
npm run test:coverage
```

---

# Test Results

The current test suite contains:

```text
6 Test Suites
72 Tests
72 Passed
0 Failed
```

Current coverage:

```text
Statements: 82.03%
Branches:   61.84%
Functions:  87.83%
Lines:      82.12%
```

The tests cover:

- Authentication
- Authorization
- Validation
- Categories
- Products
- Orders
- Order ownership
- Stock validation
- Admin operations
- Error handling
- Protected routes

---

# Error Handling

The API uses centralized error handling.

Example:

```json
{
  "success": false,
  "message": "Authentication token is required",
  "data": null
}
```

Common HTTP status codes:

| Status | Meaning               |
| -----: | --------------------- |
|    200 | Success               |
|    201 | Created               |
|    400 | Bad Request           |
|    401 | Unauthorized          |
|    403 | Forbidden             |
|    404 | Not Found             |
|    409 | Conflict              |
|    429 | Too Many Requests     |
|    500 | Internal Server Error |

---

# Security

The application includes:

- JWT authentication
- Role-based authorization
- Argon2 password hashing
- Helmet
- CORS
- Rate limiting
- Zod request validation
- Centralized error handling
- MongoDB transactions for order creation

---

# NPM Scripts

| Command                 | Purpose                               |
| ----------------------- | ------------------------------------- |
| `npm run dev`           | Start development server with Nodemon |
| `npm start`             | Start application                     |
| `npm test`              | Run all tests                         |
| `npm run test:watch`    | Run tests in watch mode               |
| `npm run test:coverage` | Run tests with coverage               |

---

# Submission Notes

This repository contains the complete source code, configuration, automated tests, environment template, and Swagger/OpenAPI documentation required for the technical evaluation.

### Included

- Complete backend source code
- REST API implementation
- JWT authentication
- Role-based authorization
- Request validation
- Error handling
- Rate limiting
- Request logging
- Swagger/OpenAPI documentation
- Integration tests
- `.env.example`
- Project setup instructions

### Not included

The following files are intentionally excluded from the repository:

```text
.env
.env.test
node_modules/
coverage/
```

---

## API Base URL

```text
http://localhost:5000
```

## Swagger

```text
http://localhost:5000/api-docs
```

## Health Check

```text
http://localhost:5000/health
```

---

**Rilobaz E-commerce – Technical Evaluation**
