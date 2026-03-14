import { useState, useCallback } from 'react'
import { AlertTriangle } from 'lucide-react'

/**
 * Themed confirmation modal — centered, matches the page's dark/light theme.
 */
export function ConfirmModal({ open, title, message, confirmLabel, confirmColor, onConfirm, onCancel }) {
  if (!open) return null

  const colorClasses = {
    red: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
    green: 'bg-green-600 hover:bg-green-700 focus:ring-green-500',
    amber: 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-500',
  }

  const iconBg = {
    red: 'bg-red-100 dark:bg-red-500/10',
    green: 'bg-green-100 dark:bg-green-500/10',
    amber: 'bg-amber-100 dark:bg-amber-500/10',
  }

  const iconColor = {
    red: 'text-red-600 dark:text-red-400',
    green: 'text-green-600 dark:text-green-400',
    amber: 'text-amber-600 dark:text-amber-400',
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onCancel}
      />
      {/* Modal Card */}
      <div className="relative z-10 w-full max-w-md mx-4 animate-slide-up">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl dark:shadow-black/40 overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-3 px-6 pt-6 pb-2">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg[confirmColor] || iconBg.red}`}>
              <AlertTriangle size={20} className={iconColor[confirmColor] || iconColor.red} />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              {title || 'Confirm Action'}
            </h3>
          </div>
          {/* Body */}
          <div className="px-6 py-4">
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {message}
            </p>
          </div>
          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-300"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className={`px-4 py-2 text-sm font-medium rounded-xl text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${colorClasses[confirmColor] || colorClasses.red}`}
            >
              {confirmLabel || 'Confirm'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Hook to manage confirm modal state. Returns a promise-based confirm() function.
 */
export function useConfirmModal() {
  const [state, setState] = useState({ open: false, title: '', message: '', confirmLabel: '', confirmColor: 'red', resolve: null })

  const confirm = useCallback(({ title, message, confirmLabel, confirmColor }) => {
    return new Promise((resolve) => {
      setState({ open: true, title, message, confirmLabel, confirmColor: confirmColor || 'red', resolve })
    })
  }, [])

  const handleConfirm = useCallback(() => {
    state.resolve?.(true)
    setState(s => ({ ...s, open: false }))
  }, [state.resolve])

  const handleCancel = useCallback(() => {
    state.resolve?.(false)
    setState(s => ({ ...s, open: false }))
  }, [state.resolve])

  return { modalProps: { ...state, onConfirm: handleConfirm, onCancel: handleCancel }, confirm }
}
