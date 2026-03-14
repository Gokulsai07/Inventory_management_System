# 🧪 Lab Asset Manager

A production-ready **Full Stack Lab Asset Management System** built with:

- **Backend**: Spring Boot 3.x · Java 17 · Spring Security (JWT) · Spring Data JPA · MySQL
- **Frontend**: React 18 · Vite · Tailwind CSS · Recharts · Axios

---

## 🏗️ Architecture Overview

```
lab-asset-manager/
├── backend/                    ← Spring Boot Application
│   └── src/main/java/com/lab/asset/
│       ├── config/             ← SecurityConfig, DataSeeder
│       ├── controller/         ← REST controllers
│       ├── dto/                ← Request & Response DTOs (manual, no Lombok)
│       ├── entity/             ← JPA entities
│       ├── exception/          ← Custom exceptions + GlobalExceptionHandler
│       ├── repository/         ← Spring Data JPA repositories
│       ├── security/           ← JWT utils, filter, UserDetailsService
│       └── service/            ← Business logic services
│
├── frontend/                   ← React + Vite Application
│   └── src/
│       ├── api.js              ← ⭐ ALL API calls in ONE file
│       ├── pages/              ← Login, Dashboard, Inventory, Stock, Issue, Analytics, Admins
│       └── components/         ← Layout (sidebar + header)
│
├── schema.sql                  ← MySQL DDL (optional, JPA auto-creates)
├── postman_collection.json     ← Postman API collection
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Maven 3.8+
- Node.js 18+
- MySQL 8.0+

---

### 1. Database Setup

```bash
# Create the database
mysql -u root -p
mysql> CREATE DATABASE lab_asset_db;
mysql> EXIT;

# Or run the schema file
mysql -u root -p < schema.sql
```

---

### 2. Backend Setup

```bash
cd backend

# Edit database credentials
# File: src/main/resources/application.properties
# Change: spring.datasource.username=root
# Change: spring.datasource.password=yourpassword

# Build and run
mvn clean install
mvn spring-boot:run
```

Backend will start on **http://localhost:8080**

Swagger UI available at: **http://localhost:8080/swagger-ui.html**

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will start on **http://localhost:5173**

---

## 🔐 Default Credentials

| Field    | Value           |
|----------|-----------------|
| Email    | admin@lab.com   |
| Password | admin123        |

> ⚠️ Change these in production!

---

## 📡 API Endpoints

### Authentication (Public)
| Method | Endpoint            | Description         |
|--------|---------------------|---------------------|
| POST   | /api/auth/login     | Login, get JWT      |
| POST   | /api/auth/register  | Register admin      |

### Inventory (JWT Required)
| Method | Endpoint          | Description              |
|--------|-------------------|--------------------------|
| GET    | /api/items        | Paginated + search       |
| GET    | /api/items/all    | All items (for dropdowns)|
| POST   | /api/items        | Create item              |
| PUT    | /api/items/{id}   | Update item              |
| DELETE | /api/items/{id}   | Delete item              |
| GET    | /api/items/low-stock | Low stock items       |

### Stock Entry (JWT Required)
| Method | Endpoint         | Description              |
|--------|------------------|--------------------------|
| POST   | /api/stock       | Create entry (multipart) |
| GET    | /api/stock/recent| Last 10 entries          |
| GET    | /api/stock       | Paginated entries        |

### Issues & Returns (JWT Required)
| Method | Endpoint                    | Description       |
|--------|-----------------------------|-------------------|
| POST   | /api/issues                 | Issue item        |
| PUT    | /api/issues/{id}/return     | Return item       |
| GET    | /api/issues/pending-returns | Pending returns   |

### Dashboard (JWT Required)
| Method | Endpoint                  | Description         |
|--------|---------------------------|---------------------|
| GET    | /api/dashboard/summary    | 5 summary cards     |
| GET    | /api/dashboard/reorder    | Low stock items     |
| GET    | /api/dashboard/pending-returns | Pending returns|

### Analytics (JWT Required)
| Method | Endpoint                    | Description             |
|--------|-----------------------------|-------------------------|
| GET    | /api/analytics/most-issued  | Bar chart data          |
| GET    | /api/analytics/user-type    | Pie chart data          |
| GET    | /api/analytics/monthly-stock| Line chart data         |
| GET    | /api/analytics/export       | CSV download            |

### Admin Management & Approvals (JWT Required)
| Method | Endpoint                    | Description                       |
|--------|-----------------------------|-----------------------------------|
| GET    | /api/admins                 | List all admins                   |
| POST   | /api/admins                 | Create admin (or send request)    |
| DELETE | /api/admins/{id}            | Delete admin (or send request)    |
| GET    | /api/approvals/pending      | List pending requests (main admin)|
| PUT    | /api/approvals/{id}/approve | Approve request (main admin)      |
| PUT    | /api/approvals/{id}/reject  | Reject request (main admin)       |

---

## 💡 Key Business Rules

### Stock Management
- **Enter stock** → item quantity INCREASES
- **Issue item** → item quantity DECREASES  
- **Return item** (RETURNABLE only) → quantity INCREASES back

### Stock Status
- `quantity == 0` → **OUT_OF_STOCK**
- `quantity <= threshold` → **LOW_STOCK**
- Otherwise → **IN_STOCK**

### Return Type Logic
- `RETURNABLE` → appears in pending returns, CAN be returned
- `NON_RETURNABLE` → consumed items, CANNOT be returned (enforced by backend)

### Branch Validation (Service Layer)
- `STUDENT` → branch **REQUIRED**
- `HOD` → branch **REQUIRED**
- `FACULTY` → branch optional
- `LAB_ASSISTANT` → branch optional

### Admin Access & Roles
- **FULL_ACCESS / MAIN ADMIN**: Can manage other admins and approve requests.
- **INVENTORY_MANAGE / STOCK_ENTRY / ISSUE_MANAGE / VIEW_ONLY**: Restricted access to specific pages and actions. 
- Actions like adding/removing admins by non-main admins generate **Approval Requests** instead of executing immediately.
- Sessions are strictly **per-tab** using `sessionStorage` for enhanced security.

---

## 🔧 Configuration

**Backend** (`application.properties`):
```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/lab_asset_db
spring.datasource.username=root
spring.datasource.password=yourpassword

# JWT
jwt.secret=your-super-secret-key-at-least-32-chars
jwt.expiration=86400000  # 24 hours in ms

# File uploads
app.upload.dir=uploads/
```

---

## 🛠️ Design Decisions

| Constraint | Implementation |
|-----------|---------------|
| No Lombok | All getters/setters written manually |
| Constructor injection | `@Autowired` never used on fields |
| Global exception handling | `@RestControllerAdvice` in exception package |
| DTO pattern | `RequestDTOs.java` + `ResponseDTOs.java` with static factory methods |
| Single API file | All 20+ API functions in `frontend/src/api.js` |
| Conditional validation | Branch check in `UserService` (not on DTO annotations) |
| Pageable | All list endpoints support `page` + `size` params |

---

## 📦 Build for Production

### Backend
```bash
cd backend
mvn clean package -DskipTests
java -jar target/lab-asset-manager-1.0.0.jar
```

### Frontend
```bash
cd frontend
npm run build
# Static files generated in /dist folder
# Serve with nginx or Spring Boot's static resources
```

---

## 🧪 Import Postman Collection

1. Open Postman
2. Click **Import**
3. Select `postman_collection.json`
4. Run **Login** first → token auto-saved to collection variable
5. All other requests use `{{token}}` automatically
