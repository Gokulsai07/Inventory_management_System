# Lab Asset Management System
A production-ready Lab Asset Management System designed for Engineering Colleges.

## Features
- 🔐 Secure Authentication (JWT-based, per-tab session security)
- 📦 Complete Inventory Management
- 📥 Stock Receiving Module
- 📤 Item Issue/Return Tracking
- 👥 User Management (Students/Faculty) and Admin Approvals Workflow
- 📊 Analytics Dashboard with Charts
- 📱 Fully Responsive UI
- 🎨 Modern, Professional Interface

## Tech Stack
- **Frontend Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Routing**: React Router v6
- **HTTP Client**: Axios (Centralized API routing)
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **Forms**: React Hook Form
- **Date Handling**: date-fns

## Prerequisites
- Node.js (v18 or higher)
- npm
- Backend API Running (Java Spring Boot 3.x, MySQL 8.0+)

## Installation
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
The application will open at `http://localhost:5173`

## Production Build
```bash
npm run build
```
This creates an optimized production build in the `dist` folder.

## Project Structure
```text
frontend/
├── public/
├── src/
│   ├── components/         ← Reusable UI components (Sidebar, Header, Modals, Cards)
│   ├── pages/              
│   │   ├── Login           ← Authentication entry point
│   │   ├── Dashboard       ← Overview with summary cards and alerts
│   │   ├── Inventory       ← CRUD operations for lab items
│   │   ├── Stock           ← Incoming item stock entries
│   │   ├── Issue           ← Issuing and returning items workflow
│   │   ├── Analytics       ← Charts (Most issued, user types, stock trends)
│   │   └── Admins          ← Role management and approvals
│   ├── api.js              ← ⭐ Centralized API routing: ALL backend calls are defined here
│   ├── App.jsx             ← Main Application component
│   └── main.jsx            ← Application entry and React Router configuration
├── index.html              ← Vite entry point
├── package.json            ← Dependencies and scripts
├── tailwind.config.js      ← Tailwind CSS configuration
├── postcss.config.js       ← PostCSS configuration
└── vite.config.js          ← Vite bundler configuration
```

## Default Login Credentials
- **Email**: admin@lab.com
- **Password**: admin123
*(Note: Change these in production!)*

## API Endpoints Required
The frontend expects the following API endpoints from the Spring Boot backend:

### Authentication (Public)
- `POST /api/auth/login` - Login, get JWT
- `POST /api/auth/register` - Register admin

### Inventory (JWT Required)
- `GET /api/items` - Paginated + search
- `GET /api/items/all` - All items (for dropdowns)
- `POST /api/items` - Create item
- `PUT /api/items/{id}` - Update item
- `DELETE /api/items/{id}` - Delete item
- `GET /api/items/low-stock` - Low stock items

### Stock Received (JWT Required)
- `POST /api/stock` - Create entry (multipart)
- `GET /api/stock/recent` - Last 10 entries
- `GET /api/stock` - Paginated entries

### Issue/Return Items (JWT Required)
- `POST /api/issues` - Issue item
- `PUT /api/issues/{id}/return` - Return item
- `GET /api/issues/pending-returns` - Pending returns

### Dashboard & Analytics (JWT Required)
- `GET /api/dashboard/summary` - 5 summary cards
- `GET /api/dashboard/reorder` - Low stock items
- `GET /api/dashboard/pending-returns` - Pending returns
- `GET /api/analytics/most-issued` - Bar chart data
- `GET /api/analytics/user-type` - Pie chart data
- `GET /api/analytics/monthly-stock` - Line chart data
- `GET /api/analytics/export` - CSV download

### Admin Management & Approvals (JWT Required)
- `GET /api/admins` - List all admins
- `POST /api/admins` - Create admin (or send request)
- `DELETE /api/admins/{id}` - Delete admin (or send request)
- `GET /api/approvals/pending` - List pending requests (main admin)
- `PUT /api/approvals/{id}/approve` - Approve request (main admin)
- `PUT /api/approvals/{id}/reject` - Reject request (main admin)

## Features Documentation

### 1. Authentication
- Secure JWT-based authentication
- Tab-isolated session security (`sessionStorage`)
- Email and password validation

### 2. Inventory Management
- View all inventory items
- Add/Edit/Delete items
- Stock status indicators (In Stock/Low Stock/Out of Stock)

### 3. Stock Receiving
- Record incoming stock from suppliers
- Update inventory quantities automatically
- Upload bill/invoice images

### 4. Issue/Return Items
- Issue items to Student/Faculty/HOD/Lab Assistant
- Branch validation for Students/HOD
- Distinguish between "Returnable" and "Non-Returnable" (consumables) items
- Mark items as returned

### 5. Analytics & Dashboard
- Total stock overview
- Low stock alerts
- Most issued items charts
- Monthly stock trends
- Reorder recommendations
- Export history to CSV

### 6. Admin Approval Workflow
- Role-based restrictions (Main Admin vs Inventory/Issue Manager)
- Secondary admins submit "Approval Requests" rather than direct creation/deletion
- Main Admin verification queue

## Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
