import { useState, useEffect } from 'react'
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { BarChart3, Download, RefreshCw, Loader2, TrendingUp, Users, Package } from 'lucide-react'
import {
  getMostIssuedItemsApi, getUsageByUserTypeApi,
  getMonthlyStockApi, exportCsvApi
} from '../api'
import toast from 'react-hot-toast'

// Month names for line chart
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Color palettes
const BAR_COLOR = '#6366f1'
const PIE_COLORS = ['#6366f1', '#22d3ee', '#f59e0b', '#10b981', '#ef4444', '#a78bfa', '#ec4899']
const LINE_COLOR = '#22d3ee'

// Chart colors - theme aware
const CHART_GRID_LIGHT = '#e2e8f0'
const CHART_GRID_DARK = '#1e293b'
const CHART_TICK_LIGHT = '#475569'
const CHART_TICK_DARK = '#94a3b8'

// Custom tooltip for recharts
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm shadow-xl">
      <p className="text-slate-700 dark:text-slate-300 font-medium mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>
      ))}
    </div>
  )
}

/**
 * Analytics page with 3 charts + CSV export.
 * Charts use Recharts library.
 */
export default function AnalyticsPage() {
  const isDark = true
  const [mostIssued, setMostIssued] = useState([])
  const [userTypeData, setUserTypeData] = useState([])
  const [monthlyStock, setMonthlyStock] = useState([])
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [issued, userType, monthly] = await Promise.all([
        getMostIssuedItemsApi(),
        getUsageByUserTypeApi(),
        getMonthlyStockApi(),
      ])

      // Transform data for charts
      setMostIssued(issued.map(d => ({
        name: d.itemName?.length > 15 ? d.itemName.substring(0, 15) + '...' : d.itemName,
        fullName: d.itemName,
        total: d.totalIssued,
      })))

      setUserTypeData(userType.map(d => ({
        name: d.userType?.replace('_', ' '),
        value: d.count,
      })))

      // Fill in all 12 months (0 for missing months)
      const monthlyMap = {}
      monthly.forEach(d => { monthlyMap[d.month] = d.totalReceived })
      const fullMonthly = Array.from({ length: 12 }, (_, i) => ({
        month: MONTH_NAMES[i],
        received: monthlyMap[i + 1] || 0,
      }))
      setMonthlyStock(fullMonthly)
    } catch {
      toast.error('Failed to load analytics data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAll() }, [])

  const handleExport = async () => {
    setExporting(true)
    try {
      await exportCsvApi()
      toast.success('CSV exported successfully!')
    } catch {
      toast.error('Export failed')
    } finally {
      setExporting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center space-y-3">
          <Loader2 size={32} className="animate-spin text-indigo-500 dark:text-indigo-400 mx-auto" />
          <p className="text-slate-500 dark:text-slate-400">Loading analytics...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="page-header mb-0">
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Visualize lab usage patterns and stock trends</p>
        </div>
        <div className="flex gap-3">
          <button onClick={fetchAll} className="btn-secondary text-sm">
            <RefreshCw size={15} />
            Refresh
          </button>
          <button onClick={handleExport} disabled={exporting} className="btn-primary text-sm">
            {exporting ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
            Export CSV
          </button>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* === BAR CHART: Most Issued Items === */}
        <div className="card p-5 xl:col-span-2">
          <div className="flex items-center gap-3 mb-5">
            <div className="bg-indigo-100 dark:bg-indigo-600/20 p-2 rounded-lg">
              <Package size={16} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h3 className="text-slate-900 dark:text-white font-semibold">Most Issued Items</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs">Top 10 items by total quantity issued</p>
            </div>
          </div>

          {mostIssued.length === 0 ? (
            <div className="text-center py-12 text-slate-500 dark:text-slate-400">
              <BarChart3 size={32} className="mx-auto mb-2 opacity-30" />
              <p>No issue data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={mostIssued} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? CHART_GRID_DARK : CHART_GRID_LIGHT} vertical={false} />
                <XAxis dataKey="name" tick={{ fill: isDark ? CHART_TICK_DARK : CHART_TICK_LIGHT, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: isDark ? '#64748b' : '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="total" name="Total Issued" fill={BAR_COLOR} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* === PIE CHART: Usage by User Type === */}
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="bg-cyan-100 dark:bg-cyan-600/20 p-2 rounded-lg">
              <Users size={16} className="text-cyan-600 dark:text-cyan-400" />
            </div>
            <div>
              <h3 className="text-slate-900 dark:text-white font-semibold">Usage by User Type</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs">Distribution of issues across user categories</p>
            </div>
          </div>

          {userTypeData.length === 0 ? (
            <div className="text-center py-12 text-slate-500 dark:text-slate-400">
              <p>No data yet</p>
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={userTypeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {userTypeData.map((entry, index) => (
                      <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              {/* Legend */}
              <div className="flex flex-wrap gap-2 justify-center mt-2">
                {userTypeData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}></div>
                    {d.name} ({d.value})
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* === LINE CHART: Monthly Stock Received === */}
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="bg-emerald-100 dark:bg-emerald-600/20 p-2 rounded-lg">
              <TrendingUp size={16} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3 className="text-slate-900 dark:text-white font-semibold">Monthly Stock Received</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs">Total units received each month this year</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyStock} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? CHART_GRID_DARK : CHART_GRID_LIGHT} vertical={false} />
              <XAxis dataKey="month" tick={{ fill: isDark ? CHART_TICK_DARK : CHART_TICK_LIGHT, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: isDark ? '#64748b' : '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="received"
                name="Units Received"
                stroke={LINE_COLOR}
                strokeWidth={2.5}
                dot={{ fill: LINE_COLOR, r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Export Info Banner */}
      <div className="card p-4 flex items-center gap-4 border-emerald-200 dark:border-emerald-500/20 bg-emerald-50 dark:bg-emerald-500/5">
        <div className="bg-emerald-100 dark:bg-emerald-600/20 p-3 rounded-xl">
          <Download size={20} className="text-emerald-600 dark:text-emerald-400" />
        </div>
        <div className="flex-1">
          <p className="text-slate-700 dark:text-slate-200 font-medium text-sm">Export Issue Records</p>
          <p className="text-slate-500 dark:text-slate-400 text-xs">Download complete CSV with all issue/return history, timestamps, and user details</p>
        </div>
        <button onClick={handleExport} disabled={exporting} className="btn-primary text-sm flex-shrink-0">
          {exporting ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
          {exporting ? 'Exporting...' : 'Download CSV'}
        </button>
      </div>
    </div>
  )
}
