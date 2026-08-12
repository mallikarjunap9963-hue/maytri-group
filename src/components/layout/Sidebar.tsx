import React from 'react'
import {
  LayoutDashboard,
  Users,
  Activity,
  UserCheck,
  PhoneCall,
  TrendingUp,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export type TabType = 'overview' | 'users' | 'activities' | 'partners'

interface SidebarProps {
  activeTab: TabType
  setActiveTab: (tab: TabType) => void
  unreadVisitsCount: number
  activeLeadsCount: number
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
}) => {
  const menuItems = [
    {
      id: 'overview' as TabType,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'users' as TabType,
      label: 'Users Accounts',
      icon: Users,
      badge: '7 Total',
    },
    {
      id: 'activities' as TabType,
      label: 'Lead Activities',
      icon: Activity,
      badge: '5 Active',
    },
    {
      id: 'partners' as TabType,
      label: 'Channel Partners',
      icon: UserCheck,
      badge: '5 Total',
    },
  ]

  return (
    <aside className="w-64 shrink-0 border-r border-slate-200 bg-white flex flex-col justify-between p-4 py-6 hidden md:flex">
      {/* Navigation Links */}
      <div className="space-y-6">
        <div>
          <nav className="space-y-2.5">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = activeTab === item.id

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    'w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-left',
                    isActive
                      ? 'bg-[#0092b3] text-white shadow-md shadow-[#0092b3]/20 font-extrabold'
                      : 'text-slate-700 hover:bg-slate-100/80 hover:text-[#0092b3]'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={cn(
                        'h-4.5 w-4.5',
                        isActive ? 'text-white' : 'text-[#0092b3]'
                      )}
                    />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={cn(
                        'px-2 py-0.5 text-[10px] rounded-md font-bold',
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Footer Info */}
      <div className="border-t border-slate-200 pt-3 px-2 space-y-1">
        <div className="flex items-center justify-between text-xs text-slate-900 font-bold">
          <span className="flex items-center gap-1.5 text-slate-900">
            <PhoneCall className="h-3.5 w-3.5 text-[#2a94b5]" /> Sales Desk
          </span>
          <span className="font-extrabold text-slate-900">+91 40 6800 9999</span>
        </div>
        <p className="text-[10px] text-slate-700 font-semibold text-center">
          Maytri Group CRM v3.2
        </p>
      </div>
    </aside>
  )
}
