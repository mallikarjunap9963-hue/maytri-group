import type {
  Project,
  Lead,
  InventoryItem,
  SiteVisit,
  Booking,
} from '@/data/crmData'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://maytri-channel-partner-backend.onrender.com'

export interface BackendUser {
  id: number
  email: string
  first_name: string
  last_name: string
  role?: string
  mobile?: string
}

export interface BackendProject {
  id: number
  project_code: string
  title: string
  slug: string
  location: string
  city: string
  state: string
  pincode: string
  status: string
  is_active: boolean
  description?: string | null
  developer_name?: string | null
  start_date?: string | null
  completion_date?: string | null
  rera_number?: string | null
  thumbnail?: string | null
  brochure?: string | null
  created_at: string
  updated_at: string
}

export interface BackendLead {
  id: number
  customer_name: string
  mobile: string
  email?: string | null
  city?: string | null
  project: {
    id: number
    title: string
    project_code: string
  }
  requirement?: string | null
  status: string
  created_by?: BackendUser | null
  assigned_to?: BackendUser | null
  follow_up_date?: string | null
  created_at: string
  updated_at: string
}

export interface BackendLeadActivity {
  id: number
  activity_type: string
  description: string
  old_status?: string | null
  new_status?: string | null
  performed_by?: BackendUser | null
  created_at: string
}

export interface BackendPartner {
  id: number
  partner_type: string
  superior_code?: string | null
  company_name?: string | null
  address: string
  city: string
  state: string
  pincode: string
  pan_number: string
  aadhar_number: string
  bank_name: string
  bank_account_number: string
  bank_ifsc: string
  is_approved?: boolean
  status?: string
}

// Token storage helpers
export const AuthToken = {
  getAccess: () => localStorage.getItem('maytri_access_token') || '',
  setAccess: (token: string) => localStorage.setItem('maytri_access_token', token),
  getRefresh: () => localStorage.getItem('maytri_refresh_token') || '',
  setRefresh: (token: string) => localStorage.setItem('maytri_refresh_token', token),
  clear: () => {
    localStorage.removeItem('maytri_access_token')
    localStorage.removeItem('maytri_refresh_token')
    localStorage.removeItem('maytri_user')
  },
  getUser: (): BackendUser | null => {
    const raw = localStorage.getItem('maytri_user')
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  },
  setUser: (user: BackendUser) => localStorage.setItem('maytri_user', JSON.stringify(user)),
}

