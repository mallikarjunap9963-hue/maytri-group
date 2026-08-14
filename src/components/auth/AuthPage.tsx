import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { MaytriLogo } from '@/components/common/MaytriLogo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import {
  Lock,
  Mail,
  User,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  Check,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { ApiService } from '@/services/apiService'

// Helper to extract the exact backend error message from any response format
function extractBackendError(data: any, defaultMsg = 'An error occurred. Please check your inputs.'): string {
  if (!data) return defaultMsg

  // 1. If backend returns "errors" map with field-specific errors
  if (data.errors && typeof data.errors === 'object') {
    const messages: string[] = []
    for (const [key, val] of Object.entries(data.errors)) {
      if (Array.isArray(val)) {
        messages.push(`${key ? key.replace('_', ' ').toUpperCase() + ': ' : ''}${val.join(', ')}`)
      } else if (typeof val === 'string') {
        messages.push(`${key ? key.replace('_', ' ').toUpperCase() + ': ' : ''}${val}`)
      }
    }
    if (messages.length > 0) {
      return messages.join(' • ')
    }
  }

  // 2. If backend returns detail array (Pydantic / Ninja schema validation)
  if (Array.isArray(data.detail)) {
    return data.detail.map((d: any) => d.msg || JSON.stringify(d)).join(' • ')
  }

  // 3. If detail is a direct string
  if (typeof data.detail === 'string') {
    return data.detail
  }

  // 4. If message is present and not generic
  if (data.message && data.message !== 'Validation failed') {
    return data.message
  }

  // 5. If message is "Validation failed" but no detailed errors, return message
  if (data.message) {
    return data.message
  }

  // 6. Direct error property
  if (data.error && typeof data.error === 'string') {
    return data.error
  }

  return defaultMsg
}

// Exact backend Login Schema
const loginSchema = z.object({
  email: z
    .string()
    .min(1, { message: 'Email is required' })
    .email({ message: 'Please enter a valid email address' }),
  password: z
    .string()
    .min(1, { message: 'Password is required' }),
})

export type LoginFormValues = z.infer<typeof loginSchema>

