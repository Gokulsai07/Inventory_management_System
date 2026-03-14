# 🧪 Lab Asset Manager - Developer Guide

This document contains a comprehensive breakdown of the Lab Asset Manager project. It provides all the necessary information for **Frontend** and **Backend** developers to easily onboard, understand the architecture, key business rules, and start contributing.

---

## 🎨 Frontend Architecture & Details

The frontend is a modern Single Page Application (SPA) designed to be highly responsive, interactive, and secure.

### Tech Stack & Dependencies
- **Framework**: React 18
- **Build Tool**: Vite (Extremely fast HMR and optimized builds)
- **Styling**: Tailwind CSS (Utility-first CSS framework for rapid UI development)
- **Routing**: React Router v6
- **Forms & Validation**: React Hook Form
- **HTTP Client**: Axios
- **Charts/Analytics**: Recharts
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **Date Handling**: `date-fns`

### Directory Structure
```
frontend/
└── src/
    ├── api.js              ← ⭐ Centralized API routing: ALL backend calls are defined here.
    ├── components/         ← Reusable UI components (Sidebar, Header, Modals, Cards)
    ├── pages/              
    │   ├── Login           ← Authentication entry point
    │   ├── Dashboard       ← Overview with summary cards and alerts
    │   ├── Inventory       ← CRUD operations for lab items
    │   ├── Stock           ← Incoming item stock entries
    │   ├── Issue           ← Issuing and returning items workflow
    │   ├── Analytics       ← Charts (Most issued, user types, stock trends)
    │   └── Admins          ← Role management and approvals
    └── main.jsx            ← Application entry and React Router configuration
```

### Key Frontend Workflows & Rules
1. **API Centralization**: Never use raw `axios` or `fetch` calls scattered across components. Always import the pre-configured methods from `src/api.js`. This ensures the JWT is consistently attached to headers.
2. **Session Security (Crucial)**: 
   - Sessions are strictly **per-tab** using `sessionStorage` instead of `localStorage`. 
   - This ensures that if a user leaves a tab open, another person cannot open a new tab and automatically be logged in.
3. **Admin Approval UI**: When a non-main admin attempts to add/delete an admin, the UI should reflect that a "Request" was sent rather than simulating an immediate change.
4. **Running Locally**:
   - Install dependencies: `npm install`
   - Start development server: `npm run dev` (Runs on `http://localhost:5173`)

---

## ⚙️ Backend Architecture & Details

The backend is a robust RESTful API designed with enterprise Java standards, relying on strict validation and role-based access control.

### Tech Stack & Dependencies
- **Core Framework**: Spring Boot 3.2.0 (Java 17)
- **Security**: Spring Security with JSON Web Tokens (jjwt 0.11.5)
- **Database Access**: Spring Data JPA
- **Database Engine**: MySQL 8.0+
- **Validation**: JSR-380 (Hibernate Validator)
- **API Documentation**: Springdoc OpenAPI (Swagger UI)
- **File Parsing/Exporting**: Apache Commons CSV

### Directory Structure
```
backend/
└── src/main/java/com/lab/asset/
    ├── config/             ← Security configurations (CORS, JWT filters) and DataSeeding
    ├── controller/         ← REST Endpoints mapping
    ├── dto/                ← Data Transfer Objects (`RequestDTOs` & `ResponseDTOs`)
    ├── entity/             ← Spring Data JPA Entities (Database Models)
    ├── exception/          ← Custom Exceptions paired with `@RestControllerAdvice`
    ├── repository/         ← Interfaces extending `JpaRepository`
    ├── security/           ← JWT utilities and Custom `UserDetailsService`
    └── service/            ← Core business logic and validations
```

### Strict Backend Design Decisions Constraints
You must adhere to these rules when committing new backend code:
1. **No Lombok**: Do not use `@Data`, `@Getter`, or `@Setter`. All getters, setters, and constructors must be written manually.
2. **Constructor Injection Only**: Do not use `@Autowired` on class fields. Always inject dependencies through the constructor.
3. **DTO Pattern Strictness**: 
   - Entities are NEVER exposed directly to the controllers. 
   - Use the nested static classes in `RequestDTOs.java` and `ResponseDTOs.java`. 
   - Use static factory methods for mapping (`Entity` -> `ResponseDTO`).
4. **Global Exception Handling**: Throw custom exceptions (defined in the `exception` package). The `@RestControllerAdvice` will automatically catch them and return a standardized JSON error response.

### Key Business & Workflow Rules
1. **Stock Logic**:
   - **Adding Stock**: Increases `quantity`.
   - **Issuing Item**: Decreases `quantity`.
   - **Returning Item**: Increases `quantity` back (Only if the item type is `RETURNABLE`).
   - Non-Returnable items (e.g., resistors, chemicals) cannot be returned in the system.
2. **Stock Thresholds**:
   - `quantity == 0` -> **OUT_OF_STOCK**
   - `quantity <= threshold` -> **LOW_STOCK** (Triggers dashboard alerts)
3. **Role Validation (Services layer)**:
   - Items issued to a `STUDENT` or `HOD` require a `branch` to be specified.
   - Items issued to `FACULTY` or `LAB_ASSISTANT` do not require a `branch`.
4. **Role-Based Access Control (RBAC)**:
   - **FULL_ACCESS (Main Admin)**: Can manage other admins and approve requests.
   - **INVENTORY_MANAGE / STOCK_ENTRY / ISSUE_MANAGE / VIEW_ONLY**: Heavily restricted capabilities.
   - Any sensitive actions triggered by restricted admins create an **Approval Request** entity instead of executing immediately.
5. **Running Locally**:
   - Ensure MySQL is running and update `application.properties` credentials.
   - Build & run: `mvn clean install` then `mvn spring-boot:run` (Runs on `http://localhost:8080`)
   - View Swagger API Docs: `http://localhost:8080/swagger-ui.html`

---

## 🚀 Recommended Approach for New Developers

1. **Start with Postman**: Open Postman and import `postman_collection.json`. The collection is pre-configured to save the `{{token}}` variable on Login automatically. This will help you understand all requests and responses quickly.
2. **Review `frontend/src/api.js`**: See exactly what payloads the frontend is sending to the backend.
3. **Check `schema.sql`**: If you want to understand the raw database tables without looking at JPA entities, this file has the DDL scripts.
