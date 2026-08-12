import React, { useState, useEffect } from 'react'
import {
  CalendarCheck,
  Clock,
  Filter,
  Loader2,
  Building2,
  Users,
  Handshake,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ApiService } from '@/services/apiService'

interface OverviewTabProps {
  onNavigateTab: (tab: any) => void
  onOpenAddLead: () => void
  onOpenScheduleVisit: () => void
  selectedProject: string
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  onOpenAddLead,
  onOpenScheduleVisit,
}) => {
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    let isMounted = true
    async function loadData() {
      setLoading(true)
      await Promise.all([
        ApiService.getProjects(),
        ApiService.getLeads(),
        ApiService.getSiteVisits(),
      ])
      if (isMounted) {
        setLoading(false)
      }
    }
    loadData()
    return () => {
      isMounted = false
    }
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-800 space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-[#0092b3]" />
        <p className="text-xs font-bold">Fetching live Channel Partner Performance metrics...</p>
      </div>
    )
  }

  return (
    <div className="space-y-5 text-slate-900 font-semibold">
      {/* CHANNEL PARTNER PERFORMANCE MATRIX TABLE */}
      <Card className="border border-slate-200 shadow-sm bg-white overflow-hidden rounded-2xl">
        <CardHeader className="flex flex-row items-center justify-between pb-3 pt-4 px-5 border-b border-slate-100">
          <div>
            <CardTitle className="text-base font-extrabold text-slate-900 tracking-tight">
              Channel Partner Performance
            </CardTitle>
            <CardDescription className="text-xs font-semibold text-slate-500 mt-0.5">
              Comprehensive multi-stage lead breakdown across Maytri project portfolios
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-8.5 border-slate-200 text-slate-700 hover:text-[#0092b3] hover:bg-slate-50 font-bold text-xs gap-1.5 rounded-xl px-3"
          >
            <Filter className="h-3.5 w-3.5 text-[#0092b3]" />
            <span>Filter Metrics</span>
          </Button>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-[#0092b3] text-white font-medium text-[11px] tracking-wide">
                <th className="py-3 px-4 min-w-[180px] font-medium border-r border-cyan-400/30">Project</th>
                <th className="py-3 px-3 text-center font-medium border-r border-cyan-400/30">No. of Leads</th>
                <th className="py-3 px-3 text-center font-medium border-r border-cyan-400/30">Incoming</th>
                <th className="py-3 px-3 text-center font-medium border-r border-cyan-400/30">Follow Up</th>
                <th className="py-3 px-3 text-center font-medium border-r border-cyan-400/30">Prospect</th>
                <th className="py-3 px-3 text-center font-medium border-r border-cyan-400/30">Not Connected</th>
                <th className="py-3 px-3 text-center font-medium border-r border-cyan-400/30">Drop</th>
                <th className="py-3 px-3 text-center font-medium border-r border-cyan-400/30">Lost</th>
                <th className="py-3 px-3 text-center font-medium border-r border-cyan-400/30">Booked</th>
                <th className="py-3 px-3 text-center font-medium">Site Visited</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal text-slate-700">
              {[
                { name: 'Ambhuja By Maytri', leads: 48, incoming: 12, followUp: 14, prospect: 8, notConnected: 4, drop: 4, lost: 1, booked: 3, siteVisited: 4 },
                { name: 'Maytri Susheela Kuteer', leads: 32, incoming: 8, followUp: 9, prospect: 5, notConnected: 3, drop: 2, lost: 0, booked: 2, siteVisited: 3 },
                { name: 'Maytri Kuteer', leads: 26, incoming: 6, followUp: 7, prospect: 4, notConnected: 2, drop: 2, lost: 1, booked: 2, siteVisited: 2 },
                { name: 'Maytri Heights', leads: 54, incoming: 15, followUp: 16, prospect: 9, notConnected: 5, drop: 4, lost: 1, booked: 4, siteVisited: 5 },
                { name: 'Maytri Grand Villas', leads: 18, incoming: 4, followUp: 5, prospect: 3, notConnected: 1, drop: 1, lost: 0, booked: 2, siteVisited: 2 },
              ].map((row, idx) => (
                <tr key={row.name} className={cn('hover:bg-[#0092b3]/5 transition-colors', idx % 2 === 1 ? 'bg-slate-50/40' : 'bg-white')}>
                  <td className="py-3.5 px-4 font-normal text-slate-800 border-r border-slate-100">{row.name}</td>
                  <td className="py-3.5 px-3 text-center font-normal text-slate-700 border-r border-slate-100">{row.leads}</td>
                  <td className="py-3.5 px-3 text-center font-normal border-r border-slate-100">{row.incoming}</td>
                  <td className="py-3.5 px-3 text-center font-normal border-r border-slate-100">{row.followUp}</td>
                  <td className="py-3.5 px-3 text-center font-normal border-r border-slate-100">{row.prospect}</td>
                  <td className="py-3.5 px-3 text-center font-normal border-r border-slate-100">{row.notConnected}</td>
                  <td className="py-3.5 px-3 text-center font-normal border-r border-slate-100 text-slate-700">{row.drop}</td>
                  <td className="py-3.5 px-3 text-center font-normal border-r border-slate-100 text-slate-700">{row.lost}</td>
                  <td className="py-3.5 px-3 text-center font-normal text-slate-700 border-r border-slate-100">{row.booked}</td>
                  <td className="py-3.5 px-3 text-center font-normal text-slate-700">{row.siteVisited}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
