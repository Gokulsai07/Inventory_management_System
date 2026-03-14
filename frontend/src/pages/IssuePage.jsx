import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import {
  Search, UserCheck, UserX, ArrowLeftRight,
  Loader2, CheckCircle, RotateCcw, AlertCircle, Package
} from 'lucide-react'
import {
  findUserByIdApi, registerUserApi, getAllItemsApi,
  issueItemApi, returnItemApi, getPendingReturnsApi
} from '../api'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const USER_TYPES = ['STUDENT', 'FACULTY', 'HOD', 'LAB_ASSISTANT']
const GENDERS = ['MALE', 'FEMALE', 'OTHER']
const BRANCHES = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Chemical', 'Electrical', 'IT']

/**
 * User registration sub-form (shown when user not found by ID).
 * Branch field is dynamically required for STUDENT and HOD only.
 */
function RegisterUserForm({ idNumber, onRegistered }) {
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { idNumber }
  })
  const userType = watch('type')
  const branchRequired = ['STUDENT', 'HOD'].includes(userType)

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      const user = await registerUserApi(data)
      toast.success('User registered successfully!')
      onRegistered(user)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="card p-5 border-amber-200 dark:border-yellow-500/20 bg-amber-50 dark:bg-yellow-500/5">
      <div className="flex items-center gap-2 mb-4 text-amber-600 dark:text-yellow-400">
        <AlertCircle size={16} />
        <span className="text-sm font-medium">User not found — Register new user</span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Full Name *</label>
            <input className="input" placeholder="Full name"
              {...register('name', { required: 'Required' })} />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">ID Number *</label>
            <input className="input font-mono" readOnly
              {...register('idNumber', { 
                required: 'Required',
                pattern: { value: /^[a-zA-Z0-9]{10}$/, message: 'Must be exactly 10 characters' }
              })} />
            {errors.idNumber && <p className="text-red-400 text-xs mt-1">{errors.idNumber.message}</p>}
          </div>
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">User Type *</label>
            <select className="select" {...register('type', { required: 'Required' })}>
              <option value="">Select type</option>
              {USER_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">
              Branch {branchRequired ? <span className="text-red-400">*</span> : <span className="text-slate-500 dark:text-slate-400 text-xs">(optional)</span>}
            </label>
            <select className="select"
              {...register('branch', { required: branchRequired ? 'Branch is required for STUDENT and HOD' : false })}>
              <option value="">Select branch</option>
              {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
            {errors.branch && <p className="text-red-400 text-xs mt-1">{errors.branch.message}</p>}
          </div>
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Mobile *</label>
            <input className="input" placeholder="10-digit mobile"
              {...register('mobile', { required: 'Required', pattern: { value: /^[0-9]{10}$/, message: 'Must be 10 digits' } })} />
            {errors.mobile && <p className="text-red-400 text-xs mt-1">{errors.mobile.message}</p>}
          </div>
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Gender *</label>
            <select className="select" {...register('gender', { required: 'Required' })}>
              <option value="">Select gender</option>
              {GENDERS.map(g => <option key={g} value={g}>{g.charAt(0) + g.slice(1).toLowerCase()}</option>)}
            </select>
          </div>
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <Loader2 size={15} className="animate-spin" /> : null}
          Register & Continue
        </button>
      </form>
    </div>
  )
}

/**
 * Issue Item Form (after user is found/registered)
 */
