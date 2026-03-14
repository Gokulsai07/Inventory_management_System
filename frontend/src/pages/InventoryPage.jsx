import { useState, useEffect, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import {
  Plus, Search, Edit2, Trash2, X, Loader2,
  Package, Filter, ChevronLeft, ChevronRight
} from 'lucide-react'
import { getItemsApi, createItemApi, updateItemApi, deleteItemApi } from '../api'
import { ConfirmModal, useConfirmModal } from '../components/ConfirmModal'
import toast from 'react-hot-toast'

const CATEGORIES = ['ELECTRONICS', 'MECHANICAL', 'CHEMICAL', 'COMPUTING', 'SAFETY', 'TOOLS', 'CONSUMABLES', 'OTHER']

const STOCK_STATUS_STYLES = {
  IN_STOCK:     { cls: 'badge-in-stock', label: 'In Stock' },
  LOW_STOCK:    { cls: 'badge-low-stock', label: 'Low Stock' },
  OUT_OF_STOCK: { cls: 'badge-out-of-stock', label: 'Out of Stock' },
}

/** Item form used for both create and edit */
function ItemModal({ item, onClose, onSave }) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    defaultValues: item || { quantity: 0, threshold: 5 }
  })
  const [saving, setSaving] = useState(false)

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      if (item) {
        await updateItemApi(item.id, data)
        toast.success('Item updated successfully')
      } else {
        await createItemApi(data)
        toast.success('Item created successfully')
      }
      onSave()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-md p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{item ? 'Edit Item' : 'Add New Item'}</h3>
          <button onClick={onClose} className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Item Name</label>
            <input className="input" placeholder="e.g., Digital Oscilloscope"
              {...register('name', { required: 'Name is required' })} />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
          </div>

          {/* Show auto-generated code as read-only badge in edit mode */}
          {item && item.code && (
            <div>
              <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Item Code</label>
              <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
                <span className="font-mono text-sm text-slate-700 dark:text-slate-300">{item.code}</span>
                <span className="text-xs text-slate-400">(auto-generated)</span>
              </div>
            </div>
          )}

          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Category</label>
            <select className="select" {...register('category', { required: 'Category is required' })}>
              <option value="">Select category</option>
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{c.charAt(0) + c.slice(1).toLowerCase()}</option>
              ))}
            </select>
            {errors.category && <p className="text-red-400 text-xs mt-1">{errors.category.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Quantity</label>
              <input type="number" min="0" className="input"
                {...register('quantity', { required: true, min: 0, valueAsNumber: true })} />
            </div>
            <div>
              <label className="text-sm text-slate-600 dark:text-slate-300 mb-1.5 block">Low Stock Threshold</label>
              <input type="number" min="1" className="input"
                {...register('threshold', { required: true, min: 1, valueAsNumber: true })} />
            </div>
          </div>

          {!item && (
            <div className="bg-indigo-100 dark:bg-indigo-600/10 border border-indigo-200 dark:border-indigo-500/20 rounded-xl p-3 text-xs text-indigo-700 dark:text-indigo-300 flex items-start gap-2">
              <Package size={14} className="flex-shrink-0 mt-0.5" />
              <span>Item code will be auto-generated based on the selected category (e.g., ELEC-001, COMP-002).</span>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? <Loader2 size={16} className="animate-spin" /> : null}
              {saving ? 'Saving...' : (item ? 'Update' : 'Create Item')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/**
 * Inventory page with:
 * - Search by name/code
 * - Category filter
 * - Paginated table
 * - Add/Edit/Delete modals
 */
export default function InventoryPage() {
  const [items, setItems] = useState([])
  const [pagination, setPagination] = useState({ page: 0, totalPages: 0, totalElements: 0 })
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(false)
  const [modalItem, setModalItem] = useState(null) // null = closed, {} = create, {...} = edit
  const [showModal, setShowModal] = useState(false)
  const { modalProps, confirm } = useConfirmModal()
  const [deletingId, setDeletingId] = useState(null)

  const fetchItems = useCallback(async (page = 0) => {
    setLoading(true)
    try {
      const data = await getItemsApi({
        search: search || undefined,
        category: category || undefined,
        page,
        size: 12,
      })
      setItems(data.content)
      setPagination({
        page: data.number,
        totalPages: data.totalPages,
        totalElements: data.totalElements,
      })
    } catch {
      toast.error('Failed to load inventory')
    } finally {
      setLoading(false)
    }
  }, [search, category])

  useEffect(() => { fetchItems(0) }, [fetchItems])

  const handleDelete = async (id) => {
    const confirmed = await confirm({
      title: 'Delete Item',
      message: 'Are you sure you want to delete this item? This action cannot be undone.',
      confirmLabel: 'Delete',
      confirmColor: 'red',
    })
    if (!confirmed) return
    setDeletingId(id)
    try {
      await deleteItemApi(id)
      toast.success('Item deleted')
      fetchItems(pagination.page)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed')
    } finally {
      setDeletingId(null)
    }
  }

  const handleSaved = () => {
    setShowModal(false)
    setModalItem(null)
    fetchItems(pagination.page)
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Themed Confirm Modal */}
      <ConfirmModal {...modalProps} />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="page-header mb-0">
          <h1 className="page-title">Inventory</h1>
          <p className="page-subtitle">{pagination.totalElements} items in database</p>
        </div>
        <button
          onClick={() => { setModalItem({}); setShowModal(true) }}
          className="btn-primary"
        >
          <Plus size={16} />
          Add Item
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
          <input
            className="input pl-10 h-10"
            placeholder="Search by name or code..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="relative w-full sm:w-48">
          <Filter size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
          <select
            className="select pl-10 h-10"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c.charAt(0) + c.slice(1).toLowerCase()}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 size={32} className="animate-spin text-indigo-500 dark:text-indigo-400" />
        </div>
      ) : items.length === 0 ? (
        <div className="card text-center py-16 text-slate-500 dark:text-slate-400">
          <Package size={40} className="mx-auto mb-3 opacity-30" />
          <p>No items found</p>
          <p className="text-sm mt-1">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="table-container card">
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Code</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Threshold</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => {
                const statusInfo = STOCK_STATUS_STYLES[item.stockStatus] || {}
                return (
                  <tr key={item.id}>
                    <td className="font-medium text-slate-700 dark:text-slate-200">{item.name}</td>
                    <td>
                      <span className="font-mono text-xs bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-1 rounded">
                        {item.code}
                      </span>
                    </td>
                    <td className="text-slate-500 dark:text-slate-400 text-sm">
                      {item.category?.charAt(0) + item.category?.slice(1).toLowerCase()}
                    </td>
                    <td className="font-semibold text-slate-900 dark:text-white">{item.quantity}</td>
                    <td className="text-slate-500 dark:text-slate-400">{item.threshold}</td>
                    <td>
                      <span className={statusInfo.cls}>
                        {statusInfo.label}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => { setModalItem(item); setShowModal(true) }}
                          className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-600/10 rounded transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={deletingId === item.id}
                          className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-100 dark:hover:bg-red-600/10 rounded transition-colors"
                          title="Delete"
                        >
                          {deletingId === item.id
                            ? <Loader2 size={14} className="animate-spin" />
                            : <Trash2 size={14} />
                          }
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
          <p>Page {pagination.page + 1} of {pagination.totalPages}</p>
          <div className="flex gap-2">
            <button
              onClick={() => fetchItems(pagination.page - 1)}
              disabled={pagination.page === 0}
              className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={() => fetchItems(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages - 1}
              className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <ItemModal
          item={modalItem && modalItem.id ? modalItem : null}
          onClose={() => { setShowModal(false); setModalItem(null) }}
          onSave={handleSaved}
        />
      )}
    </div>
  )
}
