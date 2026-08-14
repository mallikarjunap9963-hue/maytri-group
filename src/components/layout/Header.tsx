import React, { useState, useEffect } from 'react'
import {
  Search,
  Plus,
  Bell,
  Calendar,
  ChevronDown,
  LogOut,
  User,
  Activity,
  CheckCircle2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/ui/avatar'
import { MaytriLogo } from '@/components/common/MaytriLogo'
import type { TabType } from '@/components/layout/Sidebar'
import { cn } from '@/lib/utils'
import { ApiService } from '@/services/apiService'

interface HeaderProps {
  darkMode?: boolean
  setDarkMode?: (val: boolean) => void
  searchQuery: string
  setSearchQuery: (val: string) => void
  selectedProject?: string
  setSelectedProject?: (val: string) => void
  onOpenAddLead: () => void
  onOpenScheduleVisit?: () => void
  currentUser: { name: string; email: string; role: string } | null
  onLogout: () => void
  activeTab?: TabType
  setActiveTab?: (tab: TabType) => void
  onNavigateToKyc?: () => void
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  onOpenAddLead,
  currentUser,
  onLogout,
}) => {
  // Live Partner Profile State from backend GET /api/partners/profile (with synchronous localStorage cache to prevent flicker)
  const [profileData, setProfileData] = useState<{
    name: string
    superiorCode: string
    designation: string
  } | null>(() => {
    const cachedName = localStorage.getItem('maytri_profile_name') || localStorage.getItem('maytri_last_user_name')
    const cachedCode = localStorage.getItem('maytri_profile_code')
    const cachedDesig = localStorage.getItem('maytri_profile_designation')
    if (cachedName && !cachedName.includes('@')) {
      return {
        name: cachedName,
        superiorCode: cachedCode || 'MAYTRIA02',
        designation: cachedDesig || 'CP_Head',
      }
    }
    return null
  })

  useEffect(() => {
    ApiService.getPartnerProfile().then((res) => {
      if (res.ok && res.data) {
        const p = res.data?.data || res.data?.profile || res.data
        const fullName =
          p.full_name ||
          `${p.user?.first_name || ''} ${p.user?.last_name || ''}`.trim() ||
          p.company_name ||
          ''

        const supCode =
          p.partner_code || p.superior_code || p.superior_info?.code || p.superior_info || ''

        const rawType = p.partner_type || p.designation || p.role || ''
        const desig =
          rawType === 'CP_HEAD'
            ? 'CP_Head'
            : rawType === 'CHANNEL_PARTNER'
              ? 'Channel Partner'
              : rawType || 'Partner'

        if (fullName || supCode) {
          setProfileData({
            name: fullName || 'Partner',
            superiorCode: supCode || 'MAYTRIA02',
            designation: desig || 'CP_Head',
          })
          if (fullName) {
            localStorage.setItem('maytri_profile_name', fullName)
            localStorage.setItem('maytri_last_user_name', fullName)
          }
          if (supCode) {
            localStorage.setItem('maytri_profile_code', supCode)
          }
          if (desig) {
            localStorage.setItem('maytri_profile_designation', desig)
          }
        }
      }
    })
  }, [])

  // Resolve clean human display name (never show raw email)
  const getDisplayName = (): string => {
    if (profileData?.name && !profileData.name.includes('@')) return profileData.name

    const cached = localStorage.getItem('maytri_profile_name') || localStorage.getItem('maytri_last_user_name')
    if (cached && !cached.includes('@')) return cached

    const raw = currentUser?.name || ''
    if (raw && !raw.includes('@')) return raw

    const email = currentUser?.email || ''
    if (email) {
      const stored =
        localStorage.getItem(`maytri_user_name_${email.toLowerCase()}`) ||
        localStorage.getItem('maytri_last_user_name')
      if (stored && !stored.includes('@')) return stored

      const prefix = email.split('@')[0]
      const words = prefix.replace(/[._0-9]/g, ' ').trim().split(/\s+/).filter(Boolean)
      if (words.length > 0) {
        return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
      }
    }

    return 'Partner'
  }

  const displayName = getDisplayName()

  return (
    <header className="sticky top-0 z-40 flex h-16 sm:h-18 w-full items-center justify-between border-b border-slate-200/90 bg-white/95 backdrop-blur-md px-4 sm:px-6 md:px-8 shadow-xs">
      {/* Brand Logo */}
      <div className="flex items-center gap-6">
        <MaytriLogo size="md" />
      </div>

      {/* Center Search Bar */}
      <div className="hidden lg:flex items-center flex-1 max-w-md mx-6">
        <div className="relative w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <Input
            placeholder="Search leads, project..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9.5 bg-slate-50/80 border-slate-200 text-xs font-semibold text-slate-900 placeholder:text-slate-500 focus-visible:ring-1 focus-visible:ring-[#0092b3] rounded-xl"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2 text-xs font-bold text-slate-500 hover:text-black"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Right Quick Actions */}
      <div className="flex items-center gap-3">
        <Button
          onClick={onOpenAddLead}
          size="sm"
          variant="default"
          className="gap-1.5 h-9.5 px-4 text-xs font-extrabold bg-[#0092b3] hover:bg-[#007d99] text-white shadow-sm rounded-xl cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Lead</span>
        </Button>

        <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block" />

        {/* User Profile Info with Live API Details */}
        <div className="flex items-center gap-2.5 pl-1 font-outfit">
          <Avatar
            fallback={displayName.slice(0, 2)?.toUpperCase() || 'MR'}
            className="h-9.5 w-9.5 bg-[#0092b3] text-white text-xs font-extrabold shadow-xs"
          />
          <div className="hidden md:block text-left">
            <div className="flex items-center gap-2">
              <p className="text-xs font-black text-slate-900 leading-tight">
                {displayName}
              </p>
              {(profileData?.superiorCode || 'MAYTRIA02') && (
                <span className="text-[10px] font-extrabold text-[#0092b3] bg-[#0092b3]/10 border border-[#0092b3]/30 px-2 py-0.5 rounded-full tracking-wide">
                  Code: {profileData?.superiorCode || 'MAYTRIA02'}
                </span>
              )}
            </div>
            <p className="text-[10px] font-bold text-slate-500 tracking-wide mt-0.5">
              Designation: <span className="text-[#0092b3] font-extrabold">{profileData?.designation || currentUser?.role || 'CP_Head'}</span>
            </p>
          </div>

          <button
            onClick={onLogout}
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
            title="Log out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  )
}