function IssueForm({ user, items, onIssued }) {
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { issueDate: new Date().toISOString().split('T')[0] }
  })
  const returnType = watch('returnType')

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      // Step 1: Prepare the data payload to send to the Spring Boot Backend
      // The API expects itemId and userId as integers
      const payload = {
        ...data,
        itemId: parseInt(data.itemId),
        userId: user.id,
        quantity: parseInt(data.quantity),
      }
      
      // Step 2: Handle Returnability Logic
      // If the item is NON_RETURNABLE (like a consumable), we should NOT send a returnDate
      // The backend doesn't expect or want a return date for consumables
      if (data.returnType !== 'RETURNABLE') {
        delete payload.returnDate
      }
      
      // Step 3: Call the centralized API method (which automatically attaches the JWT token)
      await issueItemApi(payload)
      
      // Step 4: Show a success toast notification to the user
      toast.success(`Item issued to ${user.name}`)
      
      // Step 5: Trigger the callback to reset the form and refresh the pending returns table
      onIssued()
    } catch (err) {
      // Step 6: If the backend throws an error (e.g., "Insufficient stock"), display it
      toast.error(err.response?.data?.message || 'Issue failed')
    } finally {
      // Step 7: Always turn off the loading spinner regardless of success or failure
      setSaving(false)
    }
  }

  return (
    <div className="card p-5 border-indigo-500/20">
      <div className="flex items-center gap-3 mb-4 p-3 bg-green-100 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20 rounded-xl">
        <UserCheck size={18} className="text-green-600 dark:text-green-400" />
        <div>
          <p className="text-green-600 dark:text-green-400 text-sm font-medium">{user.name}</p>
          <p className="text-slate-500 dark:text-slate-400 text-xs">{user.idNumber} · {user.type} {user.branch ? `· ${user.branch}` : ''}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Select Item *</label>
            <select className="select" {...register('itemId', { required: 'Item is required' })}>
              <option value="">Choose item...</option>
              {items.map(i => (
                <option key={i.id} value={i.id} disabled={i.quantity === 0}>
                  [{i.code}] {i.name} ({i.quantity} avail)
                </option>
              ))}
            </select>
            {errors.itemId && <p className="text-red-400 text-xs mt-1">{errors.itemId.message}</p>}
          </div>
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Quantity *</label>
            <input type="number" min="1" className="input"
              {...register('quantity', { required: 'Required', min: { value: 1, message: 'Min 1' } })} />
          </div>
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Return Type *</label>
            <select className="select" {...register('returnType', { required: 'Required' })}>
              <option value="">Select...</option>
              <option value="RETURNABLE">Returnable</option>
              <option value="NON_RETURNABLE">Non-Returnable (consumable)</option>
            </select>
            {errors.returnType && <p className="text-red-400 text-xs mt-1">{errors.returnType.message}</p>}
          </div>
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Issue Date *</label>
            <input type="date" className="input"
              {...register('issueDate', { required: 'Required' })} />
          </div>
        </div>

        {/* Conditional Return Date field — only for RETURNABLE items */}
        {returnType === 'RETURNABLE' && (
          <div className="animate-fade-in">
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">
              Return Date <span className="text-red-400">*</span>
            </label>
            <input type="date" className="input"
              {...register('returnDate', {
                required: returnType === 'RETURNABLE' ? 'Return date is required for returnable items' : false
              })} />
            {errors.returnDate && <p className="text-red-400 text-xs mt-1">{errors.returnDate.message}</p>}
          </div>
        )}

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <Loader2 size={15} className="animate-spin" /> : <ArrowLeftRight size={15} />}
          {saving ? 'Processing...' : 'Issue Item'}
        </button>
      </form>
    </div>
  )
}

/**
 * Main Issue / Return Page.
 * 
 * Step 1: Search user by ID
 * Step 2a: If found → show issue form
 * Step 2b: If not found → show registration form then issue form
 * Right side: Pending returns table with return action
 */
