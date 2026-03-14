import { useState, useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, PackagePlus, ArrowLeftRight,
  BarChart3, LogOut, Menu, X, FlaskConical, ChevronRight,
  Sun, Moon, Shield
} from 'lucide-react'
import { logoutApi, getCurrentAdmin } from '../api'
import toast from 'react-hot-toast'

/**
 * Main layout wrapper with sidebar navigation.
 * Sidebar shows nav links; Outlet renders the current page.
 * Includes a light/dark theme toggle in the header.
 */

const ALL_NAV_ITEMS = [
  { to: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard',      desc: 'Overview & stats' },
  { to: '/inventory',   icon: Package,          label: 'Inventory',      desc: 'Manage items' },
  { to: '/stock/enter', icon: PackagePlus,       label: 'Enter Stock',    desc: 'Add stock' },
  { to: '/issues',      icon: ArrowLeftRight,    label: 'Issue / Return', desc: 'Track items' },
  { to: '/analytics',   icon: BarChart3,         label: 'Analytics',      desc: 'Reports & charts' },
  { to: '/admins',      icon: Shield,            label: 'Access Mgmt',    desc: 'Manage admins' },
]

/**
 * Role → allowed page paths mapping.
 * FULL_ACCESS / ROLE_ADMIN / main admin → everything
 * INVENTORY_MANAGE → Dashboard + Inventory
 * STOCK_ENTRY → Dashboard + Enter Stock
 * ISSUE_MANAGE → Dashboard + Issue/Return
 * VIEW_ONLY → Dashboard + Analytics
 */
const ROLE_PAGES = {
  FULL_ACCESS:      ['/dashboard', '/inventory', '/stock/enter', '/issues', '/analytics', '/admins'],
  ROLE_ADMIN:       ['/dashboard', '/inventory', '/stock/enter', '/issues', '/analytics', '/admins'],
  INVENTORY_MANAGE: ['/dashboard', '/inventory'],
  STOCK_ENTRY:      ['/dashboard', '/stock/enter'],
  ISSUE_MANAGE:     ['/dashboard', '/issues'],
  VIEW_ONLY:        ['/dashboard', '/analytics'],
}

const getNavItems = (admin) => {
  const role = admin?.role
  // Main admin always gets full access
  if (admin?.email === 'admin@lab.com') return ALL_NAV_ITEMS
  const allowedPaths = ROLE_PAGES[role] || ['/dashboard']
  return ALL_NAV_ITEMS.filter(item => allowedPaths.includes(item.to))
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const navigate = useNavigate()
  const admin = getCurrentAdmin()

  // Theme state — read from localStorage, default to 'dark'
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark'
  })

  // Apply theme class to <html> on mount and whenever theme changes
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  const handleLogout = () => {
    logoutApi()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-950 overflow-hidden">
      {/* ===== SIDEBAR ===== */}
      <aside
        className={`
          flex flex-col sidebar-gradient border-r border-slate-200 dark:border-slate-800
          transition-all duration-300 ease-in-out flex-shrink-0
          ${sidebarOpen ? 'w-64' : 'w-16'}
        `}
      >
        {/* Logo / Brand */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-200 dark:border-slate-800">
          <div className="w-9 h-9 rounded-xl flex-shrink-0 overflow-hidden bg-white">
            <img src="/assets/svcet logo.jpg" alt="SVCET Logo" className="w-full h-full object-contain" />
          </div>
          {sidebarOpen && (
            <div className="animate-fade-in overflow-hidden">
              <p className="font-bold text-slate-800 dark:text-white text-sm leading-tight">Lab Asset</p>
              <p className="text-indigo-600 dark:text-indigo-400 text-xs">Manager</p>
            </div>
          )}
          {/* Toggle button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="ml-auto text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors flex-shrink-0"
          >
            {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2 space-y-1">
          {getNavItems(admin).map(({ to, icon: Icon, label, desc }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group
                ${isActive
                  ? 'bg-indigo-100 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800/60'
                }
              `}
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={`flex-shrink-0 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : ''}`} />
                  {sidebarOpen && (
                    <div className="animate-fade-in min-w-0">
                      <p className="text-sm font-medium leading-tight truncate">{label}</p>
                      <p className="text-xs text-slate-500 truncate">{desc}</p>
                    </div>
                  )}
                  {sidebarOpen && isActive && (
                    <ChevronRight size={14} className="ml-auto text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Admin Profile + Logout */}
        <div className="border-t border-slate-200 dark:border-slate-800 p-3">
          <div className={`flex items-center gap-3 ${!sidebarOpen ? 'justify-center' : ''}`}>
            {/* Avatar */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 text-white text-sm font-bold">
              {admin?.name?.charAt(0) || 'A'}
            </div>
            {sidebarOpen && (
              <div className="animate-fade-in flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{admin?.name || 'Admin'}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{admin?.email}</p>
              </div>
            )}
            {sidebarOpen && (
              <button
                onClick={handleLogout}
                className="text-slate-500 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-colors p-1 rounded"
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
          {!sidebarOpen && (
            <button
              onClick={handleLogout}
              className="w-full mt-2 flex justify-center text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-colors p-1"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </aside>

      {/* ===== MAIN CONTENT AREA ===== */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header Bar */}
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Welcome back,</p>
            <h2 className="text-slate-900 dark:text-white font-semibold">{admin?.name || 'Administrator'}</h2>
          </div>
          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-300 group"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? (
                <Sun size={18} className="text-amber-500 group-hover:rotate-45 transition-transform duration-300" />
              ) : (
                <Moon size={18} className="text-indigo-600 group-hover:-rotate-12 transition-transform duration-300" />
              )}
            </button>

            <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 text-xs px-3 py-1.5 rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 dark:bg-green-400 animate-pulse"></div>
              System Online
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
