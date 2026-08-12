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
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  ChevronDown,
  Check,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { ApiService, AuthToken } from '@/services/apiService'

// Zod Login Validation Schema
const loginSchema = z.object({
  email: z
    .string()
    .min(1, { message: 'Work email is required' })
    .email({ message: 'Please enter a valid work email' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters' }),
  role: z.enum(['Director', 'Sales Executive', 'Project Manager', 'Channel Partner']),
  rememberMe: z.boolean().optional(),
})

export type LoginFormValues = z.infer<typeof loginSchema>

// Zod Registration Validation Schema (Iris Channel Partner Registration)
const registerSchema = z.object({
  title: z.string().optional(),
  first_name: z.string().min(2, { message: 'First name is required' }),
  last_name: z.string().min(1, { message: 'Last name is required' }),
  phone: z.string().min(10, { message: 'Enter 10-digit mobile number' }),
  email: z.string().email({ message: 'Enter a valid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
  otp: z.string().optional(),
  aadhaar: z.string().optional(),
  panNumber: z.string().optional(),
  companyName: z.string().optional(),
  city: z.string().optional(),
})

export type RegisterFormValues = z.infer<typeof registerSchema>

const HERO_BACKGROUND_IMAGES = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2560&q=100',
  '/hero-bg.jpg',
  '/images/hero2.jpg',
]

interface GlassSelectOption {
  label: string
  value: string
}

interface GlassSelectProps {
  options: GlassSelectOption[]
  value: string
  onChange: (value: string) => void
  className?: string
}

const GlassSelect: React.FC<GlassSelectProps> = ({ options, value, onChange, className }) => {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)

  const selectedOption = options.find((opt) => opt.value === value) || options[0]

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full bg-white border border-slate-300 text-slate-900 font-semibold text-xs rounded-xl px-3.5 flex items-center justify-between shadow-xs cursor-pointer focus:outline-none focus:border-[#0092b3] focus:ring-1 focus:ring-[#0092b3] transition-all text-left",
          className
        )}
      >
        <span className="truncate">{selectedOption.label}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 text-slate-500 transition-transform duration-200 shrink-0 ml-1", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1 z-50 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden p-1 space-y-0.5 animate-in fade-in zoom-in-95 duration-150">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value)
                setIsOpen(false)
              }}
              className={cn(
                "w-full text-left px-3 py-2 text-xs font-semibold rounded-lg flex items-center justify-between cursor-pointer transition-colors",
                option.value === value
                  ? "bg-[#0092b3]/15 text-[#0092b3] font-bold"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <span>{option.label}</span>
              {option.value === value && <Check className="h-3.5 w-3.5 text-[#0092b3] shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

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
    watch: watchLogin,
    setValue: setValueLogin,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'vikram.reddy@maytrigroup.in',
      password: 'password123',
      role: 'Director',
      rememberMe: true,
    },
  })

  // React Hook Form for Register
  const {
    register: registerRegister,
    handleSubmit: handleSubmitRegister,
    formState: { errors: registerErrors },
    watch: watchRegister,
    setValue: setValueRegister,
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      title: 'Mr.',
      first_name: '',
      last_name: '',
      phone: '',
      email: '',
      password: 'Password@123',
      otp: '',
      aadhaar: '',
      panNumber: '',
      companyName: '',
      city: 'Hyderabad',
    },
  })

  const rawPhone = watchRegister('phone') || ''
  const cleanMobile = rawPhone.replace(/[^0-9]/g, '').slice(-10)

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
        setAuthSuccess(res.data?.message || 'OTP sent successfully to your mobile!')
      } else {
        const errorMsg =
          res.data?.errors?.mobile?.[0] ||
          res.data?.message ||
          'Failed to send OTP. Please verify your mobile number.'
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
    const otp = watchRegister('otp')
    if (!otp || otp.length < 4) {
      setAuthError('Please enter the OTP received on your mobile.')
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
        setAuthError(res.data?.message || 'Invalid or expired OTP. Please try again.')
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Error verifying OTP')
    } finally {
      setOtpLoading(false)
    }
  }

  // Handle Login Submit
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
            role: res.data.user?.role || data.role,
          })
        }, 500)
      } else {
        // Handle specific invalid credentials with friendly demo bypass option
        setAuthError(res.data?.message || 'Invalid credentials or user not found on backend.')
        setIsLoading(false)
      }
    } catch {
      setIsLoading(false)
      setAuthError('Backend connection timeout. You can use Quick Demo Access.')
    }
  }

  // Quick Demo Bypass
  const handleDemoLogin = (role: 'Director' | 'Sales Executive' | 'Channel Partner') => {
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      onLoginSuccess({
        name: role === 'Director' ? 'Vikram Reddy' : role === 'Sales Executive' ? 'Ananya Rao' : 'K. Nageshwara Chari',
        email: `${role.toLowerCase().replace(/\s+/g, '.')}@maytrigroup.in`,
        role,
      })
    }, 400)
  }

  // Handle Register Submit
  const onRegisterSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true)
    setAuthError(null)
    setAuthSuccess(null)

    try {
      const res = await ApiService.register({
        mobile: cleanMobile,
        email: data.email,
        password: data.password,
        first_name: data.first_name,
        last_name: data.last_name,
      })

      if (res.ok) {
        setAuthSuccess('Registration successful! Logging into your dashboard...')
        // Auto-login
        const loginRes = await ApiService.login(data.email, data.password)
        setTimeout(() => {
          setIsLoading(false)
          onLoginSuccess({
            name: `${data.first_name} ${data.last_name}`,
            email: data.email,
            role: 'Channel Partner',
          })
        }, 800)
      } else {
        const errorMsg =
          res.data?.errors?.mobile?.[0] ||
          res.data?.errors?.email?.[0] ||
          res.data?.message ||
          'Registration failed. Please check form details.'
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
      setAuthError(res.data?.message || 'Email not found.')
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
      setAuthError(res.data?.message || 'Invalid OTP.')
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
      setAuthError(res.data?.message || 'Failed to reset password.')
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
        {/* Light & Balanced Black Overlay Tint over Background Image */}
        <div className="absolute inset-0 bg-black/30 bg-gradient-to-t from-black/55 via-black/20 to-black/30" />
      </div>

      {/* TOP NAVBAR */}
      <header className="relative z-10 w-full bg-black/35 backdrop-blur-md border-b border-white/10 px-6 sm:px-10 flex items-center justify-between shrink-0 h-16 sm:h-18 font-outfit">
        <div className="flex items-center gap-3">
          <MaytriLogo size="md" />
          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live Backend Connected
          </span>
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
              Multi-project lead pipeline management, unit inventory matrix, site visit dispatch, and customer milestone billing connected to live backend API.
            </p>
          </div>
        </div>

        {/* HERO RIGHT GLASSMORPHISM FORM CARD */}
        <div className="relative w-full sm:w-[440px] max-w-[460px] shrink-0 my-auto py-1 font-outfit">
          <div className="absolute -top-6 -left-6 w-48 h-48 bg-white/10 rounded-full blur-3xl pointer-events-none" />

          <Card className="relative z-10 bg-white/12 backdrop-blur-3xl border-t border-l border-white/40 border-r border-b border-white/20 shadow-[0_15px_45px_0_rgba(0,0,0,0.5),inset_0_1px_1px_0_rgba(255,255,255,0.4)] rounded-3xl p-4 sm:p-5 space-y-2.5 text-white transition-all duration-300 hover:border-white/50 hover:shadow-[0_20px_50px_0_rgba(0,0,0,0.6),inset_0_1px_2px_0_rgba(255,255,255,0.5)] max-h-[calc(100vh-100px)] overflow-y-auto no-scrollbar font-outfit">
            {/* Header Title */}
            <div className="text-center space-y-1 pb-1 border-b border-white/15">
              <h2 className="text-base sm:text-lg font-black text-white tracking-tight drop-shadow-md font-outfit">
                {authMode === 'login'
                  ? 'Enterprise Staff & Partner Portal'
                  : authMode === 'register'
                  ? 'Iris Channel Partner Registration'
                  : 'Reset Account Password'}
              </h2>
              <p className="text-[11px] font-bold text-slate-200 tracking-wide">
                {authMode === 'login'
                  ? 'Sign in to access your CRM workspace'
                  : authMode === 'register'
                  ? 'Verify mobile & register with live API'
                  : 'Enter your registered email to reset'}
              </p>
            </div>

            {/* Error / Success Feedback Banners */}
            {authError && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-semibold animate-in fade-in">
                <AlertCircle className="h-4 w-4 text-rose-300 shrink-0" />
                <span className="flex-1">{authError}</span>
              </div>
            )}

            {authSuccess && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold animate-in fade-in">
                <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
                <span className="flex-1">{authSuccess}</span>
              </div>
            )}

            {/* LOGIN FORM */}
            {authMode === 'login' && (
              <form onSubmit={handleSubmitLogin(onLoginSubmit)} className="space-y-3 pt-1">
                {/* Email */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-white flex items-center gap-1.5 drop-shadow-sm">
                    <Mail className="h-3.5 w-3.5 text-slate-300" /> Work Email Address
                  </label>
                  <Input
                    {...registerLogin('email')}
                    type="email"
                    placeholder="vikram.reddy@maytrigroup.in"
                    className="h-9.5 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-500 font-semibold text-xs rounded-xl px-3.5 shadow-xs focus-visible:bg-white focus-visible:border-[#0092b3] focus-visible:ring-1 focus-visible:ring-[#0092b3] transition-all"
                  />
                  {loginErrors.email && (
                    <p className="text-[10px] font-bold text-rose-300">
                      {loginErrors.email.message}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-white flex items-center gap-1.5 drop-shadow-sm">
                      <Lock className="h-3.5 w-3.5 text-slate-300" /> Password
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
                      className="h-9.5 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-500 font-semibold text-xs rounded-xl px-3.5 pr-10 shadow-xs focus-visible:bg-white focus-visible:border-[#0092b3] focus-visible:ring-1 focus-visible:ring-[#0092b3] transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer transition-colors"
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

                {/* Role Designation */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-white flex items-center gap-1.5 drop-shadow-sm">
                    <User className="h-3.5 w-3.5 text-slate-300" /> Access Designation
                  </label>
                  <GlassSelect
                    options={[
                      { label: 'Senior Sales Director', value: 'Director' },
                      { label: 'Real Estate Advisor', value: 'Sales Executive' },
                      { label: 'Construction Manager', value: 'Project Manager' },
                      { label: 'Channel Partner', value: 'Channel Partner' },
                    ]}
                    value={watchLogin('role')}
                    onChange={(val) => setValueLogin('role', val as any)}
                    className="h-9.5"
                  />
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-10 bg-[#0092b3] hover:bg-[#007d99] text-white font-extrabold text-xs uppercase tracking-widest rounded-xl shadow-md flex items-center justify-center gap-2 mt-1 cursor-pointer transition-all border border-white/20"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                      AUTHENTICATING...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      SIGN IN TO CRM CONSOLE <ArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </Button>

                {/* Quick One-Click Demo Access */}
                <div className="pt-2 border-t border-white/15">
                  <p className="text-[10px] text-center text-slate-300 font-bold mb-1.5 uppercase tracking-wider">
                    Quick One-Click Demo Access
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

            {/* REGISTER FORM WITH LIVE BACKEND OTP */}
            {authMode === 'register' && (
              <form onSubmit={handleSubmitRegister(onRegisterSubmit)} className="space-y-2.5 pt-1 text-left font-outfit">
                {/* STEP 1: MOBILE & OTP VERIFICATION */}
                <div className="space-y-1.5 bg-white/5 p-2.5 rounded-xl border border-white/15">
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
                      {...registerRegister('phone')}
                      disabled={otpVerified}
                      placeholder="9900112233"
                      className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 flex-1"
                    />
                    {!otpVerified && (
                      <Button
                        type="button"
                        disabled={otpLoading || cleanMobile.length < 10}
                        onClick={handleSendOtp}
                        className="h-8 px-3 bg-[#0092b3] hover:bg-[#007d99] text-white text-[10px] font-bold rounded-md shrink-0 cursor-pointer"
                      >
                        {otpLoading ? <RefreshCw className="h-3 w-3 animate-spin" /> : otpSent ? 'Resend' : 'Send OTP'}
                      </Button>
                    )}
                  </div>

                  {otpSent && !otpVerified && (
                    <div className="flex gap-2 pt-1 animate-in fade-in">
                      <Input
                        {...registerRegister('otp')}
                        placeholder="Enter 6-digit OTP"
                        className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 flex-1"
                      />
                      <Button
                        type="button"
                        disabled={otpLoading}
                        onClick={handleVerifyOtp}
                        className="h-8 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-md shrink-0 cursor-pointer"
                      >
                        Verify
                      </Button>
                    </div>
                  )}
                </div>

                {/* STEP 2: USER DETAILS */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-0.5">
                    <label className="text-[10px] font-bold text-white block">First Name *</label>
                    <Input
                      {...registerRegister('first_name')}
                      placeholder="First Name"
                      className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[10px] font-bold text-white block">Last Name *</label>
                    <Input
                      {...registerRegister('last_name')}
                      placeholder="Last Name"
                      className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-0.5">
                    <label className="text-[10px] font-bold text-white block">Email Address *</label>
                    <Input
                      {...registerRegister('email')}
                      type="email"
                      placeholder="partner@example.com"
                      className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[10px] font-bold text-white block">Password *</label>
                    <Input
                      {...registerRegister('password')}
                      type="password"
                      placeholder="Password@123"
                      className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-0.5">
                    <label className="text-[10px] font-bold text-white block">Company Name</label>
                    <Input
                      {...registerRegister('companyName')}
                      placeholder="Real Estate Agency"
                      className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[10px] font-bold text-white block">City</label>
                    <Input
                      {...registerRegister('city')}
                      placeholder="Hyderabad"
                      className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5"
                    />
                  </div>
                </div>

                {/* Submit Register Button */}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-9 bg-[#0092b3] hover:bg-[#007d99] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md flex items-center justify-center gap-2 mt-2 cursor-pointer transition-all border border-white/20"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <RefreshCw className="h-4 w-4 animate-spin" /> REGISTERING...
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
                      placeholder="email@maytrigroup.in"
                      className="h-9 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-3"
                    />
                    <Button
                      type="button"
                      disabled={otpLoading || !forgotEmail}
                      onClick={handleSendForgotOtp}
                      className="w-full h-9 bg-[#0092b3] hover:bg-[#007d99] text-white text-xs font-bold rounded-xl"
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
                      className="h-9 bg-white border border-slate-300 text-slate-900 font-semibold text-xs rounded-md px-3"
                    />
                    <Button
                      type="button"
                      disabled={otpLoading || !forgotOtp}
                      onClick={handleVerifyForgotOtp}
                      className="w-full h-9 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl"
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
                      className="h-9 bg-white border border-slate-300 text-slate-900 font-semibold text-xs rounded-md px-3"
                    />
                    <Button
                      type="button"
                      disabled={isLoading}
                      onClick={handleResetPasswordSubmit}
                      className="w-full h-9 bg-[#0092b3] hover:bg-[#007d99] text-white text-xs font-bold rounded-xl"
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