// Reusable HTTP fetcher with Bearer Authorization and Auto Refresh
async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ ok: boolean; data?: T; status: number; message?: string; errors?: any }> {
  const url = `${API_BASE_URL.replace(/\/$/, '')}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`
  const token = AuthToken.getAccess()

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  }

  if (token && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${token}`
  }

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  try {
    const res = await fetch(url, { ...options, headers })
    let data: any = null
    try {
      data = await res.json()
    } catch {
      // response might be empty or non-JSON
    }

    if (res.status === 401 && AuthToken.getRefresh() && !endpoint.includes('/refresh')) {
      // Attempt token refresh
      const refreshed = await ApiService.refreshToken()
      if (refreshed.ok && refreshed.data?.access_token) {
        headers['Authorization'] = `Bearer ${refreshed.data.access_token}`
        const retryRes = await fetch(url, { ...options, headers })
        const retryData = await retryRes.json().catch(() => null)
        return {
          ok: retryRes.ok,
          data: retryData,
          status: retryRes.status,
          message: retryData?.message,
          errors: retryData?.errors,
        }
      }
    }

    return {
      ok: res.ok,
      data,
      status: res.status,
      message: data?.message || (res.ok ? undefined : `Request failed (${res.status})`),
      errors: data?.errors,
    }
  } catch (err: any) {
    console.warn(`[API] Error calling ${endpoint}:`, err)
    return {
      ok: false,
      status: 0,
      message: err?.message || 'Network error or backend unreachable',
    }
  }
}

// Fallback seed data
const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    name: 'Ambhuja By Maytri',
    location: 'Tellapur, Hyderabad',
    type: 'Residential',
    totalUnits: 180,
    availableUnits: 42,
    startingPrice: '₹ 1.25 Cr',
    status: 'Ongoing',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'proj-2',
    name: 'Maytri Heights',
    location: 'Financial District, Gachibowli',
    type: 'Residential',
    totalUnits: 240,
    availableUnits: 18,
    startingPrice: '₹ 1.65 Cr',
    status: 'Ongoing',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'proj-3',
    name: 'Maytri Grand Villas',
    location: 'Neopolis, Kokapet',
    type: 'Villas',
    totalUnits: 50,
    availableUnits: 7,
    startingPrice: '₹ 4.50 Cr',
    status: 'Ongoing',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'proj-4',
    name: 'Maytri Serenity',
    location: 'Miyapur, Hyderabad',
    type: 'Residential',
    totalUnits: 120,
    availableUnits: 85,
    startingPrice: '₹ 85 Lakhs',
    status: 'Upcoming',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
  },
]

const INITIAL_LEADS: Lead[] = [
  {
    id: 'LD-1001',
    name: 'Rajesh Sharma',
    phone: '+91 98765 43210',
    email: 'rajesh.sharma@gmail.com',
    project: 'Ambhuja By Maytri',
    unitType: '3 BHK',
    budget: '₹ 1.3 - 1.5 Cr',
    stage: 'Site Visit Scheduled',
    source: 'Website Direct',
    assignedTo: 'Vikram Reddy',
    notes: 'Interested in East facing high floor. Looking for bank loan facility.',
    createdDate: '2026-08-01',
    lastActivity: 'Site Visit set for 2026-08-04 at 11:00 AM',
  },
  {
    id: 'LD-1002',
    name: 'Priya Ananth',
    phone: '+91 98220 11983',
    email: 'priya.a@techcorp.io',
    project: 'Maytri Grand Villas',
    unitType: '4 BHK Villa',
    budget: '₹ 4.5 - 5.0 Cr',
    stage: 'Token / Negotiation',
    source: 'Referral',
    assignedTo: 'Ananya Rao',
    notes: 'Paid ₹ 5 Lakhs initial token. Custom interior modifications requested.',
    createdDate: '2026-07-28',
    lastActivity: 'Token agreement generated on 2026-08-02',
  },
  {
    id: 'LD-1003',
    name: 'Dr. Suresh Varma',
    phone: '+91 94401 88722',
    email: 'suresh.varma@apollo.org',
    project: 'Maytri Heights',
    unitType: '3 BHK Premium',
    budget: '₹ 1.7 - 1.9 Cr',
    stage: 'Loan Processing',
    source: 'MagicBricks',
    assignedTo: 'Vikram Reddy',
    notes: 'HDFC Home Loan approved for ₹ 1.4 Cr. Awaiting final disbursement.',
    createdDate: '2026-07-20',
    lastActivity: 'Bank document verification completed',
  },
]

let projectsData = [...INITIAL_PROJECTS]
let leadsData = [...INITIAL_LEADS]

export const ApiService = {
  baseUrl: API_BASE_URL,

  // Health check
  async checkHealth(): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/docs`, { method: 'GET' })
      return res.status < 500
    } catch {
      return false
    }
  },

  // Auth: Send OTP
  async sendOtp(mobile: string) {
    return apiFetch('/api/accounts/send-otp', {
      method: 'POST',
      body: JSON.stringify({ mobile }),
    })
  },

  // Auth: Resend OTP
  async resendOtp(mobile: string) {
    return apiFetch('/api/accounts/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ mobile }),
    })
  },

  // Auth: Verify OTP
  async verifyOtp(mobile: string, otp: string) {
    return apiFetch('/api/accounts/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ mobile, otp }),
    })
  },

  // Auth: Register
  async register(params: {
    mobile: string
    email: string
    password: string
    first_name: string
    last_name: string
  }) {
    return apiFetch('/api/accounts/register', {
      method: 'POST',
      body: JSON.stringify(params),
    })
  },

  // Auth: Login
  async login(email: string, password: string) {
    const res = await apiFetch('/api/accounts/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })

    if (res.ok && res.data) {
      if (res.data.access_token || res.data.access) {
        AuthToken.setAccess(res.data.access_token || res.data.access)
      }
      if (res.data.refresh_token || res.data.refresh) {
        AuthToken.setRefresh(res.data.refresh_token || res.data.refresh)
      }
      if (res.data.user) {
        AuthToken.setUser(res.data.user)
      }
    }

    return res
  },

  // Auth: Refresh Token
  async refreshToken() {
    const refreshToken = AuthToken.getRefresh()
    if (!refreshToken) return { ok: false, status: 401 }

    const res = await apiFetch('/api/accounts/refresh', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: refreshToken }),
    })

    if (res.ok && res.data?.access_token) {
      AuthToken.setAccess(res.data.access_token)
    }
    return res
  },

  // Auth: Current User Me
  async getMe() {
    return apiFetch<BackendUser>('/api/accounts/me')
  },

  // Auth: Forgot Password
  async forgotPassword(email: string) {
    return apiFetch('/api/accounts/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    })
  },

  // Auth: Verify Reset OTP
  async verifyResetOtp(email: string, otp: string) {
    return apiFetch('/api/accounts/verify-reset-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    })
  },

  // Auth: Reset Password
  async resetPassword(reset_token: string, new_password: string, confirm_password: string) {
    return apiFetch('/api/accounts/reset-password', {
      method: 'POST',
      body: JSON.stringify({ reset_token, new_password, confirm_password }),
    })
  },

  // Partners: Profile
  async getPartnerProfile() {
    return apiFetch<BackendPartner>('/api/partners/profile')
  },

  // Partners: Submit KYC
  async submitKYC(formData: FormData) {
    return apiFetch('/api/partners/kyc', {
      method: 'POST',
      body: formData,
    })
  },

  // Partners: Approve
  async approvePartner(partnerId: number) {
    return apiFetch(`/api/partners/${partnerId}/approve`, {
      method: 'POST',
    })
  },

  // Partners: Reject
  async rejectPartner(partnerId: number) {
    return apiFetch(`/api/partners/${partnerId}/reject`, {
      method: 'POST',
    })
  },

  // Partners: Tree
  async getPartnerTree() {
    return apiFetch('/api/partners/tree')
  },

  // Partners: My Team
  async getMyTeam() {
    return apiFetch('/api/partners/my-team')
  },

  // Projects: List
  async getProjects(params?: {
    q?: string
    status?: string
    city?: string
    is_active?: boolean
    page?: number
    page_size?: number
  }): Promise<Project[]> {
    const query = new URLSearchParams()
    if (params?.q) query.set('q', params.q)
    if (params?.status) query.set('status', params.status)
    if (params?.city) query.set('city', params.city)
    if (params?.is_active !== undefined) query.set('is_active', String(params.is_active))
    if (params?.page) query.set('page', String(params.page))
    if (params?.page_size) query.set('page_size', String(params.page_size))

    const qs = query.toString() ? `?${query.toString()}` : ''
    const res = await apiFetch<{ items: BackendProject[]; count: number }>(`/api/projects/${qs}`)

    if (res.ok && res.data?.items && res.data.items.length > 0) {
      return res.data.items.map((p) => ({
        id: String(p.id),
        name: p.title,
        location: `${p.location}, ${p.city}`,
        type: 'Residential',
        totalUnits: 100,
        availableUnits: 25,
        startingPrice: '₹ 1.20 Cr',
        status: (p.status || 'Ongoing') as any,
        image: p.thumbnail || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
      }))
    }

    return [...projectsData]
  },

  // Projects: Detail
  async getProject(projectId: number) {
    return apiFetch<BackendProject>(`/api/projects/${projectId}/`)
  },

  // Leads: List
  async getLeads(params?: {
    q?: string
    status?: string
    project_id?: number
    city?: string
    page?: number
    page_size?: number
  }): Promise<Lead[]> {
    const query = new URLSearchParams()
    if (params?.q) query.set('q', params.q)
    if (params?.status) query.set('status', params.status)
    if (params?.project_id) query.set('project_id', String(params.project_id))
    if (params?.city) query.set('city', params.city)
    if (params?.page) query.set('page', String(params.page))
    if (params?.page_size) query.set('page_size', String(params.page_size))

    const qs = query.toString() ? `?${query.toString()}` : ''
    const res = await apiFetch<{ items: BackendLead[]; count: number }>(`/api/leads/${qs}`)

    if (res.ok && res.data?.items && res.data.items.length > 0) {
      return res.data.items.map((l) => ({
        id: `LD-${l.id}`,
        name: l.customer_name,
        phone: l.mobile,
        email: l.email || '-',
        project: l.project?.title || 'Maytri Project',
        unitType: '2/3 BHK',
        budget: '₹ 1.2 Cr',
        stage: (l.status || 'New Inquiry') as any,
        source: 'Channel Partner',
        assignedTo: l.assigned_to ? `${l.assigned_to.first_name} ${l.assigned_to.last_name}` : 'Unassigned',
        notes: l.requirement || 'No notes provided',
        createdDate: l.created_at ? l.created_at.split('T')[0] : '2026-08-01',
        lastActivity: l.follow_up_date ? `Follow up on ${l.follow_up_date.split('T')[0]}` : 'Recently registered',
      }))
    }

    return [...leadsData]
  },

  // Leads: Create
  async createLead(newLeadData: Partial<Lead> & { project_id?: number }): Promise<Lead> {
    const payload = {
      customer_name: newLeadData.name || 'New Customer',
      mobile: newLeadData.phone ? newLeadData.phone.replace(/[^0-9]/g, '').slice(-10) : '9876543210',
      email: newLeadData.email || undefined,
      city: 'Hyderabad',
      project_id: newLeadData.project_id || 1,
      requirement: newLeadData.notes || newLeadData.unitType || 'Apartment requirement',
      follow_up_date: new Date(Date.now() + 86400000 * 3).toISOString(),
    }

    const res = await apiFetch('/api/leads/', {
      method: 'POST',
      body: JSON.stringify(payload),
    })

    const createdLead: Lead = {
      id: res.data?.id ? `LD-${res.data.id}` : `LD-${Math.floor(1000 + Math.random() * 9000)}`,
      name: newLeadData.name || 'New Customer',
      phone: newLeadData.phone || '+91 98765 43210',
      email: newLeadData.email || 'customer@example.com',
      project: newLeadData.project || 'Ambhuja By Maytri',
      unitType: newLeadData.unitType || '3 BHK',
      budget: newLeadData.budget || '₹ 1.2 - 1.5 Cr',
      stage: (newLeadData.stage || 'New Inquiry') as any,
      source: newLeadData.source || 'Channel Partner',
      assignedTo: newLeadData.assignedTo || 'Vikram Reddy',
      notes: newLeadData.notes || 'Created via Channel Partner Portal',
      createdDate: new Date().toISOString().split('T')[0],
      lastActivity: 'Lead submitted to backend',
    }

    leadsData = [createdLead, ...leadsData]
    return createdLead
  },

  // Leads: Update
  async updateLead(leadId: number, updateData: {
    customer_name?: string
    mobile?: string
    email?: string
    city?: string
    requirement?: string
    status?: string
    follow_up_date?: string
  }) {
    return apiFetch(`/api/leads/${leadId}/`, {
      method: 'PATCH',
      body: JSON.stringify(updateData),
    })
  },

  // Leads: Assign
  async assignLead(leadId: number, assignedToId: number) {
    return apiFetch(`/api/leads/${leadId}/assign/`, {
      method: 'POST',
      body: JSON.stringify({ assigned_to_id: assignedToId }),
    })
  },

  // Leads: List Activities
  async getLeadActivities(leadId: number, page = 1, pageSize = 20) {
    return apiFetch<{ items: BackendLeadActivity[]; count: number }>(
      `/api/leads/${leadId}/activities/?page=${page}&page_size=${pageSize}`
    )
  },

  // Leads: Add Note / Activity
  async addLeadNote(leadId: number, data: { activity_type: string; description: string }) {
    return apiFetch(`/api/leads/${leadId}/activities/`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  // Extra Mock CRM data helpers
  async getInventory(): Promise<InventoryItem[]> {
    return [
      { id: 'inv-101', project: 'Ambhuja By Maytri', block: 'Tower A', unitNo: 'A-102', floor: 1, type: '2 BHK', sqft: 1250, facing: 'East', price: '₹ 1.15 Cr', numericPrice: 11500000, status: 'Available' },
      { id: 'inv-102', project: 'Ambhuja By Maytri', block: 'Tower A', unitNo: 'A-405', floor: 4, type: '3 BHK', sqft: 1680, facing: 'East', price: '₹ 1.45 Cr', numericPrice: 14500000, status: 'Reserved' },
      { id: 'inv-103', project: 'Ambhuja By Maytri', block: 'Tower A', unitNo: 'A-901', floor: 9, type: '3 BHK', sqft: 1850, facing: 'North', price: '₹ 1.60 Cr', numericPrice: 16000000, status: 'Booked' },
      { id: 'inv-104', project: 'Ambhuja By Maytri', block: 'Tower B', unitNo: 'B-1204', floor: 12, type: '4 BHK Penthouse', sqft: 2800, facing: 'East', price: '₹ 2.40 Cr', numericPrice: 24000000, status: 'Available' },
    ]
  },

  async getSiteVisits(): Promise<SiteVisit[]> {
    return [
      {
        id: 'SV-501',
        leadName: 'Rajesh Sharma',
        leadPhone: '+91 98765 43210',
        project: 'Ambhuja By Maytri',
        date: '2026-08-04',
        time: '11:00 AM',
        salesExecutive: 'Vikram Reddy',
        status: 'Scheduled',
        cabRequired: true,
        notes: 'Pick up from Financial District. Family of 4 coming.',
      },
    ]
  },

  async createSiteVisit(newVisitData: Omit<SiteVisit, 'id'>): Promise<SiteVisit> {
    const createdVisit: SiteVisit = {
      ...newVisitData,
      id: `SV-${Math.floor(500 + Math.random() * 500)}`,
    }
    return createdVisit
  },

  async getBookings(): Promise<Booking[]> {
    return [
      {
        id: 'BK-2026-089',
        customerName: 'Amitabh Sen',
        phone: '+91 98300 45678',
        project: 'Maytri Heights',
        unitNo: '1-804',
        agreementValue: '₹ 1.85 Cr',
        amountPaid: '₹ 45.0 Lakhs',
        balanceDue: '₹ 1.40 Cr',
        constructionStage: 'Structure 50%',
        bankName: 'ICICI Bank',
        bookingDate: '2026-07-30',
        nextMilestone: 'Plastering Stage - ₹ 25 Lakhs due on 2026-09-15',
      },
    ]
  },
}
