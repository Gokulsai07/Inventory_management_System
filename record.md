# FINAL YEAR PROJECT REPORT
# LAB ASSET MANAGEMENT SYSTEM

---

## 1. ABSTRACT

The **Lab Asset Management System** is a comprehensive, full-stack web application designed to streamline the tracking, distribution, and management of laboratory equipment and consumables within an educational institution. The system addresses the inefficiencies of manual record-keeping by providing a digital platform where administrators can manage inventory, process stock entries, and track item issues and returns in real-time. 

By implementing strict role-based access control (RBAC), the system ensures security and accountability, allowing precise tracking of which student or faculty member possesses a specific item, the purpose of use, and the expected return date. Furthermore, the application provides detailed analytics, low-stock alerts, and approval workflows, enabling proactive inventory management and preventing unauthorized asset allocations. The digital transformation of this process minimizes asset loss, reduces administrative overhead, and optimizes resource utilization across various departments.

---

## 2. INTRODUCTION

Managing laboratory assets in a college or university environment is a critical but often tedious task. Traditional methods relying on paper ledgers, logbooks, or basic decentralized spreadsheets are prone to human error, loss of data, and lack real-time visibility. When multiple labs operate simultaneously, tracking the movement of expensive equipment (like oscilloscopes or microscopes) or fast-moving consumables (like chemicals or electronic components) becomes highly chaotic.

The Lab Asset Management System digitizes this entire workflow. It provides an intuitive, web-based interface for lab assistants, faculty, and administrators to seamlessly manage the life cycle of lab assets—from procurement and initial cataloging to issuance, and eventual return or consumption. This system is designed to be highly scalable, secure, and user-friendly, bridging the gap between physical asset tracking and digital convenience.

---

## 3. OBJECTIVES

The primary objective of this project is to develop an automated, centralized, and secure system for managing laboratory resources. Specific objectives include:

1. **Centralized Inventory Management**: Maintain a single, accurate digital repository of all laboratory assets, categorized systematically by type, department, and returnability status.
2. **End-to-End Traceability**: Track the complete lifecycle and movement of assets by recording the issuer, recipient, timestamps, and specific branch/department for every transaction.
3. **Automated Alerts & Monitoring**: Proactively notify management when stock levels of critical items fall below predefined thresholds, preventing operational bottlenecks.
4. **Role-Based Access Control (RBAC)**: Ensure strict security by limiting functional access based on user roles (e.g., Main Admin, Issue Manager, View Only), preventing unauthorized modifications to the master inventory.
5. **Data Analytics & Reporting**: Provide graphical insights into asset utilization rates, user borrowing patterns, and historical stock trends to aid in budget allocation and procurement planning.
6. **Robust Approval Workflows**: Implement a secondary authorization layer where sensitive actions (like adding new administrative users) require explicit approval from the Main Administrator.

---

## 4. LITERATURE REVIEW & EXISTING SYSTEM

### 4.1 Existing System Disadvantages
Many institutions currently rely on manual logbooks or disconnected Excel sheets. The drawbacks include:
- **High Error Rate**: Manual entries are prone to typos, illegible handwriting, and missing data.
- **Time-Consuming Audits**: Calculating current stock levels requires physical counting and manual subtraction of issued items.
- **Lack of Accountability**: It is difficult to trace who lost or damaged an item when records span across multiple physical books.
- **No Predictive Alerts**: Administrators only realize an item is out of stock when someone physically requests it and the shelf is empty.
- **Security Risks**: Physical logbooks can be easily altered, damaged, or misplaced.

### 4.2 Proposed System Advantages
The newly developed system overcomes these issues by providing:
- **Instant Search & Filtering**: Locate any item or user transaction within seconds.
- **Real-Time Automated Tracking**: The system calculates current stock dynamically based on total entries minus active issues.
- **Data Integrity**: Enforced validation rules prevent issuing items that are out of stock or accepting returns for consumable goods.
- **High Security**: JWT-based authentication layered with strict session management ensures only authorized personnel can access the system.

---

## 5. SYSTEM ARCHITECTURE

The application implements a modern **3-Tier Architecture**, ensuring clear separation of concerns, scalability, and maintainability.

