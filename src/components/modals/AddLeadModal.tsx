import React, { useState, useEffect } from 'react'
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
import type { Lead, Project } from '@/data/appData'
import { User, Sparkles, RefreshCw } from 'lucide-react'
import { ApiService } from '@/services/apiService'

interface AddLeadModalProps {
  isOpen: boolean
  onClose: () => void
  onAddLead: (lead: Lead) => void
  initialProjectName?: string
}

export const AddLeadModal: React.FC<AddLeadModalProps> = ({
  isOpen,
  onClose,
  onAddLead,
  initialProjectName,
}) => {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [city, setCity] = useState('Hyderabad')
  const [projectList, setProjectList] = useState<Project[]>([])
  const [selectedProjectId, setSelectedProjectId] = useState<number>(1)
  const [unitType, setUnitType] = useState('3 BHK')
  const [budget, setBudget] = useState('₹ 1.2 - 1.5 Cr')
  const [source, setSource] = useState<Lead['source']>('Website Direct')
  const [notes, setNotes] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    async function loadProjects() {
      const projs = await ApiService.getProjects()
      if (projs && projs.length > 0) {
        setProjectList(projs)
        let targetProj = projs[0]
        if (initialProjectName) {
          const match = projs.find(
            (p) => p.name.toLowerCase() === initialProjectName.toLowerCase()
          )
          if (match) targetProj = match
        }
        const numericId = Number(targetProj.id.replace(/\D/g, '')) || Number(targetProj.rawId) || 1
        setSelectedProjectId(numericId)
      }
    }
    if (isOpen) {
      setErrorMessage(null)
      loadProjects()
    }
  }, [isOpen, initialProjectName])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)
    if (!name || !phone) {
      setErrorMessage('Please fill in Customer Name and Phone Number')
      return
    }

    setIsSubmitting(true)
    const selectedProj =
      projectList.find(
        (p) => (Number(p.id.replace(/\D/g, '')) || Number(p.rawId)) === selectedProjectId
      ) || projectList[0]

    try {
      const res = await ApiService.createLead({
        name,
        phone,
        email: email || undefined,
        city,
        project: selectedProj?.name || 'Maytri Project',
        unitType,
        budget,
        stage: 'New',
        source,
        notes: notes || `${unitType} requirement - Budget: ${budget}`,
        project_id: selectedProjectId,
      })

      if (res.ok && res.data) {
        onAddLead(res.data)
        onClose()
        // Reset form
        setName('')
        setPhone('')
        setEmail('')
        setNotes('')
      } else {
        setErrorMessage(res.error || 'Failed to create lead on backend. Please check inputs.')
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Error submitting lead to backend API.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md border-white/60 bg-white/95 backdrop-blur-xl text-slate-900 shadow-2xl rounded-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0092b3]/10 text-[#0092b3] font-semibold">
              <User className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-slate-900">Add Prospective Buyer Lead</DialogTitle>
              <DialogDescription className="text-xs text-slate-600 font-normal">
                Submits directly to live backend Lead Pipeline API
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3 py-1 text-xs font-normal text-slate-800">
          {errorMessage && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold animate-in fade-in">
              {errorMessage}
            </div>
          )}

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
                Project Interest *
              </label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(Number(e.target.value))}
                className="w-full h-9 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900"
              >
                {projectList.length === 0 && (
                  <option value={1}>No projects available</option>
                )}
                {projectList.map((p) => {
                  const pid = Number(p.id.replace(/\D/g, '')) || Number(p.rawId) || 1
                  return (
                    <option key={p.id} value={pid}>
                      {p.name}
                    </option>
                  )
                })}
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
              className="w-full rounded-md border border-slate-300 bg-white p-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-[#0092b3]"
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="h-8 text-xs font-medium border-slate-200 text-slate-700">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-8 text-xs font-semibold bg-[#0092b3] hover:bg-[#007d99] text-white gap-1.5"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Saving...
                </>
              ) : (
                'Save Lead to API'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