export default function IssuePage() {
  const [searchId, setSearchId] = useState('')
  const [searching, setSearching] = useState(false)
  const [foundUser, setFoundUser] = useState(null)
  const [showRegister, setShowRegister] = useState(false)
  const [items, setItems] = useState([])
  const [pendingReturns, setPendingReturns] = useState([])
  const [returningId, setReturningId] = useState(null)

  const loadData = async () => {
    try {
      const [itemsData, returnsData] = await Promise.all([
        getAllItemsApi(),
        getPendingReturnsApi()
      ])
      setItems(itemsData)
      setPendingReturns(returnsData)
    } catch {
      toast.error('Failed to load data')
    }
  }

  useEffect(() => { loadData() }, [])

  const handleUserSearch = async () => {
    const trimmedId = searchId.trim()
    if (!trimmedId) return
    
    // Validate exactly 10 characters (alphanumeric)
    if (!/^[a-zA-Z0-9]{10}$/.test(trimmedId)) {
      toast.error('Institutional ID must be exactly 10 characters')
      return
    }

    setSearching(true)
    setFoundUser(null)
    setShowRegister(false)
    try {
      const user = await findUserByIdApi(trimmedId)
      setFoundUser(user)
      toast.success(`User found: ${user.name}`)
    } catch (err) {
      if (err.response?.status === 404) {
        setShowRegister(true)
        toast(`User not found. Please register.`, { icon: '⚠️' })
      } else {
        toast.error('Search failed')
      }
    } finally {
      setSearching(false)
    }
  }

  const handleReturn = async (issueId) => {
    setReturningId(issueId)
    try {
      await returnItemApi(issueId)
      toast.success('Item returned and stock restored!')
      loadData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Return failed')
    } finally {
      setReturningId(null)
    }
  }

  const resetFlow = () => {
    setSearchId('')
    setFoundUser(null)
    setShowRegister(false)
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Issue / Return Items</h1>
        <p className="page-subtitle">Manage item issuance and returns for lab users</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* ===== LEFT: ISSUE FLOW ===== */}
        <div className="xl:col-span-3 space-y-5">
          {/* Step 1: User search */}
          <div className="card p-5">
            <h3 className="text-slate-900 dark:text-white font-semibold mb-4 flex items-center gap-2">
              <Search size={16} className="text-indigo-600 dark:text-indigo-400" />
              Step 1 — Find User by ID
            </h3>
            <div className="flex gap-3">
              <input
                className="input flex-1"
                placeholder="Enter institutional ID number..."
                value={searchId}
                onChange={e => setSearchId(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleUserSearch()}
              />
              <button onClick={handleUserSearch} disabled={searching} className="btn-primary">
                {searching ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}
                Search
              </button>
              {(foundUser || showRegister) && (
                <button onClick={resetFlow} className="btn-secondary">Reset</button>
              )}
            </div>
          </div>

          {/* Registration form (user not found) */}
          {showRegister && (
            <RegisterUserForm
              idNumber={searchId}
              onRegistered={(user) => { setFoundUser(user); setShowRegister(false) }}
            />
          )}

          {/* Issue form (user found or just registered) */}
          {foundUser && (
            <div>
              <h3 className="text-slate-900 dark:text-white font-semibold mb-3 flex items-center gap-2">
                <Package size={16} className="text-indigo-600 dark:text-indigo-400" />
                Step 2 — Issue Item
              </h3>
              <IssueForm
                user={foundUser}
                items={items}
                onIssued={() => { resetFlow(); loadData() }}
              />
            </div>
          )}

          {!foundUser && !showRegister && (
            <div className="card p-10 text-center text-slate-500 dark:text-slate-400">
              <UserX size={36} className="mx-auto mb-3 opacity-30" />
              <p>Search for a user to issue items</p>
            </div>
          )}
        </div>

        {/* ===== RIGHT: PENDING RETURNS ===== */}
        <div className="xl:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-900 dark:text-white font-semibold flex items-center gap-2">
              <RotateCcw size={16} className="text-purple-600 dark:text-purple-400" />
              Pending Returns
            </h3>
            <span className="badge border bg-purple-100 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-300 dark:border-purple-500/20">
              {pendingReturns.length}
            </span>
          </div>

          {pendingReturns.length === 0 ? (
            <div className="text-center py-10 text-slate-500 dark:text-slate-400">
              <CheckCircle size={28} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">All clear! No pending returns</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {pendingReturns.map(record => (
                <div key={record.id} className="bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-700 dark:text-slate-200 text-sm font-medium truncate">{record.itemName}</p>
                      <p className="text-slate-500 dark:text-slate-400 text-xs font-mono">{record.itemCode}</p>
                    </div>
                    <span className="badge border bg-indigo-100 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-300 dark:border-indigo-500/20 flex-shrink-0">
                      Qty: {record.quantity}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                    <p>👤 {record.userName} ({record.userIdNumber})</p>
                    <p>📅 Issued: {record.issueDate ? format(new Date(record.issueDate), 'dd MMM yyyy') : '-'}</p>
                    <p>🏷️ {record.userType?.replace('_', ' ')}</p>
                  </div>
                  <button
                    onClick={() => handleReturn(record.id)}
                    disabled={returningId === record.id}
                    className="w-full bg-green-600/20 hover:bg-green-600/30 text-green-400 border border-green-500/20 
                               text-xs py-1.5 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5"
                  >
                    {returningId === record.id
                      ? <><Loader2 size={12} className="animate-spin" /> Processing...</>
                      : <><RotateCcw size={12} /> Mark as Returned</>
                    }
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
