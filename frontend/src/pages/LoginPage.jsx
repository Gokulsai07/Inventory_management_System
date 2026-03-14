import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { FlaskConical, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react'
import { loginApi } from '../api'
import toast from 'react-hot-toast'

/**
 * Login page with JWT authentication.
 * On success: stores token in localStorage and redirects to dashboard.
 */
export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm()

  const onSubmit = async (data) => {
    setIsLoading(true)
    try {
      await loginApi(data)
      toast.success('Welcome back! Logging you in...')
      navigate('/dashboard')
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password'
      toast.error(msg)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 px-4 relative">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 px-8 py-10">
          <div className="flex flex-col items-center">
            {/* Logo placeholder – replace src with your institute logo if available */}
            <div className="h-20 w-20 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center ring-2 ring-slate-200 dark:ring-slate-700 mb-4 overflow-hidden">
              <img src="/assets/svcet logo.jpg" alt="SVCET Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Lab Asset Management</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Sign in to your admin account
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
            {/* Email field */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  type="email"
                  placeholder="admin@lab.com"
                  className={`w-full rounded-lg border bg-white dark:bg-slate-800 px-4 py-2.5 pl-10 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                    errors.email ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 dark:border-slate-700'
                  }`}
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' }
                  })}
                />
              </div>
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Password field */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className={`w-full rounded-lg border bg-white dark:bg-slate-800 px-4 py-2.5 pl-10 pr-10 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                    errors.password ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 dark:border-slate-700'
                  }`}
                  {...register('password', { required: 'Password is required' })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full justify-center py-3 text-base font-semibold mt-2"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </div>

        {/* Default credentials hint */}
        <div className="mt-4 rounded-2xl bg-slate-100 dark:bg-slate-800/50 py-3 px-4 text-center text-xs text-slate-600 dark:text-slate-400">
          <span className="font-medium">Default: </span>
          <span className="font-mono">admin@lab.com / admin123</span>
        </div>
      </div>
    </div>
  )
}
