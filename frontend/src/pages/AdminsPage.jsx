import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import {
  Shield, UserPlus, Trash2, Loader2, Users,
  Mail, Lock, User, Clock, KeyRound, CheckCircle2, XCircle, Bell
} from 'lucide-react'
import {
  getAdminsApi, createAdminApi, deleteAdminApi, getCurrentAdmin,
  getPendingApprovalsApi, approveRequestApi, rejectRequestApi
} from '../api'
import { ConfirmModal, useConfirmModal } from '../components/ConfirmModal'
import toast from 'react-hot-toast'

import { format } from 'date-fns'

/** Available roles with labels and colors */
const ROLES = [
  { value: 'FULL_ACCESS',       label: 'Full Access',       desc: 'Complete access to all features',   color: 'text-green-600 dark:text-green-400',  bg: 'bg-green-100 dark:bg-green-500/10 border-green-300 dark:border-green-500/20' },
  { value: 'INVENTORY_MANAGE',  label: 'Inventory Manager', desc: 'Manage items, add/edit/delete',     color: 'text-blue-600 dark:text-blue-400',    bg: 'bg-blue-100 dark:bg-blue-500/10 border-blue-300 dark:border-blue-500/20' },
  { value: 'STOCK_ENTRY',       label: 'Stock Entry',       desc: 'Can enter stock entries only',      color: 'text-amber-600 dark:text-amber-400',  bg: 'bg-amber-100 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/20' },
  { value: 'ISSUE_MANAGE',      label: 'Issue Manager',     desc: 'Issue and return items',            color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-100 dark:bg-purple-500/10 border-purple-300 dark:border-purple-500/20' },
  { value: 'VIEW_ONLY',         label: 'View Only',         desc: 'Can only view dashboard & reports', color: 'text-slate-600 dark:text-slate-400',  bg: 'bg-slate-100 dark:bg-slate-700 border-slate-300 dark:border-slate-600' },
]

const getRoleConfig = (roleValue) => {
  return ROLES.find(r => r.value === roleValue) || ROLES[0]
}

const MAIN_ADMIN_EMAIL = 'admin@lab.com'

export default function AdminsPage() {
  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [pendingApprovals, setPendingApprovals] = useState([])
  const currentAdmin = getCurrentAdmin()
  const isMainAdmin = currentAdmin?.email === MAIN_ADMIN_EMAIL
  const currentAdminData = admins.find(a => a.email === currentAdmin?.email)
  const isFullAccess = currentAdminData?.role === 'FULL_ACCESS' || currentAdminData?.role === 'ROLE_ADMIN' || isMainAdmin
  const { modalProps, confirm } = useConfirmModal()

  const fetchAdmins = async () => {
    setLoading(true)
    try {
      const data = await getAdminsApi()
      setAdmins(data)
    } catch {
      toast.error('Failed to load admin accounts')
    } finally {
      setLoading(false)
    }
  }

  const fetchApprovals = async () => {
    if (!isMainAdmin) return
    try {
      const data = await getPendingApprovalsApi()
      setPendingApprovals(data)
    } catch { /* silently fail if not main admin */ }
  }

  useEffect(() => { fetchAdmins(); fetchApprovals() }, [])

  const handleDelete = async (admin) => {
    if (admin.email === MAIN_ADMIN_EMAIL) {
      toast.error("The main admin account cannot be deleted")
      return
    }
    if (admin.email === currentAdmin?.email) {
      toast.error("You cannot delete your own account")
      return
    }
    if (!isFullAccess) {
      toast.error("Only Full Access admins can remove employees. Contact the main admin.")
      return
    }

    const confirmMsg = isMainAdmin
      ? `Are you sure you want to remove access for "${admin.name}"?`
      : `This will send a request to the main admin to remove "${admin.name}". Continue?`

    const confirmed = await confirm({
      title: 'Remove Access',
      message: confirmMsg,
      confirmLabel: isMainAdmin ? 'Remove' : 'Send Request',
      confirmColor: 'red',
    })
    if (!confirmed) return

    try {
      const res = await deleteAdminApi(admin.id)
      toast.success(res.message)
      fetchAdmins()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed')
    }
  }

  const handleApprove = async (id) => {
    const confirmed = await confirm({
      title: 'Approve Request',
      message: 'Are you sure you want to approve this request? This action will take effect immediately.',
      confirmLabel: 'Approve',
      confirmColor: 'green',
    })
    if (!confirmed) return
    try {
      await approveRequestApi(id)
      toast.success('Request approved!')
      fetchAdmins()
      fetchApprovals()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Approval failed')
    }
  }

  const handleReject = async (id) => {
    const confirmed = await confirm({
      title: 'Reject Request',
      message: 'Are you sure you want to reject this request? The requesting admin will be notified.',
      confirmLabel: 'Reject',
      confirmColor: 'red',
    })
    if (!confirmed) return
    try {
      await rejectRequestApi(id)
      toast.success('Request rejected')
      fetchApprovals()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rejection failed')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Themed Confirm Modal */}
      <ConfirmModal {...modalProps} />
      {/* Page Header */}
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Access Management</h1>
          <p className="page-subtitle">Manage admin accounts and employee access</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          <UserPlus size={16} />
          {showForm ? 'Cancel' : 'Add New Admin'}
        </button>
      </div>

      {/* Create New Admin Form */}
      {showForm && (
        <CreateAdminForm
          isMainAdmin={isMainAdmin}
          onCreated={() => { setShowForm(false); fetchAdmins(); fetchApprovals() }}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Pending Approvals — Only visible to main admin */}
      {isMainAdmin && pendingApprovals.length > 0 && (
        <div className="card border-amber-300 dark:border-amber-500/30">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-amber-200 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-500/5 rounded-t-xl">
            <Bell size={16} className="text-amber-500" />
            <h3 className="font-semibold text-amber-700 dark:text-amber-400">
              Pending Approval Requests ({pendingApprovals.length})
            </h3>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {pendingApprovals.map(req => (
              <div key={req.id} className="px-5 py-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      req.requestType === 'ADD_ADMIN'
                        ? 'bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400'
                        : 'bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400'
                    }`}>
                      {req.requestType === 'ADD_ADMIN' ? '+ Add Admin' : '✕ Delete Admin'}
                    </span>
                    <span className="text-xs text-slate-400">
                      requested by <span className="font-medium text-slate-600 dark:text-slate-300">{req.requestedBy}</span>
                    </span>
                  </div>
                  {req.requestType === 'ADD_ADMIN' ? (
                    <p className="text-sm text-slate-700 dark:text-slate-200">
                      Add <strong>{req.newAdminName}</strong> ({req.newAdminEmail}) as <span className="text-indigo-500">{getRoleConfig(req.newAdminRole).label}</span>
                    </p>
                  ) : (
                    <p className="text-sm text-slate-700 dark:text-slate-200">
                      Remove <strong>{req.targetAdminName}</strong> ({req.targetAdminEmail})
                    </p>
                  )}
                  <p className="text-xs text-slate-400 mt-1">
                    {req.createdAt ? format(new Date(req.createdAt), 'dd MMM yyyy, hh:mm a') : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleApprove(req.id)}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-500/20 transition-colors"
                  >
                    <CheckCircle2 size={14} /> Approve
                  </button>
                  <button
                    onClick={() => handleReject(req.id)}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-500/20 transition-colors"
                  >
                    <XCircle size={14} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Admin List */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 size={28} className="animate-spin text-indigo-500" />
        </div>
      ) : admins.length === 0 ? (
        <div className="card p-10 text-center">
          <Users size={40} className="mx-auto mb-3 text-slate-400 opacity-40" />
          <p className="text-slate-500 dark:text-slate-400">No admin accounts found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {admins.map(admin => {
            const roleConfig = getRoleConfig(admin.role)
            const isAdminMain = admin.email === MAIN_ADMIN_EMAIL
            const isSelf = admin.email === currentAdmin?.email
            const canDelete = !isAdminMain && !isSelf && isFullAccess

            return (
              <div key={admin.id} className={`card p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors ${isAdminMain ? 'border-green-300 dark:border-green-500/30' : ''}`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 text-white text-lg font-bold ${isAdminMain ? 'bg-gradient-to-br from-green-500 to-emerald-600' : 'bg-gradient-to-br from-indigo-500 to-purple-600'}`}>
                      {admin.name?.charAt(0) || 'A'}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-white text-sm">{admin.name}</p>
                      <p className="text-slate-500 dark:text-slate-400 text-xs flex items-center gap-1">
                        <Mail size={11} />
                        {admin.email}
                      </p>
                    </div>
                  </div>

                  {isAdminMain ? (
                    <span className="text-xs px-2 py-1 rounded-full bg-green-100 dark:bg-green-600/20 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-500/30 font-medium flex items-center gap-1">
                      <Shield size={10} /> Main Admin
                    </span>
                  ) : isSelf ? (
                    <span className="text-xs px-2 py-1 rounded-full bg-indigo-100 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30 font-medium">
                      You
                    </span>
                  ) : canDelete ? (
                    <button
                      onClick={() => handleDelete(admin)}
                      className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10"
                      title={isMainAdmin ? 'Remove access' : 'Request removal (needs main admin approval)'}
                    >
                      <Trash2 size={15} />
                    </button>
                  ) : null}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className={`text-xs px-2.5 py-1 rounded-full border font-medium flex items-center gap-1.5 ${roleConfig.bg} ${roleConfig.color}`}>
                    <Shield size={11} />
                    {roleConfig.label}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Clock size={12} />
                    {admin.createdAt ? format(new Date(admin.createdAt), 'dd MMM yyyy') : 'N/A'}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

/**
 * Form to create a new admin account with role selection.
 */
function CreateAdminForm({ isMainAdmin, onCreated, onCancel }) {
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { role: 'VIEW_ONLY' }
  })

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      const res = await createAdminApi(data)
      toast.success(res.message)
      onCreated()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create admin')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="card p-6 border-indigo-500/20 animate-slide-up">
      <h3 className="text-slate-900 dark:text-white font-semibold flex items-center gap-2 mb-1">
        <UserPlus size={18} className="text-indigo-500" />
        Create New Admin Account
      </h3>
      {!isMainAdmin && (
        <p className="text-xs text-amber-500 dark:text-amber-400 mb-4 flex items-center gap-1">
          <Bell size={12} /> This will be sent for main admin approval before taking effect.
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block flex items-center gap-1.5">
              <User size={13} /> Full Name
            </label>
            <input className="input" placeholder="e.g., John Doe"
              {...register('name', { required: 'Name is required' })} />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block flex items-center gap-1.5">
              <Mail size={13} /> Email Address
            </label>
            <input type="email" className="input" placeholder="e.g., john@lab.com"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' }
              })} />
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block flex items-center gap-1.5">
              <User size={13} /> ID Number
            </label>
            <input className="input font-mono" placeholder="Exactly 10 chars"
              {...register('idNumber', {
                required: 'ID is required',
                pattern: { value: /^[a-zA-Z0-9]{10}$/, message: 'Must be exactly 10 characters' }
              })} />
            {errors.idNumber && <p className="text-red-400 text-xs mt-1">{errors.idNumber.message}</p>}
          </div>
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block flex items-center gap-1.5">
              <Lock size={13} /> Password
            </label>
            <input type="password" className="input" placeholder="Min 6 characters"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'Min 6 characters' }
              })} />
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
          </div>
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block flex items-center gap-1.5">
              <KeyRound size={13} /> Access Level
            </label>
            <select className="select" {...register('role', { required: 'Role is required' })}>
              {ROLES.map(r => (
                <option key={r.value} value={r.value}>{r.label} — {r.desc}</option>
              ))}
            </select>
            {errors.role && <p className="text-red-400 text-xs mt-1">{errors.role.message}</p>}
          </div>
        </div>
        <div className="flex gap-3 pt-1">
          <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Shield size={15} />}
            {saving ? 'Sending...' : (isMainAdmin ? 'Grant Access' : 'Request Approval')}
          </button>
        </div>
      </form>
    </div>
  )
}
