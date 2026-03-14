import { useState, useEffect } from 'react'
import {
  Package, Users, AlertTriangle, ArrowLeftRight,
  Activity, RefreshCw, TrendingDown, TrendingUp, History
} from 'lucide-react'
import {
  getDashboardSummaryApi,
  getReorderItemsApi,
  getDashboardPendingReturnsApi,
  getRecentIssuesApi
} from '../api'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

// Stock status badge styling - theme-aware
const stockStatusBadge = (status) => {
  const styles = {
    IN_STOCK:     'badge-in-stock',
    LOW_STOCK:    'badge-low-stock',
    OUT_OF_STOCK: 'badge-out-of-stock',
  }
  return styles[status] || 'badge'
}

// Issue status badge styling
const issueStatusBadge = (status) => {
  if (status === 'RETURNED') return 'badge border bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400 border-green-300 dark:border-green-500/20'
  return 'badge border bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-500/20'
}

/**
 * Dashboard page showing:
 * - 5 summary stat cards
 * - Reorder recommendations table
 * - Pending returns table
 * - Item history table
 */
export default function DashboardPage() {
  const [summary, setSummary] = useState(null)
  const [reorderItems, setReorderItems] = useState([])
  const [pendingReturns, setPendingReturns] = useState([])
  const [itemHistory, setItemHistory] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [summaryData, reorderData, returnsData, historyData] = await Promise.all([
        getDashboardSummaryApi(),
        getReorderItemsApi(),
        getDashboardPendingReturnsApi(),
        getRecentIssuesApi(),
      ])
      setSummary(summaryData)
      setReorderItems(reorderData)
      setPendingReturns(returnsData)
      setItemHistory(historyData)
    } catch {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const statCards = summary ? [
    {
      label: 'Total Stock Units',
      value: summary.totalStockUnits.toLocaleString(),
      icon: Package,
      color: 'indigo',
      iconBg: 'bg-indigo-100 dark:bg-indigo-600/20',
      iconColor: 'text-indigo-600 dark:text-indigo-400',
      trend: '+12% this month',
      trendUp: true,
    },
    {
      label: 'Low Stock Items',
      value: summary.lowStockItems,
      icon: AlertTriangle,
      color: 'yellow',
      iconBg: 'bg-amber-100 dark:bg-yellow-600/20',
      iconColor: 'text-amber-600 dark:text-yellow-400',
      trend: 'Needs attention',
      trendUp: false,
    },
    {
      label: 'Registered Users',
      value: summary.registeredUsers,
      icon: Users,
      color: 'blue',
      iconBg: 'bg-blue-100 dark:bg-blue-600/20',
      iconColor: 'text-blue-600 dark:text-blue-400',
      trend: 'Lab members',
      trendUp: true,
    },
    {
      label: 'Pending Returns',
      value: summary.pendingReturns,
      icon: ArrowLeftRight,
      color: 'purple',
      iconBg: 'bg-purple-100 dark:bg-purple-600/20',
      iconColor: 'text-purple-600 dark:text-purple-400',
      trend: 'Awaiting return',
      trendUp: false,
    },
    {
      label: 'Total Transactions',
      value: summary.totalTransactions.toLocaleString(),
      icon: Activity,
      color: 'green',
      iconBg: 'bg-green-100 dark:bg-green-600/20',
      iconColor: 'text-green-600 dark:text-green-400',
      trend: 'All time',
      trendUp: true,
    },
  ] : []

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center space-y-3">
          <RefreshCw size={32} className="animate-spin text-indigo-500 dark:text-indigo-400 mx-auto" />
          <p className="text-slate-500 dark:text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Real-time overview of your lab inventory</p>
        </div>
        <button onClick={fetchData} className="btn-secondary text-sm">
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="stat-card hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
              <div className={`stat-icon ${card.iconBg} flex-shrink-0`}>
                <Icon size={22} className={card.iconColor} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-500 dark:text-slate-400 text-xs font-medium truncate">{card.label}</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{card.value}</p>
                <div className="flex items-center gap-1 mt-1">
                  {card.trendUp
                    ? <TrendingUp size={11} className="text-green-600 dark:text-green-400" />
                    : <TrendingDown size={11} className="text-amber-600 dark:text-yellow-400" />
                  }
                  <p className={`text-xs ${card.trendUp ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-yellow-400'}`}>
                    {card.trend}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Bottom Tables Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Reorder Recommendations */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-slate-900 dark:text-slate-100 font-semibold flex items-center gap-2">
                <AlertTriangle size={16} className="text-amber-600 dark:text-yellow-400" />
                Reorder Recommendations
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">Items at or below minimum threshold</p>
            </div>
            <span className="badge-low-stock">
              {reorderItems.length} items
            </span>
          </div>
          {reorderItems.length === 0 ? (
            <div className="text-center py-10 text-slate-500 dark:text-slate-400">
              <Package size={32} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">All items are well stocked!</p>
            </div>
          ) : (
            <div className="table-container rounded-none border-0">
              <table className="table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Code</th>
                    <th>Stock</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reorderItems.map(item => (
                    <tr key={item.id}>
                      <td className="font-medium text-slate-700 dark:text-slate-200">{item.name}</td>
                      <td className="font-mono text-xs text-slate-500 dark:text-slate-400">{item.code}</td>
                      <td>
                        <span className="text-slate-900 dark:text-white font-semibold">{item.quantity}</span>
                        <span className="text-slate-500 dark:text-slate-400 text-xs"> / {item.threshold}</span>
                      </td>
                      <td>
                        <span className={stockStatusBadge(item.stockStatus)}>
                          {item.stockStatus?.replace('_', ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pending Returns */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-slate-900 dark:text-slate-100 font-semibold flex items-center gap-2">
                <ArrowLeftRight size={16} className="text-purple-600 dark:text-purple-400" />
                Pending Returns
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">RETURNABLE items not yet returned</p>
            </div>
            <span className="badge border bg-purple-100 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-300 dark:border-purple-500/20">
              {pendingReturns.length} pending
            </span>
          </div>
          {pendingReturns.length === 0 ? (
            <div className="text-center py-10 text-slate-500 dark:text-slate-400">
              <ArrowLeftRight size={32} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">No pending returns!</p>
            </div>
          ) : (
            <div className="table-container rounded-none border-0">
              <table className="table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>User</th>
                    <th>Qty</th>
                    <th>Issued</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingReturns.slice(0, 8).map(record => (
                    <tr key={record.id}>
                      <td className="font-medium text-slate-700 dark:text-slate-200 max-w-[120px] truncate">{record.itemName}</td>
                      <td className="text-slate-500 dark:text-slate-400 text-xs">
                        <div>{record.userName}</div>
                        <div className="font-mono text-slate-500 dark:text-slate-400">{record.userIdNumber}</div>
                      </td>
                      <td className="font-semibold text-slate-900 dark:text-white">{record.quantity}</td>
                      <td className="text-slate-500 dark:text-slate-400 text-xs">
                        {record.issueDate ? format(new Date(record.issueDate), 'dd MMM') : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Item History - Full Width */}
      <div className="card">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-slate-900 dark:text-slate-100 font-semibold flex items-center gap-2">
              <History size={16} className="text-cyan-600 dark:text-cyan-400" />
              Item History
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">Recent issue and return transactions</p>
          </div>
          <span className="badge border bg-cyan-100 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-300 dark:border-cyan-500/20">
            {itemHistory.length} recent
          </span>
        </div>
        {itemHistory.length === 0 ? (
          <div className="text-center py-10 text-slate-500 dark:text-slate-400">
            <History size={32} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm">No transactions yet!</p>
          </div>
        ) : (
          <div className="table-container rounded-none border-0">
            <table className="table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Code</th>
                  <th>User</th>
                  <th>Qty</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Issued By</th>
                  <th>Issue Date</th>
                  <th>Return Date</th>
                </tr>
              </thead>
              <tbody>
                {itemHistory.map(record => (
                  <tr key={record.id}>
                    <td className="font-medium text-slate-700 dark:text-slate-200">{record.itemName}</td>
                    <td className="font-mono text-xs text-slate-500 dark:text-slate-400">{record.itemCode}</td>
                    <td className="text-slate-500 dark:text-slate-400 text-xs">
                      <div className="font-medium text-slate-700 dark:text-slate-300">{record.userName}</div>
                      <div className="font-mono">{record.userIdNumber}</div>
                    </td>
                    <td className="font-semibold text-slate-900 dark:text-white">{record.quantity}</td>
                    <td>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        record.returnType === 'RETURNABLE'
                          ? 'bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400'
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                      }`}>
                        {record.returnType === 'RETURNABLE' ? 'Returnable' : 'Non-Returnable'}
                      </span>
                    </td>
                    <td>
                      <span className={issueStatusBadge(record.status)}>
                        {record.status}
                      </span>
                    </td>
                    <td className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                      {record.performedBy || '—'}
                    </td>
                    <td className="text-slate-500 dark:text-slate-400 text-xs">
                      {record.issueDate ? format(new Date(record.issueDate), 'dd MMM yyyy') : '-'}
                    </td>
                    <td className="text-slate-500 dark:text-slate-400 text-xs">
                      {record.returnDate ? format(new Date(record.returnDate), 'dd MMM yyyy') : (
                        record.returnType === 'RETURNABLE' && record.status === 'ISSUED'
                          ? <span className="text-amber-500 dark:text-amber-400 italic">Pending</span>
                          : <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
