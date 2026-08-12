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
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Zod Login Validation Schema
const loginSchema = z.object({
  email: z
    .string()
    .min(1, { message: 'Work email is required' })
    .email({ message: 'Please enter a valid work email' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters' }),
  role: z.enum(['Director', 'Sales Executive', 'Project Manager']),
  rememberMe: z.boolean().optional(),
})

export type LoginFormValues = z.infer<typeof loginSchema>

// Zod Registration Validation Schema (Iris Channel Partner Registration)
const registerSchema = z.object({
  title: z.string().optional(),
  name: z.string().min(2, { message: 'Name is required' }),
  phone: z.string().min(10, { message: 'Enter a valid phone number' }),
  email: z.string().email({ message: 'Enter a valid email address' }),
  alternatePhone: z.string().optional(),
  aadhaar: z.string().min(12, { message: 'Enter valid 12-digit Aadhaar number' }),
  panNumber: z.string().optional(),
  occupation: z.string().optional(),
  reraNumber: z.string().optional(),
  companyName: z.string().optional(),
  // Address Details
  houseNo: z.string().optional(),
  street: z.string().optional(),
  country: z.string().optional(),
  state: z.string().optional(),
  city: z.string().optional(),
  zipCode: z.string().optional(),
})

export type RegisterFormValues = z.infer<typeof registerSchema>

const HERO_BACKGROUND_IMAGES = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2560&q=100', // Modern Luxury Villa Exterior
  '/hero-bg.jpg', // Ambhuja By Maytri Entrance Arch
  '/images/hero2.jpg', // Hero 2 Project Showcase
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
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [currentBgIndex, setCurrentBgIndex] = useState(0)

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

  // React Hook Form for Register (Iris Channel Partner Registration)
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
      name: '',
      phone: '',
      email: '',
      alternatePhone: '',
      aadhaar: '',
      panNumber: '',
      occupation: '',
      reraNumber: '',
      companyName: '',
      houseNo: '',
      street: '',
      country: 'India',
      state: 'Telangana',
      city: 'Hyderabad',
      zipCode: '',
    },
  })

  const onLoginSubmit = (data: LoginFormValues) => {
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      onLoginSuccess({
        name: data.email.split('@')[0].replace('.', ' '),
        email: data.email,
        role: data.role,
      })
    }, 600)
  }

  const onRegisterSubmit = (data: RegisterFormValues) => {
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      onLoginSuccess({
        name: `${data.title ? data.title + ' ' : ''}${data.name}`,
        email: data.email,
        role: 'Channel Partner',
      })
    }, 700)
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

      {/* TOP NAVBAR (WITH REGISTER / SIGN IN TOGGLE BUTTON) */}
      <header className="relative z-10 w-full bg-black/35 backdrop-blur-md border-b border-white/10 px-6 sm:px-10 flex items-center justify-between shrink-0 h-16 sm:h-18 font-outfit">
        <div className="flex items-center">
          <MaytriLogo size="md" />
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="text-xs font-semibold text-slate-200 hidden sm:inline tracking-wide">
            {authMode === 'login' ? "Don’t have a staff account?" : 'Already have a staff account?'}
          </span>
          <Button
            type="button"
            onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
            className="bg-[#0092b3] hover:bg-[#007d99] text-white font-bold text-xs h-9 px-4 rounded-xl shadow-lg shadow-[#0092b3]/30 border border-cyan-300/30 cursor-pointer transition-all tracking-wider uppercase"
          >
            {authMode === 'login' ? 'Register Staff' : 'Sign In'}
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
          {/* Soft White Ambient Glow Orb behind Glass Card */}
          <div className="absolute -top-6 -left-6 w-48 h-48 bg-white/10 rounded-full blur-3xl pointer-events-none" />

          <Card className="relative z-10 bg-white/12 backdrop-blur-3xl border-t border-l border-white/40 border-r border-b border-white/20 shadow-[0_15px_45px_0_rgba(0,0,0,0.5),inset_0_1px_1px_0_rgba(255,255,255,0.4)] rounded-3xl p-4 sm:p-5 space-y-2.5 text-white transition-all duration-300 hover:border-white/50 hover:shadow-[0_20px_50px_0_rgba(0,0,0,0.6),inset_0_1px_2px_0_rgba(255,255,255,0.5)] max-h-[calc(100vh-100px)] overflow-y-auto no-scrollbar font-outfit">
            {/* Header Title */}
            <div className="text-center space-y-1 pb-1 border-b border-white/15">
              <h2 className="text-base sm:text-lg font-black text-white tracking-tight drop-shadow-md font-outfit">
                {authMode === 'login' ? 'Enterprise Staff Portal' : 'Register as Channel Partner'}
              </h2>
              <p className="text-[11px] font-bold text-slate-200 tracking-wide">
                {authMode === 'login'
                  ? 'Sign in to access your CRM workspace'
                  : 'Iris Channel Partner Registration'}
              </p>
            </div>

            {/* LOGIN FORM */}
            {authMode === 'login' ? (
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
                    <a
                      href="#forgot"
                      onClick={(e) => {
                        e.preventDefault()
                        alert('Please contact IT Desk at it@maytrigroup.in to reset credentials.')
                      }}
                      className="text-[11px] font-bold text-slate-200 hover:text-white hover:underline transition-colors"
                    >
                      Forgot Password?
                    </a>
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
                      className="absolute right-3.5 top-2.5 text-slate-300 hover:text-white cursor-pointer transition-colors"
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
                    ]}
                    value={watchLogin('role')}
                    onChange={(val) => setValueLogin('role', val as any)}
                    className="h-9.5"
                  />
                </div>

                {/* Remember Me */}
                <div className="pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      {...registerLogin('rememberMe')}
                      type="checkbox"
                      className="h-3.5 w-3.5 rounded border-white/40 accent-[#0092b3] bg-white/10 cursor-pointer"
                    />
                    <span className="text-[11px] font-bold text-white">Keep me logged in</span>
                  </label>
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
              </form>
            ) : (
              /* REGISTER FORM (IRIS CHANNEL PARTNER - VERTICAL 2-COLUMN NO VISIBLE SCROLLBAR) */
              <form onSubmit={handleSubmitRegister(onRegisterSubmit)} className="space-y-2.5 pt-1 text-left font-outfit">
                {/* SECTION 1: BASIC DETAILS */}
                <div className="space-y-1.5">
                  <div className="bg-[#0092b3] text-white font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md shadow-xs flex items-center justify-between">
                    <span>Basic details</span>
                    <User className="h-3 w-3 opacity-80" />
                  </div>

                  {/* Title & Name */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">Title</label>
                      <GlassSelect
                        options={[
                          { label: 'Title', value: '' },
                          { label: 'Mr.', value: 'Mr.' },
                          { label: 'Ms.', value: 'Ms.' },
                          { label: 'Mrs.', value: 'Mrs.' },
                          { label: 'Dr.', value: 'Dr.' },
                        ]}
                        value={watchRegister('title') || ''}
                        onChange={(val) => setValueRegister('title', val)}
                        className="h-8 text-xs rounded-md px-2.5"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">Name *</label>
                      <Input
                        {...registerRegister('name')}
                        placeholder="Name"
                        className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 focus-visible:bg-white focus-visible:border-[#0092b3]"
                      />
                      {registerErrors.name && (
                        <p className="text-[8px] font-bold text-rose-300">{registerErrors.name.message}</p>
                      )}
                    </div>
                  </div>

                  {/* Phone & Email */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">Phone *</label>
                      <Input
                        {...registerRegister('phone')}
                        placeholder="+91 81234 56789"
                        className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 focus-visible:bg-white focus-visible:border-[#0092b3]"
                      />
                      {registerErrors.phone && (
                        <p className="text-[8px] font-bold text-rose-300">{registerErrors.phone.message}</p>
                      )}
                    </div>
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">Email *</label>
                      <Input
                        {...registerRegister('email')}
                        type="email"
                        placeholder="eg. abc@iris.com"
                        className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 focus-visible:bg-white focus-visible:border-[#0092b3]"
                      />
                      {registerErrors.email && (
                        <p className="text-[8px] font-bold text-rose-300">{registerErrors.email.message}</p>
                      )}
                    </div>
                  </div>

                  {/* Alternate Number & Aadhaar */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">Alternate Number</label>
                      <Input
                        {...registerRegister('alternatePhone')}
                        placeholder="+91 81234 56789"
                        className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 focus-visible:bg-white focus-visible:border-[#0092b3]"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">Aadhaar *</label>
                      <Input
                        {...registerRegister('aadhaar')}
                        placeholder="Aadhaar"
                        className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 focus-visible:bg-white focus-visible:border-[#0092b3]"
                      />
                      {registerErrors.aadhaar && (
                        <p className="text-[8px] font-bold text-rose-300">{registerErrors.aadhaar.message}</p>
                      )}
                    </div>
                  </div>

                  {/* PAN Number & Occupation */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">PAN Number</label>
                      <Input
                        {...registerRegister('panNumber')}
                        placeholder="eg. AAAPR1111A"
                        className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 focus-visible:bg-white focus-visible:border-[#0092b3]"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">Occupation</label>
                      <Input
                        {...registerRegister('occupation')}
                        placeholder="Occupation"
                        className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 focus-visible:bg-white focus-visible:border-[#0092b3]"
                      />
                    </div>
                  </div>

                  {/* RERA Registration & Company Name */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">RERA Registration Number</label>
                      <Input
                        {...registerRegister('reraNumber')}
                        placeholder="RERA"
                        className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 focus-visible:bg-white focus-visible:border-[#0092b3]"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">Company Name</label>
                      <Input
                        {...registerRegister('companyName')}
                        placeholder="Company Name"
                        className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 focus-visible:bg-white focus-visible:border-[#0092b3]"
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 2: ADDRESS */}
                <div className="space-y-1.5 pt-1">
                  <div className="bg-[#0092b3] text-white font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md shadow-xs flex items-center justify-between">
                    <span>Address</span>
                  </div>

                  {/* House/Flat & Street */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">House/Flat/Company</label>
                      <Input
                        {...registerRegister('houseNo')}
                        placeholder="House/Flat/Company"
                        className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 focus-visible:bg-white focus-visible:border-[#0092b3]"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">Street</label>
                      <Input
                        {...registerRegister('street')}
                        placeholder="Street"
                        className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 focus-visible:bg-white focus-visible:border-[#0092b3]"
                      />
                    </div>
                  </div>

                  {/* Country & State */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">Country</label>
                      <GlassSelect
                        options={[
                          { label: 'Select country', value: '' },
                          { label: 'India', value: 'India' },
                          { label: 'UAE', value: 'United Arab Emirates' },
                          { label: 'USA', value: 'USA' },
                          { label: 'Singapore', value: 'Singapore' },
                        ]}
                        value={watchRegister('country') || 'India'}
                        onChange={(val) => setValueRegister('country', val)}
                        className="h-8 text-xs rounded-md px-2.5"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">State / Region</label>
                      <GlassSelect
                        options={[
                          { label: '-', value: '' },
                          { label: 'Telangana', value: 'Telangana' },
                          { label: 'Andhra Pradesh', value: 'Andhra Pradesh' },
                          { label: 'Karnataka', value: 'Karnataka' },
                          { label: 'Maharashtra', value: 'Maharashtra' },
                        ]}
                        value={watchRegister('state') || 'Telangana'}
                        onChange={(val) => setValueRegister('state', val)}
                        className="h-8 text-xs rounded-md px-2.5"
                      />
                    </div>
                  </div>

                  {/* City & Zip Code */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">City</label>
                      <GlassSelect
                        options={[
                          { label: 'Please select', value: '' },
                          { label: 'Hyderabad', value: 'Hyderabad' },
                          { label: 'Secunderabad', value: 'Secunderabad' },
                          { label: 'Vijayawada', value: 'Vijayawada' },
                          { label: 'Bangalore', value: 'Bangalore' },
                        ]}
                        value={watchRegister('city') || 'Hyderabad'}
                        onChange={(val) => setValueRegister('city', val)}
                        className="h-8 text-xs rounded-md px-2.5"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-white block">Zip / Pin Code</label>
                      <Input
                        {...registerRegister('zipCode')}
                        placeholder="eg. 4110045"
                        className="h-8 bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-semibold text-xs rounded-md px-2.5 focus-visible:bg-white focus-visible:border-[#0092b3]"
                      />
                    </div>
                  </div>
                </div>

                {/* Submit Button & Links */}
                <div className="pt-1.5 space-y-2">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-9 bg-[#0092b3] hover:bg-[#007d99] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md flex items-center justify-center gap-1.5 cursor-pointer transition-all border border-white/20"
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center gap-1.5">
                        <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                        REGISTERING...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-1.5">
                        REGISTER NOW <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </Button>

                  <div className="text-center text-[11px] font-bold text-white">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => setAuthMode('login')}
                      className="text-cyan-300 hover:text-white underline cursor-pointer font-bold"
                    >
                      Login here
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* RERA Notice Footer Note */}
            <div className="pt-1.5 text-center text-[10px] font-semibold text-slate-200 flex items-center justify-center gap-1 border-t border-white/15">
              <ShieldCheck className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
              <span>Maytri Construction is registered on <a href="https://rera.telangana.gov.in/" target="_blank" rel="noreferrer" className="text-cyan-300 underline font-bold hover:text-white">rera.telangana.gov.in</a></span>
            </div>
          </Card>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 w-full py-1.5 text-center text-[11px] font-semibold text-slate-300 bg-slate-950/40 backdrop-blur-md border-t border-white/10 shrink-0 h-8 flex items-center justify-center">
        © 2026 Maytri Group. All rights reserved. Real Estate CRM Console v3.2
      </footer>
    </div>
  )
}
