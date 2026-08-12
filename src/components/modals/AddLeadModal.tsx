import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Lead } from '@/data/crmData'
import { PROJECTS } from '@/data/crmData'
import { User } from 'lucide-react'

interface AddLeadModalProps {
  isOpen: boolean
  onClose: () => void
  onAddLead: (lead: Lead) => void
}

export const AddLeadModal: React.FC<AddLeadModalProps> = ({
  isOpen,
  onClose,
  onAddLead,
}) => {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [project, setProject] = useState(PROJECTS[0].name)
  const [unitType, setUnitType] = useState('3 BHK')
  const [budget, setBudget] = useState('₹ 1.2 - 1.5 Cr')
  const [source, setSource] = useState<Lead['source']>('Website Direct')
  const [notes, setNotes] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !phone) {
      alert('Please fill in Customer Name and Phone Number')
      return
    }

    const newLead: Lead = {
      id: `LD-${Math.floor(1000 + Math.random() * 9000)}`,
      name,
      phone,
      email: email || `${name.toLowerCase().replace(/\s+/g, '.')}@gmail.com`,
      project,
      unitType,
      budget,
      stage: 'New Inquiry',
      source,
      assignedTo: 'Vikram Reddy',
      notes: notes || 'Enquired via CRM fast-entry form.',
      createdDate: new Date().toISOString().split('T')[0],
      lastActivity: 'New inquiry added via CRM console',
    }

    onAddLead(newLead)
    onClose()
    // Reset
    setName('')
    setPhone('')
    setEmail('')
    setNotes('')
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md border-white/60 bg-white/95 backdrop-blur-xl text-slate-900 shadow-2xl rounded-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#2a94b5]/10 text-[#2a94b5] font-semibold">
              <User className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold text-slate-900">Add Prospective Buyer Lead</DialogTitle>
              <DialogDescription className="text-xs text-slate-600 font-normal">
                Enter customer details for Maytri property enquiry
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3 py-1 text-xs font-normal text-slate-800">
          <div>
            <label className="font-semibold text-slate-800 block mb-1">
              Customer Full Name *
            </label>
            <Input
              placeholder="e.g. Ramesh Kumar"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="font-semibold text-slate-800 block mb-1">
                Phone Number *
              </label>
              <Input
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="font-semibold text-slate-800 block mb-1">
                Email Address
              </label>
              <Input
                placeholder="ramesh@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="font-semibold text-slate-800 block mb-1">
                Project Interest
              </label>
              <select
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900"
              >
                {PROJECTS.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-800 block mb-1">
                Preferred Configuration
              </label>
              <select
                value={unitType}
                onChange={(e) => setUnitType(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900"
              >
                <option value="2 BHK">2 BHK</option>
                <option value="3 BHK">3 BHK</option>
                <option value="3 BHK Luxury">3 BHK Luxury</option>
                <option value="4 BHK Villa">4 BHK Villa</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="font-semibold text-slate-800 block mb-1">
                Budget Bracket
              </label>
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900"
              >
                <option value="₹ 80 - 95 Lakhs">₹ 80 - 95 Lakhs</option>
                <option value="₹ 1.2 - 1.5 Cr">₹ 1.2 - 1.5 Cr</option>
                <option value="₹ 1.6 - 2.0 Cr">₹ 1.6 - 2.0 Cr</option>
                <option value="₹ 4.0 - 5.0 Cr">₹ 4.0 - 5.0 Cr (Villas)</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-800 block mb-1">
                Lead Source
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as Lead['source'])}
                className="w-full h-9 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900"
              >
                <option value="Website Direct">Website Direct</option>
                <option value="MagicBricks">MagicBricks</option>
                <option value="Housing.com">Housing.com</option>
                <option value="Referral">Referral</option>
                <option value="Facebook Ads">Facebook Ads</option>
                <option value="Site Walk-in">Site Walk-in</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-800 block mb-1">
              Customer Requirements / Remarks
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Looking for East facing high floor flat..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white p-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-[#2a94b5]"
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="h-8 text-xs font-medium border-slate-200 text-slate-700">
              Cancel
            </Button>
            <Button type="submit" variant="default" className="h-8 text-xs font-semibold bg-[#2a94b5] hover:bg-[#237d99] text-white">
              Save Lead & Assign Rep
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
