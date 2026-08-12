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
import { PROJECTS } from '@/data/crmData'
import { MaytriLogo } from '@/components/common/MaytriLogo'
import type { TabType } from '@/components/layout/Sidebar'
import { cn } from '@/lib/utils'
import { ApiService } from '@/services/apiService'

interface HeaderProps {
  darkMode: boolean
  setDarkMode: (val: boolean) => void
  searchQuery: string
  setSearchQuery: (val: string) => void
  selectedProject: string
  setSelectedProject: (val: string) => void
  onOpenAddLead: () => void
  onOpenScheduleVisit: () => void
  currentUser: { name: string; email: string; role: string } | null
  onLogout: () => void
  activeTab: TabType
  setActiveTab: (tab: TabType) => void
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  selectedProject,
  setSelectedProject,
  onOpenAddLead,
  onOpenScheduleVisit,
  currentUser,
  onLogout,
  activeTab,
  setActiveTab,
}) => {
  const [isBackendLive, setIsBackendLive] = useState(true)

  useEffect(() => {
    async function checkApi() {
      const isAlive = await ApiService.checkHealth()
      setIsBackendLive(isAlive)
    }
    checkApi()
  }, [])

  return (
    <header className="sticky top-0 z-40 flex h-16 sm:h-18 w-full items-center justify-between border-b border-slate-200/90 bg-white/95 backdrop-blur-md px-4 sm:px-6 md:px-8 shadow-xs">
      {/* Brand Logo & API Status Indicator */}
      <div className="flex items-center gap-4">
        <MaytriLogo size="md" />
        <span
          title="Backend: https://maytri-channel-partner-backend.onrender.com"
          className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-300"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>API Connected</span>
        </span>
      </div>

      {/* Center Search & Global Project Selector */}
      <div className="hidden lg:flex items-center gap-3 flex-1 max-w-md mx-6">
        {/* Project Selector Dropdown */}
        <div className="relative">
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="h-9.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 pr-8 text-xs font-bold text-slate-800 appearance-none focus:outline-none focus:ring-1 focus:ring-[#0092b3] cursor-pointer"
          >
            <option value="ALL">All Projects (5)</option>
            {PROJECTS.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-3 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
        </div>

        {/* Global Search Bar */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <Input
            placeholder="Search leads, phone, project..."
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
          className="gap-1.5 h-9.5 px-3.5 text-xs font-extrabold bg-[#0092b3] hover:bg-[#007d99] text-white shadow-sm rounded-xl cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Lead</span>
        </Button>

        <Button
          onClick={onOpenScheduleVisit}
          size="sm"
          variant="outline"
          className="gap-1.5 h-9.5 px-3.5 text-xs font-bold hidden md:flex border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 shadow-xs rounded-xl cursor-pointer"
        >
          <Calendar className="h-4 w-4 text-[#0092b3]" />
          <span className="text-slate-800 font-bold">Site Visit</span>
        </Button>

        <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block" />

        {/* User Profile */}
        <div className="flex items-center gap-2 pl-1">
          <Avatar fallback={currentUser?.name?.slice(0, 2)?.toUpperCase() || 'VR'} className="h-9.5 w-9.5 bg-[#0092b3] text-white text-xs font-extrabold" />
          <div className="hidden xl:block text-left">
            <p className="text-xs font-extrabold text-slate-900 leading-tight">
              Welcome {currentUser?.name || 'Sai Kiran Goud'}
            </p>
            <p className="text-[10px] text-[#0092b3] font-bold">
              {currentUser?.role || 'Senior Director'}
            </p>
          </div>

          <button
            onClick={onLogout}
            className="p-2 text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
            title="Log out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  )
}
