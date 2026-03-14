import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { PackagePlus, Upload, Clock, Loader2, X, FileText, Package } from 'lucide-react'
import { createStockEntryApi, getRecentStockEntriesApi, getAllItemsApi } from '../api'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

/**
 * Enter Stock page.
 * Left: Form to submit stock entry (with optional bill file upload)
 * Right: Recent stock transactions sidebar
 */
export default function EnterStockPage() {
  const [items, setItems] = useState([])
  const [recentEntries, setRecentEntries] = useState([])
  const [loading, setLoading] = useState(false)
  const [billFile, setBillFile] = useState(null)
  const [billPreview, setBillPreview] = useState(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      suppliedDate: new Date().toISOString().split('T')[0]
    }
  })

  useEffect(() => {
    Promise.all([getAllItemsApi(), getRecentStockEntriesApi()])
      .then(([itemsData, recentData]) => {
        setItems(itemsData)
        setRecentEntries(recentData)
      })
      .catch(() => toast.error('Failed to load data'))
  }, [])

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setBillFile(file)
    // Preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onloadend = () => setBillPreview(reader.result)
      reader.readAsDataURL(file)
    } else {
      setBillPreview(null)
    }
  }

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      // Convert itemId to number
      const payload = { ...data, itemId: parseInt(data.itemId), quantitySupplied: parseInt(data.quantitySupplied) }
      await createStockEntryApi(payload, billFile)
      toast.success('Stock entry recorded and inventory updated!')
      reset({ suppliedDate: new Date().toISOString().split('T')[0] })
      setBillFile(null)
      setBillPreview(null)
      // Refresh recent entries
      const updated = await getRecentStockEntriesApi()
      setRecentEntries(updated)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record stock entry')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">Enter Stock</h1>
        <p className="page-subtitle">Record new stock replenishment from suppliers</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* ===== FORM PANEL ===== */}
        <div className="xl:col-span-2 card p-6">
          <h3 className="text-slate-900 dark:text-white font-semibold mb-5 flex items-center gap-2">
            <PackagePlus size={18} className="text-indigo-600 dark:text-indigo-400" />
            Stock Entry Form
          </h3>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Supplier & Company */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Supplier Name <span className="text-red-400">*</span></label>
                <input
                  className="input"
                  placeholder="e.g., TechComponents Pvt Ltd"
                  {...register('supplierName', { required: 'Supplier name is required' })}
                />
                {errors.supplierName && <p className="text-red-400 text-xs mt-1">{errors.supplierName.message}</p>}
              </div>
              <div>
                <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Company Name <span className="text-red-400">*</span></label>
                <input
                  className="input"
                  placeholder="e.g., Robo Electronics"
                  {...register('companyName', { required: 'Company name is required' })}
                />
                {errors.companyName && <p className="text-red-400 text-xs mt-1">{errors.companyName.message}</p>}
              </div>
            </div>

            {/* Bill Number & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">
                  Bill Number <span className="text-slate-500 dark:text-slate-400 text-xs">(optional)</span>
                </label>
                <input
                  className="input"
                  placeholder="e.g., INV-2024-001"
                  {...register('billNumber')} // NOT required
                />
              </div>
              <div>
                <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Supplied Date <span className="text-red-400">*</span></label>
                <input
                  type="date"
                  className="input"
                  {...register('suppliedDate', { required: 'Date is required' })}
                />
                {errors.suppliedDate && <p className="text-red-400 text-xs mt-1">{errors.suppliedDate.message}</p>}
              </div>
            </div>

            {/* Item & Quantity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Select Item <span className="text-red-400">*</span></label>
                <select
                  className="select"
                  {...register('itemId', { required: 'Item is required' })}
                >
                  <option value="">Choose an item...</option>
                  {items.map(item => (
                    <option key={item.id} value={item.id}>
                      [{item.code}] {item.name}
                    </option>
                  ))}
                </select>
                {errors.itemId && <p className="text-red-400 text-xs mt-1">{errors.itemId.message}</p>}
              </div>
              <div>
                <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Quantity Supplied <span className="text-red-400">*</span></label>
                <input
                  type="number"
                  min="1"
                  className="input"
                  placeholder="0"
                  {...register('quantitySupplied', { required: 'Quantity is required', min: { value: 1, message: 'Must be at least 1' } })}
                />
                {errors.quantitySupplied && <p className="text-red-400 text-xs mt-1">{errors.quantitySupplied.message}</p>}
              </div>
            </div>

            {/* Bill File Upload */}
            <div>
              <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">
                Bill Document <span className="text-slate-500 dark:text-slate-400 text-xs">(image or PDF, optional)</span>
              </label>
              <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500/50 rounded-xl p-6 text-center transition-colors cursor-pointer relative">
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                {billFile ? (
                  <div className="flex items-center justify-center gap-3">
                    {billPreview ? (
                      <img src={billPreview} alt="bill" className="h-20 w-auto rounded-lg object-cover" />
                    ) : (
                      <div className="bg-slate-200 dark:bg-slate-800 p-4 rounded-xl">
                        <FileText size={32} className="text-indigo-600 dark:text-indigo-400" />
                      </div>
                    )}
                    <div className="text-left">
                      <p className="text-slate-700 dark:text-slate-200 text-sm font-medium">{billFile.name}</p>
                      <p className="text-slate-500 dark:text-slate-400 text-xs">{(billFile.size / 1024).toFixed(1)} KB</p>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setBillFile(null); setBillPreview(null) }}
                        className="text-red-400 text-xs hover:text-red-300 mt-1 flex items-center gap-1"
                      >
                        <X size={12} /> Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <Upload size={28} className="mx-auto text-slate-500 dark:text-slate-400 mb-2" />
                    <p className="text-slate-500 dark:text-slate-400 text-sm">Drop bill image or PDF here, or click to browse</p>
                    <p className="text-slate-600 dark:text-slate-500 text-xs mt-1">Max 10MB</p>
                  </>
                )}
              </div>
            </div>

            {/* Remarks */}
            <div>
              <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Remarks</label>
              <textarea
                rows={2}
                className="input resize-none"
                placeholder="Any notes about this stock entry..."
                {...register('remarks')}
              />
            </div>

            {/* Info notice about stock update */}
            <div className="bg-indigo-100 dark:bg-indigo-600/10 border border-indigo-200 dark:border-indigo-500/20 rounded-xl p-3 text-xs text-indigo-700 dark:text-indigo-300 flex items-start gap-2">
              <Package size={14} className="flex-shrink-0 mt-0.5" />
              <span>Submitting this form will automatically increase the selected item's inventory quantity.</span>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <PackagePlus size={16} />}
              {loading ? 'Recording Entry...' : 'Record Stock Entry'}
            </button>
          </form>
        </div>

        {/* ===== RECENT TRANSACTIONS SIDEBAR ===== */}
        <div className="card p-5">
          <h3 className="text-slate-900 dark:text-white font-semibold mb-4 flex items-center gap-2">
            <Clock size={16} className="text-slate-500 dark:text-slate-400" />
            Recent Transactions
          </h3>

          {recentEntries.length === 0 ? (
            <div className="text-center py-10 text-slate-500 dark:text-slate-400">
              <Clock size={28} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">No entries yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentEntries.map(entry => (
                <div key={entry.id} className="bg-slate-100 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-700 dark:text-slate-200 text-sm font-medium truncate">{entry.itemName}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{entry.supplierName}</p>
                    </div>
                    <span className="badge-in-stock flex-shrink-0">
                      +{entry.quantitySupplied}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{entry.itemCode}</span>
                    <span className="text-xs text-slate-600 dark:text-slate-500">
                      {entry.suppliedDate ? format(new Date(entry.suppliedDate), 'dd MMM yyyy') : ''}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
