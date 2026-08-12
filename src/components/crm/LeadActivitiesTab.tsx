import React, { useState } from 'react'
import {
  Activity,
  Download,
  Filter,
  Mail,
  Phone,
  Edit3,
  Trash2,
  ChevronDown,
  Clock,
  Key,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export interface LeadActivity {
  id: string
  name: string
  email: string
  phone: string
  sellDoLeadId: string
  project: string
  channelPartner: string
  leadStage: 'New Inquiry' | 'Site Visit Scheduled' | 'Token / Negotiation' | 'Booked' | 'Lost'
  leadStatus: 'Active' | 'Under Review' | 'Converted' | 'Expired'
  registeredAt: string
  validityPeriod: string
}

const INITIAL_ACTIVITIES: LeadActivity[] = [
  {
    id: 'act-1',
    name: 'K. V. Subba Rao',
    email: 'subbarao.k@gmail.com',
    phone: '+91 98480 11223',
    sellDoLeadId: 'SD-8841',
    project: 'Ambhuja By Maytri',
    channelPartner: 'DEVARAKONDA NAGESHWARA CHARI',
    leadStage: 'New Inquiry',
    leadStatus: 'Active',
    registeredAt: '03 Aug 2026, 10:30 AM',
    validityPeriod: '30 Days (28 Left)',
  },
  {
    id: 'act-2',
    name: 'Priya Sundaram',
    email: 'priya.s@yahoo.com',
    phone: '+91 97001 22334',
    sellDoLeadId: 'SD-8842',
    project: 'Maytri Heights',
    channelPartner: 'kandukuri vijaya mohan',
    leadStage: 'Site Visit Scheduled',
    leadStatus: 'Active',
    registeredAt: '02 Aug 2026, 02:15 PM',
    validityPeriod: '30 Days (27 Left)',
  },
  {
    id: 'act-3',
    name: 'Venkatesh Naidu',
    email: 'v.naidu@gmail.com',
    phone: '+91 99123 44556',
    sellDoLeadId: 'SD-8843',
    project: 'Maytri Grand Villas',
    channelPartner: 'Rona Sahoo (3M Estate)',
    leadStage: 'Token / Negotiation',
    leadStatus: 'Active',
    registeredAt: '01 Aug 2026, 11:00 AM',
    validityPeriod: '45 Days (42 Left)',
  },
  {
    id: 'act-4',
    name: 'Srinivas Reddy',
    email: 'srinivas.reddy@techmail.com',
    phone: '+91 98765 88990',
    sellDoLeadId: 'SD-8844',
    project: 'Maytri Susheela Kuteer',
    channelPartner: 'DEVARAKONDA NAGESHWARA CHARI',
    leadStage: 'Booked',
    leadStatus: 'Converted',
    registeredAt: '28 Jul 2026, 04:45 PM',
    validityPeriod: 'Completed',
  },
  {
    id: 'act-5',
    name: 'Deepika Sen',
    email: 'deepika.sen@corp.in',
    phone: '+91 96543 21098',
    sellDoLeadId: 'SD-8845',
    project: 'Maytri Kuteer',
    channelPartner: 'Srikanth Verma',
    leadStage: 'New Inquiry',
    leadStatus: 'Under Review',
    registeredAt: '03 Aug 2026, 09:10 AM',
    validityPeriod: '30 Days (29 Left)',
  },
]

export const LeadActivitiesTab: React.FC = () => {
  const [activities, setActivities] = useState<LeadActivity[]>(INITIAL_ACTIVITIES)

  const handleDeleteActivity = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete lead activity for "${name}"?`)) {
      setActivities((prev) => prev.filter((a) => a.id !== id))
    }
  }

  const handleEditActivity = (activity: LeadActivity) => {
    const newName = prompt('Edit Lead Name:', activity.name)
    if (newName && newName.trim() !== '') {
      setActivities((prev) =>
        prev.map((a) => (a.id === activity.id ? { ...a, name: newName.trim() } : a))
      )
    }
  }

  return (
    <div className="space-y-5 text-slate-900 font-semibold">
      {/* Top Action Bar Header (Exact Match to Screenshot) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
        <div className="flex items-center gap-2">
          <Key className="h-5 w-5 text-[#0092b3]" />
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Lead Activities
          </h1>
        </div>

        {/* Toolbar Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Total Count Badge */}
          <div className="border border-[#0092b3]/40 bg-[#0092b3]/10 text-[#0092b3] font-bold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1">
            <span>Total :</span>
            <span className="font-extrabold">{activities.length}</span>
          </div>

          {/* Exports Dropdown */}
          <Button
            variant="outline"
            size="sm"
            className="border border-[#0092b3]/50 text-[#0092b3] hover:bg-[#0092b3]/10 font-bold text-xs h-8.5 px-3 rounded-lg gap-1.5"
            onClick={() => alert('Exporting Lead Activities CSV/Excel')}
          >
            <span>Exports</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </Button>

          {/* Filter Button */}
          <Button
            variant="outline"
            size="sm"
            className="border border-[#0092b3]/50 text-[#0092b3] hover:bg-[#0092b3]/10 h-8.5 w-8.5 p-0 rounded-lg flex items-center justify-center"
          >
            <Filter className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Lead Activities Table Card (Exact Match to User Screenshot) */}
      <Card className="border border-slate-200 shadow-sm bg-white overflow-hidden rounded-xl">
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[1100px]">
            <thead>
              <tr className="bg-[#0092b3] text-white font-medium text-xs tracking-wide">
                <th className="py-3 px-5 min-w-[240px] font-medium">Name/Email/Phone</th>
                <th className="py-3 px-3 text-center font-medium">Sell Do Lead ID</th>
                <th className="py-3 px-3 text-center font-medium">Project</th>
                <th className="py-3 px-4 text-center font-medium">Channel Partner</th>
                <th className="py-3 px-3 text-center font-medium">Lead Stage</th>
                <th className="py-3 px-3 text-center font-medium">Lead Status</th>
                <th className="py-3 px-3 text-center font-medium">Registered At</th>
                <th className="py-3 px-3 text-center font-medium">Lead validity period</th>
                <th className="py-3 px-3 text-center font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal text-slate-700">
              {activities.map((act, idx) => (
                <tr
                  key={act.id}
                  className={`hover:bg-slate-50/80 transition-colors ${
                    idx % 2 === 1 ? 'bg-slate-50/30' : 'bg-white'
                  }`}
                >
                  {/* Name/Email/Phone */}
                  <td className="py-3.5 px-5 space-y-0.5">
                    <h4 className="font-medium text-xs text-[#0092b3] hover:underline cursor-pointer">
                      {act.name}
                    </h4>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-normal">
                      <Mail className="h-3 w-3 text-slate-400 shrink-0" />
                      <span>{act.email}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-normal">
                      <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                      <span>{act.phone}</span>
                    </div>
                  </td>

                  {/* Sell Do Lead ID */}
                  <td className="py-3.5 px-3 text-center font-normal text-slate-700">
                    {act.sellDoLeadId}
                  </td>

                  {/* Project */}
                  <td className="py-3.5 px-3 text-center font-normal text-slate-900">
                    {act.project}
                  </td>

                  {/* Channel Partner */}
                  <td className="py-3.5 px-4 text-center font-normal text-slate-800">
                    {act.channelPartner}
                  </td>

                  {/* Lead Stage */}
                  <td className="py-3.5 px-3 text-center">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-[#0092b3]/15 text-[#0092b3]">
                      {act.leadStage}
                    </span>
                  </td>

                  {/* Lead Status */}
                  <td className="py-3.5 px-3 text-center">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-emerald-100 text-emerald-800">
                      {act.leadStatus}
                    </span>
                  </td>

                  {/* Registered At */}
                  <td className="py-3.5 px-3 text-center text-slate-600 font-normal">
                    {act.registeredAt}
                  </td>

                  {/* Lead validity period */}
                  <td className="py-3.5 px-3 text-center font-normal text-amber-700">
                    {act.validityPeriod}
                  </td>

                  {/* Actions (Edit & Delete Icons) */}
                  <td className="py-4 px-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        title="Edit Lead Activity"
                        className="p-1.5 text-slate-600 hover:text-[#0092b3] hover:bg-[#0092b3]/10 rounded-lg transition-colors cursor-pointer"
                        onClick={() => handleEditActivity(act)}
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>

                      <button
                        title="Delete Lead Activity"
                        className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        onClick={() => handleDeleteActivity(act.id, act.name)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
