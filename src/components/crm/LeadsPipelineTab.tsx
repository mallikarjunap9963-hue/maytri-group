import React, { useState } from 'react'
import {
  KanbanSquare,
  Table as TableIcon,
  Plus,
  Phone,
  Building2,
  ChevronRight,
  Calendar,
  UserCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import type { Lead } from '@/data/crmData'
import { MOCK_LEADS } from '@/data/crmData'
import { cn } from '@/lib/utils'

interface LeadsPipelineTabProps {
  searchQuery: string
  selectedProject: string
  onOpenAddLead: () => void
  onScheduleVisitForLead: (lead: Lead) => void
}

const STAGES: Lead['stage'][] = [
  'New Inquiry',
  'Site Visit Scheduled',
  'Token / Negotiation',
  'Loan Processing',
  'Booked',
  'Lost',
]

const STAGE_BADGES: Record<Lead['stage'], any> = {
  'New Inquiry': 'info',
  'Site Visit Scheduled': 'purple',
  'Token / Negotiation': 'default',
  'Loan Processing': 'secondary',
  Booked: 'success',
  Lost: 'destructive',
}

import { useEffect } from 'react'
import { ApiService } from '@/services/apiService'
import { Loader2 } from 'lucide-react'

export const LeadsPipelineTab: React.FC<LeadsPipelineTabProps> = ({
  searchQuery,
  selectedProject,
  onOpenAddLead,
  onScheduleVisitForLead,
}) => {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban')
  const [stageFilter, setStageFilter] = useState<string>('ALL')
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)

  useEffect(() => {
    let isMounted = true
    async function fetchLeadsData() {
      setLoading(true)
      const data = await ApiService.getLeads()
      if (isMounted) {
        setLeads(data)
        setLoading(false)
      }
    }
    fetchLeadsData()
    return () => {
      isMounted = false
    }
  }, [])

  // Filter leads by search query, project, and stage
  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.phone.includes(searchQuery) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.id.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesProject = selectedProject === 'ALL' || lead.project === selectedProject
    const matchesStage = stageFilter === 'ALL' || lead.stage === stageFilter

    return matchesSearch && matchesProject && matchesStage
  })

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-800 space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-[#2a94b5]" />
        <p className="text-xs font-bold">Fetching lead pipeline from API...</p>
      </div>
    )
  }

  // Move lead stage helper
  const handleMoveStage = (leadId: string, newStage: Lead['stage']) => {
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              stage: newStage,
              lastActivity: `Moved stage to ${newStage} on ${new Date().toISOString().split('T')[0]}`,
            }
          : l
      )
    )
  }

  return (
    <div className="space-y-5 text-slate-800">
      {/* Action Header & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-slate-200 p-4 rounded-lg">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            Lead Pipeline & Enquiries
          </h2>
          <p className="text-xs text-slate-500 font-normal">
            Manage prospective home buyers from inquiry to booking.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Stage Filter */}
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="h-8 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#2a94b5] cursor-pointer"
          >
            <option value="ALL">All Pipeline Stages</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {/* Toggle View */}
          <div className="flex items-center rounded-md border border-slate-200 bg-slate-50 p-0.5">
            <button
              onClick={() => setViewMode('kanban')}
              className={cn(
                'flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer',
                viewMode === 'kanban'
                  ? 'bg-[#2a94b5] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              <KanbanSquare className="h-3.5 w-3.5" /> Pipeline Board
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={cn(
                'flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer',
                viewMode === 'table'
                  ? 'bg-[#2a94b5] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              <TableIcon className="h-3.5 w-3.5" /> Data Grid ({filteredLeads.length})
            </button>
          </div>

          <Button onClick={onOpenAddLead} variant="default" size="sm" className="gap-1.5 h-8 text-xs font-medium bg-[#2a94b5] hover:bg-[#237d99] text-white">
            <Plus className="h-3.5 w-3.5" /> Add Lead
          </Button>
        </div>
      </div>

      {/* KANBAN BOARD VIEW */}
      {viewMode === 'kanban' ? (
        <div className="flex items-start gap-4 overflow-x-auto pb-4 w-full min-w-0">
          {STAGES.map((stage) => {
            const stageLeads = filteredLeads.filter((l) => l.stage === stage)

            return (
              <div
                key={stage}
                className="flex flex-col rounded-lg border border-slate-200 bg-slate-50/70 p-3 w-72 shrink-0"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-300 mb-2.5">
                  <span className="font-bold text-xs text-slate-900 font-outfit">
                    {stage}
                  </span>
                  <span className="flex h-4 min-w-[16px] px-1.5 items-center justify-center rounded bg-slate-200 text-[10px] font-bold text-slate-900">
                    {stageLeads.length}
                  </span>
                </div>

                {/* Lead Cards List */}
                <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[600px] pr-0.5">
                  {stageLeads.map((lead) => (
                      <div
                        key={lead.id}
                        onClick={() => setSelectedLead(lead)}
                        className="group relative rounded-lg border border-slate-300 bg-white p-3 shadow-xs transition-all hover:border-[#2a94b5] cursor-pointer"
                      >
                        <div className="flex items-start justify-between">
                          <span className="text-[10px] font-mono text-[#2a94b5] font-bold">
                            {lead.id}
                          </span>
                          <Badge variant="outline" className="text-[9px] px-1 font-bold text-slate-900 border-slate-300">
                            {lead.source}
                          </Badge>
                        </div>

                        <h4 className="font-bold text-xs text-slate-900 group-hover:text-[#2a94b5] transition-colors mt-1">
                          {lead.name}
                        </h4>

                        <div className="mt-2 space-y-1 text-xs">
                          <p className="font-bold text-slate-900 flex items-center gap-1 text-[11px]">
                            <Building2 className="h-3 w-3 text-[#2a94b5]" />
                            {lead.project}
                          </p>
                          <div className="flex items-center justify-between text-[10px] text-slate-900 font-semibold">
                            <span>{lead.unitType}</span>
                            <span className="font-bold text-slate-900">
                              {lead.budget}
                            </span>
                          </div>
                        </div>

                        <div className="mt-2.5 pt-2 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-900 font-semibold">
                          <span className="flex items-center gap-1 text-slate-900">
                            <UserCheck className="h-3 w-3 text-[#2a94b5]" />
                            {lead.assignedTo.split(' ')[0]}
                          </span>

                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              onScheduleVisitForLead(lead)
                            }}
                            className="text-[#2a94b5] hover:underline font-bold flex items-center gap-0.5"
                          >
                            <Calendar className="h-3 w-3" /> Visit
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lead ID</TableHead>
                  <TableHead>Customer Name</TableHead>
                  <TableHead>Project Interest</TableHead>
                  <TableHead>Budget & Config</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Sales Rep</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLeads.map((lead) => (
                  <TableRow key={lead.id} className="cursor-pointer hover:bg-slate-50">
                    <TableCell className="font-mono text-xs font-semibold text-[#2a94b5]">
                      {lead.id}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-semibold text-xs text-slate-900">
                          {lead.name}
                        </p>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 font-normal">
                          <Phone className="h-3 w-3 text-slate-400" /> {lead.phone}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-xs text-slate-800">
                      {lead.project}
                    </TableCell>
                    <TableCell>
                      <p className="text-xs font-semibold text-slate-900">
                        {lead.budget}
                      </p>
                      <p className="text-[10px] text-slate-500 font-normal">{lead.unitType}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant={STAGE_BADGES[lead.stage]} className="text-[10px] font-normal">
                        {lead.stage}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-slate-600 font-normal">
                      {lead.source}
                    </TableCell>
                    <TableCell className="text-xs text-slate-800 font-medium">
                      {lead.assignedTo}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Button
                          onClick={() => onScheduleVisitForLead(lead)}
                          size="sm"
                          variant="outline"
                          className="h-7 text-[11px] font-medium border-slate-200 text-slate-700 hover:bg-slate-50"
                        >
                          Book Visit
                        </Button>
                        <Button
                          onClick={() => setSelectedLead(lead)}
                          size="sm"
                          variant="ghost"
                          className="h-7 w-7 p-0 text-slate-400 hover:text-slate-700"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* LEAD DETAIL MODAL */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <Card className="w-full max-w-md border-slate-200 shadow-lg bg-white rounded-lg">
            <CardHeader className="flex flex-row items-start justify-between pb-2 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={STAGE_BADGES[selectedLead.stage]} className="font-normal text-[10px]">
                    {selectedLead.stage}
                  </Badge>
                  <span className="text-xs font-mono text-slate-400">{selectedLead.id}</span>
                </div>
                <CardTitle className="text-lg font-semibold mt-1 text-slate-900">{selectedLead.name}</CardTitle>
                <CardDescription className="text-xs text-slate-500">Created on {selectedLead.createdDate}</CardDescription>
              </div>
              <button
                onClick={() => setSelectedLead(null)}
                className="text-slate-400 hover:text-slate-700 text-base font-bold"
              >
                ✕
              </button>
            </CardHeader>
            <CardContent className="space-y-3 pt-3 text-xs text-slate-700">
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded border border-slate-100">
                <div>
                  <span className="text-slate-400 block text-[10px]">Phone</span>
                  <a
                    href={`tel:${selectedLead.phone}`}
                    className="font-medium text-[#2a94b5] hover:underline flex items-center gap-1 text-xs"
                  >
                    <Phone className="h-3 w-3" /> {selectedLead.phone}
                  </a>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Email</span>
                  <span className="font-medium text-slate-800 truncate block">
                    {selectedLead.email}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Project</span>
                  <span className="font-medium text-slate-800">
                    {selectedLead.project} ({selectedLead.unitType})
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Budget</span>
                  <span className="font-medium text-[#2a94b5]">
                    {selectedLead.budget}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-slate-500 font-medium block mb-1">Customer Notes</span>
                <p className="p-2.5 rounded border border-slate-100 bg-white text-slate-600 leading-normal text-xs">
                  {selectedLead.notes}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <Button
                  onClick={() => {
                    const l = selectedLead
                    setSelectedLead(null)
                    onScheduleVisitForLead(l)
                  }}
                  variant="default"
                  className="w-full font-medium h-9 bg-[#2a94b5] hover:bg-[#237d99] text-white text-xs"
                >
                  <Calendar className="h-3.5 w-3.5 mr-1.5" /> Schedule Site Visit
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
