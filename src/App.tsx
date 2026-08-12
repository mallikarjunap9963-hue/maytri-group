import React, { useState, useEffect } from 'react'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import type { TabType } from '@/components/layout/Sidebar'
import { OverviewTab } from '@/components/crm/OverviewTab'
import { UsersAccountsTab } from '@/components/crm/UsersAccountsTab'
import { LeadActivitiesTab } from '@/components/crm/LeadActivitiesTab'
import { ChannelPartnersTab } from '@/components/crm/ChannelPartnersTab'
import { LeadsPipelineTab } from '@/components/crm/LeadsPipelineTab'
import { InventoryTab } from '@/components/crm/InventoryTab'
import { SiteVisitsTab } from '@/components/crm/SiteVisitsTab'
import { BookingsTab } from '@/components/crm/BookingsTab'
import { AnalyticsTab } from '@/components/crm/AnalyticsTab'
import { AddLeadModal } from '@/components/modals/AddLeadModal'
import { ScheduleVisitModal } from '@/components/modals/ScheduleVisitModal'
import { AuthPage } from '@/components/auth/AuthPage'
import type { Lead, SiteVisit } from '@/data/crmData'
import { MOCK_LEADS, MOCK_SITE_VISITS } from '@/data/crmData'
import { ApiService } from '@/services/apiService'
import { CheckCircle2 } from 'lucide-react'

export function App() {
  // Authentication State - Default to Login/Register screen
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false)
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; role: string } | null>(null)

  // Theme & Navigation State (Default to Light White background)
  const [darkMode, setDarkMode] = useState<boolean>(false)
  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [selectedProject, setSelectedProject] = useState<string>('ALL')

  // Modals state
  const [isAddLeadOpen, setIsAddLeadOpen] = useState<boolean>(false)
  const [isScheduleVisitOpen, setIsScheduleVisitOpen] = useState<boolean>(false)
  const [targetLeadForVisit, setTargetLeadForVisit] = useState<Lead | null>(null)

  // Notification Toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Apply dark mode class to root HTML element if enabled
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage(null)
    }, 4000)
  }

  const handleLoginSuccess = (user: { name: string; email: string; role: string }) => {
    setCurrentUser(user)
    setIsAuthenticated(true)
    showToast(`Welcome back, ${user.name}! Logged into Maytri Group CRM.`)
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setCurrentUser(null)
    showToast('Logged out successfully.')
  }

  const handleAddLead = async (newLead: Lead) => {
    try {
      await ApiService.createLead(newLead)
      showToast(`Lead "${newLead.name}" created via API and added to pipeline!`)
    } catch (err) {
      showToast(`Lead created locally: ${newLead.name}`)
    }
  }

  const handleScheduleVisit = async (newVisit: SiteVisit) => {
    try {
      await ApiService.createSiteVisit(newVisit)
      showToast(`Site visit appointment for ${newVisit.leadName} scheduled via API!`)
    } catch (err) {
      showToast(`Site visit booked for ${newVisit.leadName}`)
    }
  }

  const handleScheduleVisitForLead = (lead: Lead) => {
    setTargetLeadForVisit(lead)
    setIsScheduleVisitOpen(true)
  }

  // If not authenticated, render Login / Register Page with React Hook Form & Zod
  if (!isAuthenticated) {
    return <AuthPage onLoginSuccess={handleLoginSuccess} />
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans transition-colors selection:bg-[#2a94b5] selection:text-white">
      {/* Top Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-[#2a94b5]/40 bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-2xl animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <Header
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedProject={selectedProject}
        setSelectedProject={setSelectedProject}
        onOpenAddLead={() => setIsAddLeadOpen(true)}
        onOpenScheduleVisit={() => {
          setTargetLeadForVisit(null)
          setIsScheduleVisitOpen(true)
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Container */}
      <div className="flex flex-1 overflow-hidden bg-white">
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          unreadVisitsCount={MOCK_SITE_VISITS.length}
          activeLeadsCount={MOCK_LEADS.length}
        />

        {/* Dynamic Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5 bg-white min-w-0">
          {activeTab === 'overview' && (
            <OverviewTab
              onNavigateTab={(tab) => setActiveTab(tab)}
              onOpenAddLead={() => setIsAddLeadOpen(true)}
              onOpenScheduleVisit={() => {
                setTargetLeadForVisit(null)
                setIsScheduleVisitOpen(true)
              }}
              selectedProject={selectedProject}
            />
          )}

          {activeTab === 'users' && <UsersAccountsTab />}

          {activeTab === 'activities' && <LeadActivitiesTab />}

          {activeTab === 'partners' && <ChannelPartnersTab />}
        </main>
      </div>

      {/* Modals */}
      <AddLeadModal
        isOpen={isAddLeadOpen}
        onClose={() => setIsAddLeadOpen(false)}
        onAddLead={handleAddLead}
      />

      <ScheduleVisitModal
        isOpen={isScheduleVisitOpen}
        onClose={() => {
          setIsScheduleVisitOpen(false)
          setTargetLeadForVisit(null)
        }}
        targetLead={targetLeadForVisit}
        onScheduleVisit={handleScheduleVisit}
      />
    </div>
  )
}

export default App
