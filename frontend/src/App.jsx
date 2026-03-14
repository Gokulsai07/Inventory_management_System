import { Routes, Route, Navigate } from 'react-router-dom'
import { isAuthenticated, getCurrentAdmin } from './api'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import InventoryPage from './pages/InventoryPage'
import EnterStockPage from './pages/EnterStockPage'
import IssuePage from './pages/IssuePage'
import AnalyticsPage from './pages/AnalyticsPage'
import AdminsPage from './pages/AdminsPage'

/**
 * Role → allowed routes mapping (must match Layout.jsx ROLE_PAGES)
 */
const ROLE_ROUTES = {
  FULL_ACCESS:      ['/dashboard', '/inventory', '/stock/enter', '/issues', '/analytics', '/admins'],
  ROLE_ADMIN:       ['/dashboard', '/inventory', '/stock/enter', '/issues', '/analytics', '/admins'],
  INVENTORY_MANAGE: ['/dashboard', '/inventory'],
  STOCK_ENTRY:      ['/dashboard', '/stock/enter'],
  ISSUE_MANAGE:     ['/dashboard', '/issues'],
  VIEW_ONLY:        ['/dashboard', '/analytics'],
}

/**
 * Route guard - redirects to login if not authenticated
 */
const PrivateRoute = ({ children }) => {
  return isAuthenticated() ? children : <Navigate to="/login" replace />;
};

/**
 * Public route - redirects to dashboard if already logged in
 */
const PublicRoute = ({ children }) => {
  return isAuthenticated() ? <Navigate to="/dashboard" replace /> : children;
};

/**
 * Role-based route guard — only renders the page if the admin's role allows it.
 * Redirects to /dashboard if the admin doesn't have access.
 */
const RoleRoute = ({ path, children }) => {
  const admin = getCurrentAdmin()
  // Main admin always has full access
  if (admin?.email === 'admin@lab.com') return children
  const role = admin?.role
  const allowed = ROLE_ROUTES[role] || ['/dashboard']
  return allowed.includes(path) ? children : <Navigate to="/dashboard" replace />
}

/**
 * Main App component defining the routing structure.
 */
function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={
        <PublicRoute>
          <LoginPage />
        </PublicRoute>
      } />

      {/* Protected routes wrapped in Layout (sidebar + header) */}
      <Route path="/" element={
        <PrivateRoute>
          <Layout />
        </PrivateRoute>
      }>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="inventory" element={
          <RoleRoute path="/inventory"><InventoryPage /></RoleRoute>
        } />
        <Route path="stock/enter" element={
          <RoleRoute path="/stock/enter"><EnterStockPage /></RoleRoute>
        } />
        <Route path="issues" element={
          <RoleRoute path="/issues"><IssuePage /></RoleRoute>
        } />
        <Route path="analytics" element={
          <RoleRoute path="/analytics"><AnalyticsPage /></RoleRoute>
        } />
        <Route path="admins" element={
          <RoleRoute path="/admins"><AdminsPage /></RoleRoute>
        } />
      </Route>

      {/* Catch all — send to login if not authenticated, otherwise dashboard */}
      <Route path="*" element={
        isAuthenticated() ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
      } />
    </Routes>
  )
}

export default App