1. **Presentation Layer (Frontend / Client-Side)**: 
   - Developed as a Single Page Application (SPA) using React.js.
   - Responsible for rendering the user interface, handling client-side routing, form validation, and communicating with the backend via RESTful API calls.
2. **Application Layer (Backend / Server-Side)**: 
   - Developed using Spring Boot (Java).
   - Serves as the core engine that processes business logic, enforces security protocols, handles data formatting via Data Transfer Objects (DTOs), and acts as the bridge between the frontend and the database.
3. **Data Access Layer (Database)**: 
   - Utilizing MySQL Server.
   - Responsible for securely storing, retrieving, and updating structured relational data, ensuring ACID (Atomicity, Consistency, Isolation, Durability) properties.

---

## 6. TECHNOLOGIES IMPLEMENTED

### 6.1 Frontend Technologies
- **React 18**: The core library for building the interactive user interface using functional components and hooks.
- **Vite**: A next-generation frontend tooling build system that provides an extremely fast development environment and optimized production builds.
- **Tailwind CSS**: A utility-first CSS framework used to create a highly responsive, customized, and modern UI without writing custom CSS files.
- **React Router v6**: Manages dynamic client-side routing and navigation without page reloads.
- **Axios**: A promise-based HTTP client used to seamlessly communicate with the Spring Boot backend APIs and manage authentication headers.
- **Recharts**: A composable charting library used to generate the interactive analytics graphs on the dashboard.
- **React Hook Form**: Handles complex form states and client-side validation efficiently.

### 6.2 Backend Technologies
- **Spring Boot 3.2.0 (Java 17)**: The foundation framework that provides auto-configuration and rapid development capabilities for Java applications.
- **Spring Security & JWT**: Handles authentication (verifying user identity) and authorization (verifying user permissions) using highly secure JSON Web Tokens.
- **Spring Data JPA**: Simplifies database interactions by providing an abstraction layer over Hibernate, allowing for database manipulation using Java interfaces rather than raw SQL queries.
- **JSR-380 (Hibernate Validator)**: Enforces strict backend validation rules on incoming data payloads.
- **Springdoc OpenAPI (Swagger UI)**: Automatically generates and provides an interactive web interface for backend API documentation and testing.

### 6.3 Database & Tools
- **MySQL 8.0+**: A robust relational database management system.
- **Maven**: The primary build automation and dependency management tool for the backend Java project.
- **Postman**: Used extensively for backend API testing and payload verification during development.

---

## 7. DETAILED MODULE DESCRIPTION

### 7.1 Authentication & Security Module
- **JWT Implementation**: Upon successful login, the server issues a JWT. The frontend stores this in `sessionStorage` (ensuring the session dies when the browser tab closes) and attaches it to all subsequent API requests as a Bearer token.
- **Global Exception Handling**: Custom backend exceptions (`@RestControllerAdvice`) catch unauthorized access attempts and return standardized error messages instead of system stack traces.

### 7.2 Core Inventory Management Module
- **Item Cataloging**: Allows authorized users to add new items into the system. Items are defined by their Name, Category (Electronics, Chemicals, Mechanical, etc.), and Returnability status.
- **Threshold Warnings**: A customizable 'Low Stock Threshold' integer can be set per item.
- **Dynamic Calculation**: The 'Available Quantity' is not manually typed; it is dynamically aggregated based on stock additions minus current active issues.

### 7.3 Stock Entry Module (Procurement)
- Used when the lab receives new shipments or purchases.
- Captures details such as the Supplier Name, Invoice details, Date of Entry, and the Quantity received.
- Actions in this module permanently increment the total lifetime stock of an item.

### 7.4 Transaction Module (Issues & Returns)
- **Issuing Engine**: When a student or faculty requests an item, the admin records the transaction. The system instantly verifies if the requested quantity is available. If approved, the available stock decreases.
- **Branch/Department Binding**: Transactions require specifying the branch (e.g., Computer Science, Electrical) to track which department consumes the most resources.
- **Return Engine**: For items marked as 'Returnable', the system maintains a 'Pending Returns' list. Once an item is returned, the system marks the transaction as 'Returned' and replenishes the available stock count. Non-returnable items (consumables) bypass the return workflow entirely.

