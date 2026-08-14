import React, { useState, useEffect } from 'react'
import {
  Building2,
  Users,
  TrendingUp,
  Plus,
  RefreshCw,
  MapPin,
  CheckCircle2,
  Info,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ApiService } from '@/services/apiService'
import { MiniLoader } from '@/components/common/MiniLoader'
import { ProjectDetailsModal } from '@/components/modals/ProjectDetailsModal'
import type { Project, Lead } from '@/data/appData'

interface OverviewTabProps {
  onNavigateTab?: (tab: any) => void
  onOpenAddLead: (projectName?: string) => void
  onOpenScheduleVisit?: () => void
  selectedProject?: string
  refreshKey?: number
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  onNavigateTab,
  onOpenAddLead,
  selectedProject,
  refreshKey,
}) => {
  const [loading, setLoading] = useState<boolean>(true)
  const [projects, setProjects] = useState<Project[]>([])
  const [leads, setLeads] = useState<Lead[]>([])

  // Modal States (Project specifications only)
  const [selectedProjectForModal, setSelectedProjectForModal] = useState<Project | null>(null)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)

  const loadData = async () => {
    setLoading(true)
    try {
      const [fetchedProjects, fetchedLeads] = await Promise.all([
        ApiService.getProjects(),
        ApiService.getLeads(),
      ])
      setProjects(fetchedProjects || [])
      setLeads(fetchedLeads || [])
    } catch (err) {
      console.warn('Error loading overview data:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [refreshKey])

  // Filter projects if a project is selected
  const filteredProjects = selectedProject && selectedProject !== 'ALL'
    ? projects.filter((p) => p.name.toLowerCase().includes(selectedProject.toLowerCase()))
    : projects

  if (loading) {
    return <MiniLoader />
  }

  return (
    <div className="space-y-6 text-slate-900">
      {/* TOP KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="border border-slate-200 shadow-xs bg-white rounded-2xl p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Portfolio Projects</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{projects.length}</h3>
              <p className="text-[11px] font-semibold text-emerald-600 mt-1 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> All Active on Portal
              </p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-[#0092b3]/10 text-[#0092b3] flex items-center justify-center font-bold">
              <Building2 className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card className="border border-slate-200 shadow-xs bg-white rounded-2xl p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Leads Sourced</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{leads.length}</h3>
              <p className="text-[11px] font-semibold text-[#0092b3] mt-1 flex items-center gap-1">
                <TrendingUp className="h-3.5 w-3.5" /> Real-time Sync
              </p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-[#0092b3]/10 text-[#0092b3] flex items-center justify-center font-bold">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* CHANNEL PARTNER PERFORMANCE TABLE (PROJECTS & LEADS) */}
      <Card className="border border-slate-200 shadow-sm bg-white overflow-hidden rounded-2xl">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 pt-4 px-5 border-b border-slate-100 gap-2">
          <div>
            <CardTitle className="text-base font-extrabold text-slate-900 tracking-tight">
              Channel Partner Performance
            </CardTitle>
            <CardDescription className="text-xs font-semibold text-slate-500 mt-0.5">
              Live projects portfolio, specifications, and assigned lead counts
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={loadData}
              variant="outline"
              size="sm"
              className="h-8.5 border-slate-200 text-slate-700 hover:text-[#0092b3] hover:bg-slate-50 font-bold text-xs gap-1.5 rounded-xl px-3 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#0092b3]" />
              <span>Refresh</span>
            </Button>
            <Button
              onClick={() => onOpenAddLead()}
              size="sm"
              className="h-8.5 bg-[#0092b3] hover:bg-[#007d99] text-white font-extrabold text-xs gap-1.5 rounded-xl px-3.5 cursor-pointer shadow-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Lead</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#0092b3] text-white font-semibold text-[11px] tracking-wide">
                <th className="py-3.5 px-6 font-bold border-r border-cyan-400/30">Project</th>
                <th className="py-3.5 px-6 text-center font-bold w-52">Leads</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={2} className="py-12 text-center text-slate-400 font-medium text-xs">
                    No active projects found. Projects registered in backend will appear here automatically.
                  </td>
                </tr>
              ) : (
                filteredProjects.map((p, idx) => {
                  // Count leads for this project
                  const projLeads = leads.filter(
                    (l) =>
                      l.project?.toLowerCase().includes(p.name.toLowerCase()) ||
                      p.name.toLowerCase().includes(l.project?.toLowerCase())
                  )

                  return (
                    <tr
                      key={p.id}
                      className={cn(
                        'hover:bg-[#0092b3]/5 transition-colors',
                        idx % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'
                      )}
                    >
                    <td className="py-4 px-6 border-r border-slate-100">
                      <div className="flex items-start gap-3.5">
                        <div className="h-10 w-10 rounded-2xl bg-[#0092b3]/10 text-[#0092b3] flex items-center justify-center font-bold shrink-0 mt-0.5 shadow-xs">
                          <Building2 className="h-5 w-5" />
                        </div>
                        <div className="space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-sm font-black text-slate-900">{p.name}</span>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedProjectForModal(p)
                                setIsDetailsModalOpen(true)
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-extrabold text-[#0092b3] hover:text-[#007d99] bg-[#0092b3]/10 hover:bg-[#0092b3]/20 rounded-lg border border-[#0092b3]/20 transition-all cursor-pointer shadow-2xs"
                            >
                              <Info className="h-3 w-3 text-[#0092b3]" />
                              <span>View More</span>
                            </button>
                          </div>
                          {p.description ? (
                            <p className="text-xs text-slate-500 font-medium line-clamp-2 max-w-2xl leading-relaxed">
                              {p.description}
                            </p>
                          ) : (
                            <p className="text-xs text-slate-400 font-normal italic">
                              {p.location ? `Located at ${p.location}` : 'No description provided.'}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-center font-black text-slate-900">
                      <div className="flex items-center justify-center gap-2">
                        <span className="inline-flex items-center justify-center min-w-[2.25rem] px-3 py-1 rounded-full bg-[#0092b3]/10 text-[#0092b3] font-black text-sm">
                          {projLeads.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (onNavigateTab) {
                              onNavigateTab('leads')
                            }
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-extrabold text-[#0092b3] hover:text-white bg-[#0092b3]/10 hover:bg-[#0092b3] rounded-lg border border-[#0092b3]/20 transition-all cursor-pointer shadow-2xs"
                        >
                          <Users className="h-3 w-3" />
                          <span>View Leads</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              }))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* PROJECT DETAILS MODAL */}
      <ProjectDetailsModal
        project={selectedProjectForModal}
        leads={leads}
        isOpen={isDetailsModalOpen}
        onClose={() => {
          setIsDetailsModalOpen(false)
          setSelectedProjectForModal(null)
        }}
        onOpenAddLead={onOpenAddLead}
      />
    </div>
  )
}

export default OverviewTab