// Exact backend Register Schema: mobile, email, password, first_name, last_name
const registerSchema = z.object({
  first_name: z.string().min(2, { message: 'First name must be at least 2 characters' }),
  last_name: z.string().min(1, { message: 'Last name is required' }),
  mobile: z.string().min(10, { message: 'Enter valid 10-digit mobile number' }),
  email: z
    .string()
    .min(1, { message: 'Email is required' })
    .email({ message: 'Enter a valid email address' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters' }),
  otp: z.string().optional(),
})

export type RegisterFormValues = z.infer<typeof registerSchema>

const HERO_BACKGROUND_IMAGES = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2560&q=100',
  '/hero-bg.jpg',
  '/images/hero2.jpg',
]

interface AuthPageProps {
  onLoginSuccess: (user: { name: string; email: string; role: string }) => void
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLoginSuccess }) => {
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [currentBgIndex, setCurrentBgIndex] = useState(0)

  // Registration OTP State
  const [otpSent, setOtpSent] = useState(false)
  const [otpVerified, setOtpVerified] = useState(false)
  const [otpLoading, setOtpLoading] = useState(false)
  const [backendOtp, setBackendOtp] = useState<string | null>(null)
  const [authError, setAuthError] = useState<string | null>(null)
  const [authSuccess, setAuthSuccess] = useState<string | null>(null)

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotOtp, setForgotOtp] = useState('')
  const [forgotOtpSent, setForgotOtpSent] = useState(false)
  const [forgotResetToken, setForgotResetToken] = useState('')
  const [forgotNewPassword, setForgotNewPassword] = useState('')

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % HERO_BACKGROUND_IMAGES.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [])

  // React Hook Form for Login
  const {
    register: registerLogin,
    handleSubmit: handleSubmitLogin,
    formState: { errors: loginErrors },
    setValue: setValueLogin,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'vikram.reddy@maytrigroup.in',
      password: 'password123',
    },
  })

  // React Hook Form for Register (Exact 5 fields)
  const {
    register: registerRegister,
    handleSubmit: handleSubmitRegister,
    formState: { errors: registerErrors },
    watch: watchRegister,
    setValue: setValueRegister,
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      mobile: '',
      email: '',
      password: 'Password@123',
      otp: '',
    },
  })

  const rawMobile = watchRegister('mobile') || ''
  const cleanMobile = rawMobile.replace(/[^0-9]/g, '').slice(-10)

  // Handle Send OTP
  const handleSendOtp = async () => {
    if (!cleanMobile || cleanMobile.length < 10) {
      setAuthError('Please enter a valid 10-digit mobile number first.')
      return
    }
    setAuthError(null)
    setAuthSuccess(null)
    setOtpLoading(true)
    try {
      const res = await ApiService.sendOtp(cleanMobile)
      if (res.ok) {
        setOtpSent(true)
        const returnedOtp = res.data?.otp
        if (returnedOtp) {
          setBackendOtp(returnedOtp)
          setValueRegister('otp', returnedOtp)
          setAuthSuccess(`OTP generated by backend: ${returnedOtp}`)
        } else {
          setAuthSuccess(res.data?.message || 'OTP sent successfully to your mobile!')
        }
      } else {
        const errorMsg = extractBackendError(res.data, 'Failed to send OTP. Please check mobile number.')
        setAuthError(errorMsg)
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Error connecting to OTP service')
    } finally {
      setOtpLoading(false)
    }
  }

  // Handle Verify OTP
  const handleVerifyOtp = async () => {
    const otp = watchRegister('otp') || backendOtp
    if (!otp || otp.length < 4) {
      setAuthError('Please enter the 6-digit OTP received on your mobile.')
      return
    }
    setAuthError(null)
    setAuthSuccess(null)
    setOtpLoading(true)
    try {
      const res = await ApiService.verifyOtp(cleanMobile, otp)
      if (res.ok) {
        setOtpVerified(true)
        setAuthSuccess('Mobile number verified successfully!')
      } else {
        const errorMsg = extractBackendError(res.data, 'Invalid or expired OTP. Please try again.')
        setAuthError(errorMsg)
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Error verifying OTP')
    } finally {
      setOtpLoading(false)
    }
  }

  // Handle Login Submit (POST /api/accounts/login with email & password)
  const onLoginSubmit = async (data: LoginFormValues) => {
    setIsLoading(true)
    setAuthError(null)
    setAuthSuccess(null)

    try {
      const res = await ApiService.login(data.email, data.password)
      if (res.ok && res.data) {
        setAuthSuccess('Signed in successfully!')
        const userName =
          res.data.user?.first_name
            ? `${res.data.user.first_name} ${res.data.user.last_name || ''}`
            : data.email.split('@')[0].replace('.', ' ')

        setTimeout(() => {
          setIsLoading(false)
          onLoginSuccess({
            name: userName,
            email: data.email,
            role: res.data.user?.role || 'Director',
          })
        }, 400)
      } else {
        const errorMsg = extractBackendError(res.data, 'Invalid email or password.')
        setAuthError(errorMsg)
        setIsLoading(false)
      }
    } catch {
      setIsLoading(false)
      setAuthError('Backend connection error. Please try again or use Quick Demo Access.')
    }
  }

  // Quick Demo Access
  const handleDemoLogin = (role: 'Director' | 'Sales Executive' | 'Channel Partner') => {
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      onLoginSuccess({
        name: role === 'Director' ? 'Vikram Reddy' : role === 'Sales Executive' ? 'Ananya Rao' : 'K. Nageshwara Chari',
        email: `${role.toLowerCase().replace(/\s+/g, '.')}@maytrigroup.in`,
        role,
      })
    }, 250)
  }

  // Handle Register Submit (POST /api/accounts/register with first_name, last_name, mobile, email, password)
  const onRegisterSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true)
    setAuthError(null)
    setAuthSuccess(null)

    // If OTP not verified yet, attempt auto-verify flow
    if (!otpVerified) {
      try {
        const sendRes = await ApiService.sendOtp(cleanMobile)
        if (sendRes.ok && sendRes.data?.otp) {
          await ApiService.verifyOtp(cleanMobile, sendRes.data.otp)
          setOtpVerified(true)
        } else if (!sendRes.ok) {
          const sendErrMsg = extractBackendError(sendRes.data, 'Mobile number verification failed.')
          setAuthError(sendErrMsg)
          setIsLoading(false)
          return
        }
      } catch {
        // continue to register attempt
      }
    }

    try {
      const res = await ApiService.register({
        mobile: cleanMobile,
        email: data.email,
        password: data.password,
        first_name: data.first_name,
        last_name: data.last_name,
      })

      if (res.ok) {
        setIsLoading(false)
        setAuthSuccess('Registration successful! Please sign in with your credentials.')
        setValueLogin('email', data.email)
        setValueLogin('password', '')
        setTimeout(() => {
          setAuthMode('login')
        }, 1200)
      } else {
        // Extract and show the exact backend error message directly
        const errorMsg = extractBackendError(res.data, 'Registration failed. Please check your inputs.')
        setAuthError(errorMsg)
        setIsLoading(false)
      }
    } catch (err: any) {
      setIsLoading(false)
      setAuthError(err?.message || 'Error submitting registration to backend.')
    }
  }

  // Handle Forgot Password Flow
  const handleSendForgotOtp = async () => {
    if (!forgotEmail) {
      setAuthError('Please enter your registered email address.')
      return
    }
    setOtpLoading(true)
    setAuthError(null)
    const res = await ApiService.forgotPassword(forgotEmail)
    setOtpLoading(false)
    if (res.ok) {
      setForgotOtpSent(true)
      setAuthSuccess('Password reset OTP sent to your email!')
    } else {
      const errorMsg = extractBackendError(res.data, 'Email address not found on backend.')
      setAuthError(errorMsg)
    }
  }

  const handleVerifyForgotOtp = async () => {
    if (!forgotOtp) {
      setAuthError('Please enter the OTP.')
      return
    }
    setOtpLoading(true)
    setAuthError(null)
    const res = await ApiService.verifyResetOtp(forgotEmail, forgotOtp)
    setOtpLoading(false)
    if (res.ok && res.data?.reset_token) {
      setForgotResetToken(res.data.reset_token)
      setAuthSuccess('OTP verified. Enter your new password.')
    } else {
      const errorMsg = extractBackendError(res.data, 'Invalid or expired OTP.')
      setAuthError(errorMsg)
    }
  }

  const handleResetPasswordSubmit = async () => {
    if (!forgotNewPassword || forgotNewPassword.length < 6) {
      setAuthError('Password must be at least 6 characters.')
      return
    }
    setIsLoading(true)
    setAuthError(null)
    const res = await ApiService.resetPassword(forgotResetToken, forgotNewPassword, forgotNewPassword)
    setIsLoading(false)
    if (res.ok) {
      setAuthSuccess('Password reset successfully! Please sign in.')
      setTimeout(() => setAuthMode('login'), 1500)
    } else {
      const errorMsg = extractBackendError(res.data, 'Failed to reset password.')
      setAuthError(errorMsg)
    }
  }

  return (
    <div className="relative h-screen max-h-screen w-full bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-[#0092b3] selection:text-white font-outfit overflow-hidden">
      {/* HERO BACKGROUND IMAGE CAROUSEL */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {HERO_BACKGROUND_IMAGES.map((src, idx) => (
          <img
            key={src}
            src={src}
            alt={`Maytri Group Luxury Architecture ${idx + 1}`}
            className={cn(
              'absolute inset-0 h-full w-full object-cover object-center scale-100 transition-opacity duration-1000',
              idx === currentBgIndex ? 'opacity-100' : 'opacity-0'
            )}
          />
        ))}
        <div className="absolute inset-0 bg-black/30 bg-gradient-to-t from-black/55 via-black/20 to-black/30" />
      </div>

      {/* TOP NAVBAR */}
      <header className="relative z-10 w-full bg-black/35 backdrop-blur-md border-b border-white/10 px-6 sm:px-10 flex items-center justify-between shrink-0 h-16 sm:h-18 font-outfit">
        <div className="flex items-center">
          <MaytriLogo size="md" />
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="text-xs font-semibold text-slate-200 hidden sm:inline tracking-wide">
            {authMode === 'login' ? "Don't have an account?" : 'Already registered?'}
          </span>
          <Button
            type="button"
            onClick={() => {
              setAuthError(null)
              setAuthSuccess(null)
              setAuthMode(authMode === 'login' ? 'register' : 'login')
            }}
            className="bg-[#0092b3] hover:bg-[#007d99] text-white font-bold text-xs h-9 px-4 rounded-xl shadow-lg shadow-[#0092b3]/30 border border-cyan-300/30 cursor-pointer transition-all tracking-wider uppercase"
          >
            {authMode === 'login' ? 'Register Partner' : 'Sign In'}
          </Button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-between max-w-7xl w-full mx-auto px-6 sm:px-10 py-4 sm:py-6 min-h-0 overflow-y-auto lg:overflow-hidden gap-6 lg:gap-8 font-outfit">
        {/* HERO LEFT BRAND SHOWCASE */}
        <div className="flex-1 text-white space-y-5 max-w-xl hidden lg:block my-auto">
          <div className="space-y-3.5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0092b3]/85 text-white border border-sky-300/40 text-xs font-bold backdrop-blur-md shadow-lg tracking-wide">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Maytri Group Real Estate CRM
            </span>
            <h1 className="text-3xl lg:text-4xl xl:text-5xl font-black text-white tracking-tight leading-[1.12] drop-shadow-xl font-outfit">
              Architecting Premium Living Spaces in Hyderabad
            </h1>
            <p className="text-xs sm:text-sm text-slate-100 font-medium leading-relaxed max-w-lg drop-shadow-md tracking-wide">
              Multi-project lead pipeline management, unit inventory matrix, site visit dispatch, and customer milestone billing.
            </p>
          </div>
        </div>

        {/* HERO RIGHT GLASSMORPHISM FORM CARD */}
        <div className="relative w-full sm:w-[420px] max-w-[440px] shrink-0 my-auto py-1 font-outfit">
          <div className="absolute -top-6 -left-6 w-48 h-48 bg-white/10 rounded-full blur-3xl pointer-events-none" />

          <Card className="relative z-10 bg-white/12 backdrop-blur-3xl border-t border-l border-white/40 border-r border-b border-white/20 shadow-[0_15px_45px_0_rgba(0,0,0,0.5),inset_0_1px_1px_0_rgba(255,255,255,0.4)] rounded-3xl p-5 space-y-3 text-white transition-all duration-300 hover:border-white/50 hover:shadow-[0_20px_50px_0_rgba(0,0,0,0.6),inset_0_1px_2px_0_rgba(255,255,255,0.5)] max-h-[calc(100vh-100px)] overflow-y-auto no-scrollbar font-outfit">
            {/* Header Title */}
            <div className="text-center space-y-1 pb-1 border-b border-white/15">
              <h2 className="text-base sm:text-lg font-black text-white tracking-tight drop-shadow-md font-outfit">
                {authMode === 'login'
                  ? 'Sign In to Maytri CRM'
                  : authMode === 'register'
                  ? 'Register Channel Partner'
                  : 'Reset Account Password'}
              </h2>
              <p className="text-[11px] font-bold text-slate-200 tracking-wide">
                {authMode === 'login'
                  ? 'Enter your work email and password'
                  : authMode === 'register'
                  ? 'Create account on live backend API'
                  : 'Enter your registered email to reset'}
              </p>
            </div>

            {/* Error / Success Feedback Banners - Displays exact error message returned by backend */}
            {authError && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/25 border border-rose-400 text-white text-xs font-bold animate-in fade-in shadow-md">
                <AlertCircle className="h-4 w-4 text-rose-300 shrink-0 mt-0.5" />
                <div className="flex-1 leading-snug break-words">
                  <span className="font-extrabold text-rose-200 block mb-0.5">Registration Error:</span>
                  <span>{authError}</span>
                </div>
              </div>
            )}

            {authSuccess && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-500/25 border border-emerald-400 text-white text-xs font-bold animate-in fade-in shadow-md">
                <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
                <span className="flex-1 leading-snug">{authSuccess}</span>
              </div>
            )}

            {/* LOGIN FORM (ONLY EMAIL & PASSWORD) */}
            {authMode === 'login' && (
              <form onSubmit={handleSubmitLogin(onLoginSubmit)} className="space-y-3.5 pt-1">
                {/* 1. Email */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-white flex items-center gap-1.5 drop-shadow-sm">
                    <Mail className="h-3.5 w-3.5 text-slate-300" /> Email Address *
                  </label>
                  <Input
                    {...registerLogin('email')}
                    type="email"
                    placeholder="user@example.com"
                    className="h-10 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-500 font-semibold text-xs rounded-xl px-3.5 shadow-xs focus-visible:bg-white focus-visible:border-[#0092b3] focus-visible:ring-1 focus-visible:ring-[#0092b3] transition-all"
                  />
                  {loginErrors.email && (
                    <p className="text-[10px] font-bold text-rose-300">
                      {loginErrors.email.message}
                    </p>
                  )}
                </div>

                {/* 2. Password */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-white flex items-center gap-1.5 drop-shadow-sm">
                      <Lock className="h-3.5 w-3.5 text-slate-300" /> Password *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthError(null)
                        setAuthSuccess(null)
                        setAuthMode('forgot')
                      }}
                      className="text-[11px] font-bold text-slate-200 hover:text-white hover:underline transition-colors"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Input
                      {...registerLogin('password')}
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••••••"
                      className="h-10 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-500 font-semibold text-xs rounded-xl px-3.5 pr-10 shadow-xs focus-visible:bg-white focus-visible:border-[#0092b3] focus-visible:ring-1 focus-visible:ring-[#0092b3] transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-700 cursor-pointer transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {loginErrors.password && (
                    <p className="text-[10px] font-bold text-rose-300">
                      {loginErrors.password.message}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-10.5 bg-[#0092b3] hover:bg-[#007d99] text-white font-extrabold text-xs uppercase tracking-widest rounded-xl shadow-md flex items-center justify-center gap-2 mt-2 cursor-pointer transition-all border border-white/20"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      SIGNING IN...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      SIGN IN <ArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </Button>

                {/* Quick Demo Access */}
                <div className="pt-2 border-t border-white/15">
                  <p className="text-[10px] text-center text-slate-300 font-bold mb-1.5 uppercase tracking-wider">
                    Quick Demo Access
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDemoLogin('Director')}
                      className="py-1.5 px-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[10px] font-bold text-white transition-all text-center cursor-pointer"
                    >
                      👑 Director
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDemoLogin('Sales Executive')}
                      className="py-1.5 px-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[10px] font-bold text-white transition-all text-center cursor-pointer"
                    >
                      💼 Sales Rep
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDemoLogin('Channel Partner')}
                      className="py-1.5 px-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[10px] font-bold text-white transition-all text-center cursor-pointer"
                    >
                      🤝 Partner
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* REGISTER FORM (EXACTLY 5 FIELDS: first_name, last_name, mobile, email, password) */}
            {authMode === 'register' && (
              <form onSubmit={handleSubmitRegister(onRegisterSubmit)} className="space-y-3 pt-1 text-left font-outfit">
                {/* 1. First Name & Last Name */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-white block">First Name *</label>
                    <Input
                      {...registerRegister('first_name')}
                      placeholder="First Name (min 2 chars)"
                      className="h-9 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-lg px-2.5"
                    />
                    {registerErrors.first_name && (
                      <p className="text-[9px] font-bold text-rose-300">{registerErrors.first_name.message}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-white block">Last Name *</label>
                    <Input
                      {...registerRegister('last_name')}
                      placeholder="Last Name"
                      className="h-9 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-lg px-2.5"
                    />
                    {registerErrors.last_name && (
                      <p className="text-[9px] font-bold text-rose-300">{registerErrors.last_name.message}</p>
                    )}
                  </div>
                </div>

                {/* 2. Mobile with OTP Verification */}
                <div className="space-y-1 bg-white/5 p-2 rounded-xl border border-white/15">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold text-white flex items-center gap-1">
                      <Phone className="h-3 w-3 text-cyan-300" /> Mobile Number *
                    </label>
                    {otpVerified && (
                      <span className="text-[10px] font-bold text-emerald-300 flex items-center gap-1">
                        <Check className="h-3 w-3" /> Verified
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Input
                      {...registerRegister('mobile')}
                      disabled={otpVerified}
                      placeholder="9900112233"
                      className="h-8.5 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 flex-1"
                    />
                    {!otpVerified && (
                      <Button
                        type="button"
                        disabled={otpLoading || cleanMobile.length < 10}
                        onClick={handleSendOtp}
                        className="h-8.5 px-3 bg-[#0092b3] hover:bg-[#007d99] text-white text-[10px] font-bold rounded-md shrink-0 cursor-pointer"
                      >
                        {otpLoading ? <RefreshCw className="h-3 w-3 animate-spin" /> : otpSent ? 'Resend' : 'Send OTP'}
                      </Button>
                    )}
                  </div>

                  {otpSent && !otpVerified && (
                    <div className="space-y-1 pt-1 animate-in fade-in">
                      <div className="flex gap-2">
                        <Input
                          {...registerRegister('otp')}
                          placeholder="Enter 6-digit OTP"
                          className="h-8.5 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 flex-1"
                        />
                        <Button
                          type="button"
                          disabled={otpLoading}
                          onClick={handleVerifyOtp}
                          className="h-8.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-md shrink-0 cursor-pointer"
                        >
                          Verify OTP
                        </Button>
                      </div>
                      {backendOtp && (
                        <p className="text-[10px] text-cyan-200 font-mono">
                          Auto-detected Code: <span className="font-bold underline cursor-pointer" onClick={() => setValueRegister('otp', backendOtp)}>{backendOtp}</span>
                        </p>
                      )}
                    </div>
                  )}
                  {registerErrors.mobile && (
                    <p className="text-[9px] font-bold text-rose-300">{registerErrors.mobile.message}</p>
                  )}
                </div>

                {/* 3. Email */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-white block">Email Address *</label>
                  <Input
                    {...registerRegister('email')}
                    type="email"
                    placeholder="user@example.com"
                    className="h-9 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-lg px-2.5"
                  />
                  {registerErrors.email && (
                    <p className="text-[9px] font-bold text-rose-300">{registerErrors.email.message}</p>
                  )}
                </div>

                {/* 4. Password */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-white block">Password *</label>
                  <Input
                    {...registerRegister('password')}
                    type="password"
                    placeholder="Password@123"
                    className="h-9 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-lg px-2.5"
                  />
                  {registerErrors.password && (
                    <p className="text-[9px] font-bold text-rose-300">{registerErrors.password.message}</p>
                  )}
                </div>

                {/* Submit Register Button */}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-10 bg-[#0092b3] hover:bg-[#007d99] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md flex items-center justify-center gap-2 mt-2 cursor-pointer transition-all border border-white/20"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <RefreshCw className="h-4 w-4 animate-spin" /> REGISTERING ON BACKEND...
                    </span>
                  ) : (
                    <span>COMPLETE REGISTRATION & SIGN IN</span>
                  )}
                </Button>
              </form>
            )}

            {/* FORGOT PASSWORD FORM */}
            {authMode === 'forgot' && (
              <div className="space-y-3 pt-1 text-left">
                {!forgotOtpSent && (
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-white block">Registered Email Address</label>
                    <Input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="user@example.com"
                      className="h-9.5 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-3"
                    />
                    <Button
                      type="button"
                      disabled={otpLoading || !forgotEmail}
                      onClick={handleSendForgotOtp}
                      className="w-full h-9.5 bg-[#0092b3] hover:bg-[#007d99] text-white text-xs font-bold rounded-xl"
                    >
                      {otpLoading ? 'Sending OTP...' : 'Send Password Reset OTP'}
                    </Button>
                  </div>
                )}

                {forgotOtpSent && !forgotResetToken && (
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-white block">Enter Email OTP</label>
                    <Input
                      value={forgotOtp}
                      onChange={(e) => setForgotOtp(e.target.value)}
                      placeholder="6-digit OTP"
                      className="h-9.5 bg-white border border-slate-300 text-slate-900 font-semibold text-xs rounded-md px-3"
                    />
                    <Button
                      type="button"
                      disabled={otpLoading || !forgotOtp}
                      onClick={handleVerifyForgotOtp}
                      className="w-full h-9.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl"
                    >
                      {otpLoading ? 'Verifying...' : 'Verify OTP'}
                    </Button>
                  </div>
                )}

                {forgotResetToken && (
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-white block">New Password</label>
                    <Input
                      type="password"
                      value={forgotNewPassword}
                      onChange={(e) => setForgotNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="h-9.5 bg-white border border-slate-300 text-slate-900 font-semibold text-xs rounded-md px-3"
                    />
                    <Button
                      type="button"
                      disabled={isLoading}
                      onClick={handleResetPasswordSubmit}
                      className="w-full h-9.5 bg-[#0092b3] hover:bg-[#007d99] text-white text-xs font-bold rounded-xl"
                    >
                      {isLoading ? 'Resetting...' : 'Save New Password'}
                    </Button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="w-full text-center text-xs font-bold text-slate-300 hover:text-white pt-1"
                >
                  ← Back to Sign In
                </button>
              </div>
            )}
          </Card>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 w-full bg-black/40 backdrop-blur-md border-t border-white/10 px-6 py-2.5 flex items-center justify-between text-[11px] font-bold text-slate-300 shrink-0 font-outfit">
        <div>© 2026 Maytri Group. All rights reserved.</div>
        <div className="flex items-center gap-4">
          <span className="text-slate-400">API: maytri-channel-partner-backend.onrender.com</span>
          <span className="text-white font-extrabold">+91 40 6800 9999</span>
        </div>
      </footer>
    </div>
  )
}

export default AuthPage