### 7.5 Dashboard & Analytics Module
- **Summary Cards**: Provides instant metrics: Total Inventory Items, Total Pending Returns, Low Stock Alerts, and Recent Activity logs.
- **Data Visualization**:
  - *Bar Charts*: Displays the "Top 5 Most Issued Items".
  - *Pie Charts*: Breaks down asset borrowing by User Type (Student vs. Faculty vs. Assistant).
  - *Line Graphs*: Tracks incoming stock procurement volume over the last 6 months.
- **Data Export**: Integrates Apache Commons CSV on the backend to allow administrators to download full transaction histories as Excel-compatible CSV files.

### 7.6 Administrative Approval Workflow Module
- Enhances security by enforcing a Maker-Checker system.
- If a standard administrator attempts to create a new user account or delete an existing one, the action is suspended.
- Instead, an "Approval Request" is generated. The Main Administrator reviews these requests in a dedicated panel and can click "Approve" (executing the action) or "Reject".

---

## 8. SYSTEM REQUIREMENTS OVERVIEW

### 8.1 Hardware Requirements
- **Server Environment**: Minimum Dual-Core Processor (2.0 GHz+), 4GB RAM (8GB Recommended), 50GB allocated storage.
- **Client Environment**: Standard computing device (PC, Laptop, Tablet) with a minimum 2GB RAM and an HD display.

### 8.2 Software Requirements
- **Server Environment**: Windows/Linux OS, Java Development Kit (JDK) 17+, Maven 3.8+, MySQL Server 8.0+.
- **Client Environment**: Any modern, HTML5-compliant web browser (Google Chrome, Mozilla Firefox, Microsoft Edge, Safari).

---

## 9. DESIGN IMPLEMENTATION DETAILS

### 9.1 Database Schema Overview (Key Entities)
- **`User` Table**: Primary Key (`id`), Fields (`name`, `email`, `password_hash`, `role`, `created_at`).
- **`InventoryItem` Table**: Primary Key (`id`), Fields (`name`, `category`, `total_quantity`, `current_quantity`, `threshold`, `returnable_flag`).
- **`StockEntry` Table**: Primary Key (`id`), Foreign Key (`item_id`), Fields (`supplier`, `quantity_added`, `entry_date`).
- **`IssueTransaction` Table**: Primary Key (`id`), Foreign Key (`item_id`), Fields (`issued_to_name`, `entity_type` [Student/Faculty], `branch`, `issue_date`, `return_date`, `status` [Pending/Returned/Consumed]).
- **`ApprovalRequest` Table**: Tracks sensitive actions awaiting Main Admin approval.

### 9.2 strict Coding Constraints Adhered To
Throughout development, strict best practices were followed:
- **No Lombok**: To demonstrate deep understanding of Java POJOs, all getters, setters, and constructors were explicitly written.
- **Constructor Injection**: All Spring dependencies were injected via constructors rather than `@Autowired` fields for better testability and immutability.
- **DTO Isolation**: Database entities were completely isolated from the Rest Controllers. Dedicated Request and Response DTOs were utilized for all network payloads to prevent over-posting vulnerabilities.

---

## 10. FUTURE ENHANCEMENTS & SCOPE

While the current system fulfills all core requirements, the architecture allows for significant future expansion:
1. **Barcode/QR Code Integration**: Generating printable QR codes for each inventory item to allow quick scanning via mobile devices during the issuance process.
2. **Email Server Integration (SMTP)**: Automatically dispatching reminder emails to students whose returnable items are overdue.
3. **Mobile Application**: Developing a React Native application to give lab assistants on-the-go access to the system.
4. **Maintenance Tracking**: Adding a module specifically for tracking items that are sent out for repair or calibration.

---

## 11. CONCLUSION

The Lab Asset Management System successfully modernizes the tracking, distribution, and auditing of educational laboratory equipment. By bridging the gap between physical asset tracking and digital convenience, it eliminates the inefficiencies of paper-based systems. It significantly reduces administrative overhead, minimizes asset loss through rigorous traceability, and provides actionable data-driven insights into resource utilization. The robust, scalable architecture built on Spring Boot and React ensures the system is secure, performant, and ready for immediate deployment and future expansion in a real-world collegiate setting.

---
