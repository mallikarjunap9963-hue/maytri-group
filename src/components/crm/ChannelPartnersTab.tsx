import React, { useState } from 'react'
import {
  Users,
  Plus,
  Download,
  Filter,
  Mail,
  Phone,
  Edit3,
  Trash2,
  ChevronDown,
  Building,
  Award,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export interface ChannelPartner {
  id: string
  name: string
  vendorCode: string
  email: string
  phone: string
  reraRegNo: string
  city: string
  status: 'Active' | 'Inactive' | 'Pending'
  associatedUser: string
}

const INITIAL_PARTNERS: ChannelPartner[] = [
  {
    id: 'cp-1',
    name: 'Mr. DEVARAKONDA NAGESHWARA CHARI',
    vendorCode: 'DEVARA9309',
    email: 'srivishwakarrma.associates@gmail.com',
    phone: '+919618049309',
    reraRegNo: '-',
    city: 'Hyderabad',
    status: 'Active',
    associatedUser: 'DEVARAKONDA NAGESHWARA CHARI',
  },
  {
    id: 'cp-2',
    name: 'kandukuri vijaya mohan',
    vendorCode: 'KANDUK2017',
    email: 'KandukurivijayaMohan12345@Gmail.com',
    phone: '+919440482017',
    reraRegNo: '-',
    city: 'Hyderabad',
    status: 'Active',
    associatedUser: 'kandukuri vijaya mohan',
  },
  {
    id: 'cp-3',
    name: 'Mrs. Rona Sahoo (3M Estate)',
    vendorCode: 'RONASA5586',
    email: 'info@3mestate.com',
    phone: '+919154035586',
    reraRegNo: 'A02500000140',
    city: 'Hyderabad',
    status: 'Active',
    associatedUser: 'Rona Sahoo (3M Estate)',
  },
  {
    id: 'cp-4',
    name: 'Shree Balaji Realty Services',
    vendorCode: 'BALAJI7710',
    email: 'sales@balajirealty.com',
    phone: '+919848099887',
    reraRegNo: 'A02500000215',
    city: 'Hyderabad',
    status: 'Active',
    associatedUser: 'Srikanth Verma',
  },
  {
    id: 'cp-5',
    name: 'Apex Homes & Lands',
    vendorCode: 'APEXHM1120',
    email: 'contact@apexhomes.in',
    phone: '+919988771122',
    reraRegNo: 'A02500000389',
    city: 'Hyderabad',
    status: 'Active',
    associatedUser: 'Ananya Rao',
  },
]

export const ChannelPartnersTab: React.FC = () => {
  const [partners, setPartners] = useState<ChannelPartner[]>(INITIAL_PARTNERS)

  const handleDeletePartner = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete Channel Partner "${name}"?`)) {
      setPartners((prev) => prev.filter((p) => p.id !== id))
    }
  }

  const handleEditPartner = (partner: ChannelPartner) => {
    const newName = prompt('Edit Channel Partner Name:', partner.name)
    if (newName && newName.trim() !== '') {
      setPartners((prev) =>
        prev.map((p) => (p.id === partner.id ? { ...p, name: newName.trim() } : p))
      )
    }
  }

  return (
    <div className="space-y-5 text-slate-900 font-semibold">
      {/* Top Action Bar Header (Exact Match to Screenshot) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-[#0092b3]" />
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Channel Partners
          </h1>
        </div>

        {/* Toolbar Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Total Count Badge */}
          <div className="border border-[#0092b3]/40 bg-[#0092b3]/10 text-[#0092b3] font-bold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1">
            <span>Total :</span>
            <span className="font-extrabold">{partners.length}</span>
          </div>

          {/* Add New Button */}
          <Button
            variant="outline"
            size="sm"
            className="border border-[#0092b3]/50 text-[#0092b3] hover:bg-[#0092b3]/10 font-bold text-xs h-8.5 px-3 rounded-lg gap-1.5"
            onClick={() => alert('Add New Channel Partner Modal')}
          >
            <span>Add New</span>
          </Button>

          {/* Export Dropdown */}
          <Button
            variant="outline"
            size="sm"
            className="border border-[#0092b3]/50 text-[#0092b3] hover:bg-[#0092b3]/10 font-bold text-xs h-8.5 px-3 rounded-lg gap-1.5"
            onClick={() => alert('Exporting Channel Partners CSV/Excel')}
          >
            <span>Export</span>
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

      {/* Channel Partners Table Card (Exact Match to User Screenshot) */}
      <Card className="border border-slate-200 shadow-sm bg-white overflow-hidden rounded-xl">
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[1000px]">
            <thead>
              <tr className="bg-[#0092b3] text-white font-medium text-xs tracking-wide">
                <th className="py-3 px-5 min-w-[240px] font-medium">Name</th>
                <th className="py-3 px-4 min-w-[260px] font-medium">Details</th>
                <th className="py-3 px-4 text-center min-w-[160px] font-medium">RERA Registration Number</th>
                <th className="py-3 px-3 text-center font-medium">City</th>
                <th className="py-3 px-3 text-center font-medium">Status</th>
                <th className="py-3 px-4 text-center min-w-[180px] font-medium">Associated User</th>
                <th className="py-3 px-3 text-center font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal text-slate-700">
              {partners.map((partner, idx) => (
                <tr
                  key={partner.id}
                  className={`hover:bg-slate-50/80 transition-colors ${
                    idx % 2 === 1 ? 'bg-slate-50/30' : 'bg-white'
                  }`}
                >
                  {/* Name & Vendor Code */}
                  <td className="py-3.5 px-5 space-y-0.5">
                    <h4 className="font-normal text-xs text-slate-900 leading-snug">
                      {partner.name}
                    </h4>
                    <p className="text-[11px] font-normal text-slate-500">
                      Vendor Code: <span className="text-slate-700">{partner.vendorCode}</span>
                    </p>
                  </td>

                  {/* Details (Email & Phone) */}
                  <td className="py-3.5 px-4 space-y-0.5">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-700 font-normal">
                      <Mail className="h-3 w-3 text-slate-400 shrink-0" />
                      <span>{partner.email}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-700 font-normal">
                      <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                      <span>{partner.phone}</span>
                    </div>
                  </td>

                  {/* RERA Registration Number */}
                  <td className="py-3.5 px-4 text-center font-normal text-slate-700">
                    {partner.reraRegNo}
                  </td>

                  {/* City */}
                  <td className="py-3.5 px-3 text-center font-normal text-slate-800">
                    {partner.city}
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-3 text-center">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-normal text-slate-800">
                      {partner.status}
                    </span>
                  </td>

                  {/* Associated User */}
                  <td className="py-3.5 px-4 text-center font-normal text-[#0092b3] hover:underline cursor-pointer">
                    {partner.associatedUser}
                  </td>

                  {/* Actions (Edit & Delete Icons) */}
                  <td className="py-4 px-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        title="Edit Channel Partner"
                        className="p-1.5 text-slate-600 hover:text-[#0092b3] hover:bg-[#0092b3]/10 rounded-lg transition-colors cursor-pointer"
                        onClick={() => handleEditPartner(partner)}
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>

                      <button
                        title="Delete Channel Partner"
                        className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        onClick={() => handleDeletePartner(partner.id, partner.name)}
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
