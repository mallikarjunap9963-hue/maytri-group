import React, { useState, useEffect } from 'react'
import {
  Users,
  Search,
  RefreshCw,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  UserPlus,
  Copy,
  Check,
  LayoutGrid,
  List,
  Sparkles,
  Building2,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { ApiService } from '@/services/apiService'
import { MiniLoader } from '@/components/common/MiniLoader'
import { cn } from '@/lib/utils'

export interface TeamMember {
  id: string
  name: string
  code: string
  role: 'CP_HEAD' | 'CHANNEL_PARTNER' | string
  phone: string
  email: string
  city: string
  parentSponsor?: string
  status: 'Active' | 'Pending' | 'Inactive'
  joinDate?: string
}

export const MyTeamTab: React.FC = () => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('ALL')
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table')
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  // Add Member Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [newMemberName, setNewMemberName] = useState('')
  const [newMemberPhone, setNewMemberPhone] = useState('')
  const [newMemberEmail, setNewMemberEmail] = useState('')
  const [newMemberRole, setNewMemberRole] = useState<'CHANNEL_PARTNER' | 'CP_HEAD'>('CHANNEL_PARTNER')
  const [newMemberCity, setNewMemberCity] = useState('Hyderabad')
  const [newMemberSponsor, setNewMemberSponsor] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)

  const fetchTeamData = async () => {
    setLoading(true)
    try {
      const [teamRes, profileRes, treeRes] = await Promise.all([
        ApiService.getMyTeam().catch(() => null),
        ApiService.getPartnerProfile().catch(() => null),
        ApiService.getPartnerTree().catch(() => null),
      ])

      const profile = profileRes?.ok
        ? profileRes.data?.data || profileRes.data?.profile || profileRes.data
        : null

      if (profile?.partner_code) {
        setNewMemberSponsor(profile.partner_code)
      }

      // 1. Check GET /api/partners/my-team response
      if (teamRes && teamRes.ok && teamRes.data) {
        const rawItems =
          teamRes.data.items ||
          teamRes.data.data?.items ||
          teamRes.data.team ||
          teamRes.data.data?.team ||
          teamRes.data.members ||
          teamRes.data.data?.members ||
          teamRes.data.downlines ||
          teamRes.data.data?.downlines ||
          teamRes.data.partners ||
          teamRes.data.results ||
          (Array.isArray(teamRes.data?.data) ? teamRes.data.data : null) ||
          (Array.isArray(teamRes.data) ? teamRes.data : [])

        if (Array.isArray(rawItems) && rawItems.length > 0) {
          const mapped: TeamMember[] = rawItems.map((item: any, idx: number) => ({
            id: String(item.id || item.code || `cp-${idx + 1}`),
            name:
              item.full_name ||
              item.name ||
              `${item.first_name || ''} ${item.last_name || ''}`.trim() ||
              'Partner Member',
            code: item.partner_code || item.code || `MAY-CP-${100 + idx + 1}`,
            role: item.role || item.partner_type || 'CHANNEL_PARTNER',
            phone: item.mobile || item.phone || '-',
            email: item.email || item.user?.email || '-',
            city: item.city || 'Hyderabad',
            parentSponsor: item.superior_code || item.superior_info?.code || profile?.partner_code || undefined,
            status: item.is_active !== false ? 'Active' : 'Inactive',
            joinDate: item.created_at ? item.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
          }))

          setTeamMembers(mapped)
          return
        }
      }

      // 2. Check GET /api/partners/tree response to extract downlines
      if (treeRes && treeRes.ok && treeRes.data) {
        const treeData = treeRes.data.data || treeRes.data.tree || treeRes.data.items || treeRes.data
        const treeList = Array.isArray(treeData) ? treeData : [treeData]

        const extractedChildren: any[] = []
        treeList.forEach((root: any) => {
          if (root && Array.isArray(root.children)) {
            root.children.forEach((child: any) => {
              extractedChildren.push({
                ...child,
                superior_code: child.superior_code || root.partner_code || root.code,
              })
            })
          }
        })

        if (extractedChildren.length > 0) {
          const mapped: TeamMember[] = extractedChildren.map((item: any, idx: number) => ({
            id: String(item.id || item.code || `cp-tree-${idx + 1}`),
            name:
              item.full_name ||
              item.name ||
              `${item.first_name || ''} ${item.last_name || ''}`.trim() ||
              'Channel Partner',
            code: item.partner_code || item.code || `MAY-CP-${100 + idx + 1}`,
            role: item.role || item.partner_type || 'CHANNEL_PARTNER',
            phone: item.mobile || item.phone || '-',
            email: item.email || item.user?.email || '-',
            city: item.city || 'Hyderabad',
            parentSponsor: item.superior_code || profile?.partner_code || undefined,
            status: item.is_active !== false ? 'Active' : 'Inactive',
            joinDate: item.created_at ? item.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
          }))

          setTeamMembers(mapped)
          return
        }
      }

      setTeamMembers([])
    } catch {
      setTeamMembers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTeamData()
  }, [])

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const handleAddMemberSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAddError(null)

    if (!newMemberName.trim() || !newMemberPhone.trim()) {
      setAddError('Please provide Partner Name and Phone number')
      return
    }

    setIsSubmitting(true)

    try {
      const newMember: TeamMember = {
        id: `local-cp-${Date.now()}`,
        name: newMemberName.trim(),
        code: `MAY-CP-${Math.floor(1000 + Math.random() * 9000)}`,
        role: newMemberRole,
        phone: newMemberPhone.trim(),
        email: newMemberEmail.trim() || '-',
        city: newMemberCity.trim() || 'Hyderabad',
        parentSponsor: newMemberSponsor.trim() || 'MAYTRIA02',
        status: 'Active',
        joinDate: new Date().toISOString().split('T')[0],
      }

      setTeamMembers((prev) => [newMember, ...prev])
      setIsAddModalOpen(false)
      // Reset
      setNewMemberName('')
      setNewMemberPhone('')
      setNewMemberEmail('')
    } catch (err: any) {
      setAddError(err?.message || 'Failed to add team member.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const filteredMembers = teamMembers.filter((m) => {
    const q = searchQuery.toLowerCase()
    const matchesSearch =
      m.name.toLowerCase().includes(q) ||
      m.code.toLowerCase().includes(q) ||
      m.phone.includes(searchQuery) ||
      m.email.toLowerCase().includes(q) ||
      m.city.toLowerCase().includes(q)

    const matchesRole =
      roleFilter === 'ALL' ||
      (roleFilter === 'CP_HEAD' && (m.role === 'CP_HEAD' || m.role.toLowerCase().includes('head'))) ||
      (roleFilter === 'CHANNEL_PARTNER' && (m.role === 'CHANNEL_PARTNER' || m.role.toLowerCase().includes('partner')))

    return matchesSearch && matchesRole
  })

  if (loading) {
    return <MiniLoader />
  }

  const activeCount = teamMembers.filter((m) => m.status === 'Active').length
  const cpHeadCount = teamMembers.filter((m) => m.role === 'CP_HEAD' || m.role.toLowerCase().includes('head')).length
  const cpPartnerCount = teamMembers.length - cpHeadCount

  return (
    <div className="space-y-5 font-sans text-slate-800 animate-in fade-in duration-200">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#0092b3]/10 text-[#0092b3] flex items-center justify-center font-bold">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">My Team</h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Channel partner network members, sponsor codes, and contact details
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchTeamData}
            className="h-9 px-3 border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs gap-1.5 rounded-xl cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#0092b3]" />
            <span>Refresh</span>
          </Button>

          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="h-9 px-3.5 bg-[#0092b3] hover:bg-[#007d99] text-white font-extrabold text-xs gap-1.5 rounded-xl shadow-2xs cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            <span>Add Member</span>
          </Button>
        </div>
      </div>

      {/* METRIC OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <Card className="border-slate-200 shadow-2xs bg-white rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Members</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{teamMembers.length}</h3>
              <p className="text-[11px] font-medium text-slate-500 mt-0.5">Registered Partners</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-[#0092b3]/10 text-[#0092b3] flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
          </div>
        </Card>

        <Card className="border-slate-200 shadow-2xs bg-white rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Status</p>
              <h3 className="text-2xl font-black text-emerald-600 mt-1">{activeCount}</h3>
              <p className="text-[11px] font-medium text-emerald-600 mt-0.5">Verified & Active</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
          </div>
        </Card>

        <Card className="border-slate-200 shadow-2xs bg-white rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Hierarchy Roles</p>
              <h3 className="text-lg font-black text-slate-900 mt-1">
                {cpHeadCount} <span className="text-xs text-slate-400 font-semibold">Heads</span> • {cpPartnerCount}{' '}
                <span className="text-xs text-slate-400 font-semibold">Partners</span>
              </h3>
              <p className="text-[11px] font-medium text-slate-500 mt-0.5">Downlines Distribution</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Building2 className="h-5 w-5" />
            </div>
          </div>
        </Card>
      </div>

      {/* SEARCH, FILTER & VIEW TOGGLE TOOLBAR */}
      <div className="bg-white p-3.5 px-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, code, phone, city..."
            className="h-9 pl-9 bg-slate-50 border-slate-200 text-xs font-semibold rounded-xl focus-visible:bg-white"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2 text-xs font-bold text-slate-400 hover:text-slate-700"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#0092b3]"
          >
            <option value="ALL">All Roles</option>
            <option value="CP_HEAD">CP Heads</option>
            <option value="CHANNEL_PARTNER">Channel Partners</option>
          </select>

          {/* Grid / Table Toggle */}
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={cn(
                'flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer',
                viewMode === 'table' ? 'bg-[#0092b3] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              )}
            >
              <List className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Table</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={cn(
                'flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer',
                viewMode === 'grid' ? 'bg-[#0092b3] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Cards</span>
            </button>
          </div>
        </div>
      </div>

      {/* TEAM MEMBERS DISPLAY */}
      {filteredMembers.length === 0 ? (
        <Card className="border border-slate-200 shadow-2xs bg-white rounded-2xl p-12 text-center space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Users className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900">No Team Members Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto font-medium">
              {searchQuery
                ? 'No partners match your search criteria.'
                : 'Your team list will display partners registered under your sponsor code.'}
            </p>
          </div>
          <Button
            onClick={() => setIsAddModalOpen(true)}
            size="sm"
            className="h-8.5 px-3.5 bg-[#0092b3] hover:bg-[#007d99] text-white font-bold text-xs gap-1.5 rounded-xl shadow-2xs cursor-pointer inline-flex mt-1"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Add Member</span>
          </Button>
        </Card>
      ) : viewMode === 'table' ? (
        /* TABLE VIEW */
        <Card className="border border-slate-200 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[720px]">
              <thead>
                <tr className="bg-[#0092b3] text-white font-bold text-[11px] tracking-wide">
                  <th className="py-3 px-5">Partner Name</th>
                  <th className="py-3 px-4">Partner Code</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Contact Details</th>
                  <th className="py-3 px-4">City</th>
                  <th className="py-3 px-4">Sponsor Code</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredMembers.map((member, idx) => {
                  const isHead = member.role === 'CP_HEAD' || member.role.toLowerCase().includes('head')

                  return (
                    <tr
                      key={member.id}
                      className={cn(
                        'hover:bg-slate-50/70 transition-colors',
                        idx % 2 === 1 ? 'bg-slate-50/30' : 'bg-white'
                      )}
                    >
                      {/* Name & Avatar */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              'h-8.5 w-8.5 rounded-xl font-bold flex items-center justify-center text-xs shrink-0',
                              isHead ? 'bg-[#0092b3] text-white' : 'bg-slate-100 text-slate-700'
                            )}
                          >
                            {member.name
                              .split(' ')
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join('')
                              .toUpperCase()}
                          </div>
                          <div>
                            <p className="font-extrabold text-xs text-slate-900">{member.name}</p>
                            <p className="text-[10px] text-slate-400">Joined: {member.joinDate || '2026-08-01'}</p>
                          </div>
                        </div>
                      </td>

                      {/* Partner Code */}
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        <button
                          type="button"
                          onClick={() => handleCopyCode(member.code)}
                          className="inline-flex items-center gap-1.5 hover:text-[#0092b3] cursor-pointer"
                          title="Click to copy code"
                        >
                          <span>{member.code}</span>
                          {copiedCode === member.code ? (
                            <Check className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <Copy className="h-3 w-3 text-slate-400" />
                          )}
                        </button>
                      </td>

                      {/* Role */}
                      <td className="py-3.5 px-4">
                        <span
                          className={cn(
                            'inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-extrabold',
                            isHead
                              ? 'bg-[#0092b3]/10 text-[#0092b3] border border-[#0092b3]/20'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          )}
                        >
                          {isHead ? 'CP Head' : 'Channel Partner'}
                        </span>
                      </td>

                      {/* Contact Info */}
                      <td className="py-3.5 px-4 space-y-0.5">
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                          <a href={`tel:${member.phone}`} className="font-bold text-slate-800 hover:underline">
                            {member.phone}
                          </a>
                        </div>
                        {member.email && member.email !== '-' && (
                          <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500">
                            <Mail className="h-3 w-3 text-slate-400 shrink-0" />
                            <span className="truncate max-w-[150px]">{member.email}</span>
                          </div>
                        )}
                      </td>

                      {/* City */}
                      <td className="py-3.5 px-4 text-slate-700 font-semibold">{member.city}</td>

                      {/* Sponsor Code */}
                      <td className="py-3.5 px-4 font-mono text-[11px] font-semibold text-slate-600">
                        {member.parentSponsor || '-'}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={cn(
                            'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black',
                            member.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          )}
                        >
                          {member.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        /* CARDS GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredMembers.map((member) => {
            const isHead = member.role === 'CP_HEAD' || member.role.toLowerCase().includes('head')

            return (
              <Card
                key={member.id}
                className="border border-slate-200/90 shadow-2xs rounded-2xl bg-white p-4 space-y-3 hover:border-[#0092b3]/50 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={cn(
                        'h-10 w-10 rounded-xl font-bold flex items-center justify-center text-xs shrink-0',
                        isHead ? 'bg-[#0092b3] text-white' : 'bg-slate-100 text-slate-700'
                      )}
                    >
                      {member.name
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900 leading-tight">{member.name}</h4>
                      <span
                        className={cn(
                          'inline-flex items-center px-1.5 py-0.2 rounded text-[9.5px] font-bold mt-0.5',
                          isHead ? 'bg-[#0092b3]/10 text-[#0092b3]' : 'bg-slate-100 text-slate-600'
                        )}
                      >
                        {isHead ? 'CP Head' : 'Channel Partner'}
                      </span>
                    </div>
                  </div>

                  <span
                    className={cn(
                      'px-2 py-0.5 rounded-full text-[9px] font-black',
                      member.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    )}
                  >
                    {member.status}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Partner Code:</span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(member.code)}
                      className="font-mono font-bold text-slate-900 hover:text-[#0092b3] flex items-center gap-1 cursor-pointer"
                    >
                      <span>{member.code}</span>
                      {copiedCode === member.code ? (
                        <Check className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Copy className="h-3 w-3 text-slate-400" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Mobile:</span>
                    <a href={`tel:${member.phone}`} className="font-bold text-slate-900 hover:underline">
                      {member.phone}
                    </a>
                  </div>

                  {member.email && member.email !== '-' && (
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Email:</span>
                      <span className="font-semibold text-slate-800 truncate max-w-[140px]">{member.email}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">City:</span>
                    <span className="font-semibold text-slate-800">{member.city}</span>
                  </div>

                  {member.parentSponsor && (
                    <div className="flex items-center justify-between text-slate-600 border-t border-slate-200/60 pt-1 mt-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Sponsor Code:</span>
                      <span className="font-mono font-bold text-[#0092b3]">{member.parentSponsor}</span>
                    </div>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* ADD TEAM MEMBER MODAL */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="sm:max-w-md bg-white text-slate-900 border border-slate-200 rounded-2xl shadow-2xl p-6">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-[#0092b3]/10 text-[#0092b3] flex items-center justify-center font-bold">
                <UserPlus className="h-4 w-4" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-slate-900">Add Team Member</DialogTitle>
                <DialogDescription className="text-xs text-slate-500 font-normal">
                  Register a new channel partner under your network
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form onSubmit={handleAddMemberSubmit} className="space-y-3.5 py-1 text-xs text-slate-800">
            {addError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {addError}
              </div>
            )}

            <div>
              <label className="font-bold text-slate-700 block mb-1">Partner Full Name *</label>
              <Input
                placeholder="e.g. Ramesh Reddy"
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                className="h-9 text-xs rounded-xl"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Mobile Number *</label>
                <Input
                  placeholder="+91 98765 43210"
                  value={newMemberPhone}
                  onChange={(e) => setNewMemberPhone(e.target.value)}
                  className="h-9 text-xs rounded-xl"
                  required
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Email Address</label>
                <Input
                  placeholder="partner@example.com"
                  value={newMemberEmail}
                  onChange={(e) => setNewMemberEmail(e.target.value)}
                  className="h-9 text-xs rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Role / Designation</label>
                <select
                  value={newMemberRole}
                  onChange={(e) => setNewMemberRole(e.target.value as any)}
                  className="w-full h-9 rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0092b3]"
                >
                  <option value="CHANNEL_PARTNER">Channel Partner</option>
                  <option value="CP_HEAD">CP Head</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">City</label>
                <Input
                  placeholder="Hyderabad"
                  value={newMemberCity}
                  onChange={(e) => setNewMemberCity(e.target.value)}
                  className="h-9 text-xs rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Superior / Sponsor Code</label>
              <Input
                placeholder="e.g. MAYTRIA02"
                value={newMemberSponsor}
                onChange={(e) => setNewMemberSponsor(e.target.value)}
                className="h-9 text-xs rounded-xl font-mono"
              />
            </div>

            <DialogFooter className="pt-2 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddModalOpen(false)}
                className="h-8.5 text-xs font-bold border-slate-200 text-slate-700 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-8.5 text-xs font-bold bg-[#0092b3] hover:bg-[#007d99] text-white rounded-xl"
              >
                {isSubmitting ? 'Adding...' : 'Add Member'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default MyTeamTab
