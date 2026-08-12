import type {
  Project,
  Lead,
  InventoryItem,
  SiteVisit,
  Booking,
} from '@/data/crmData'

const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || ''

// Default initial dataset returned by backend API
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
  {
    id: 'LD-1004',
    name: 'Ketan Patel',
    phone: '+91 97123 99881',
    email: 'ketan.patel@suratdiamonds.com',
    project: 'Ambhuja By Maytri',
    unitType: '2 BHK',
    budget: '₹ 1.1 - 1.3 Cr',
    stage: 'New Inquiry',
    source: 'Facebook Ads',
    assignedTo: 'Sneha Kapoor',
    notes: 'Enquired via digital campaign. Prefers evening callbacks.',
    createdDate: '2026-08-03',
    lastActivity: 'Welcome brochure sent on WhatsApp',
  },
  {
    id: 'LD-1005',
    name: 'Srikanth K',
    phone: '+91 99001 54321',
    email: 'srikanth.k@outlook.com',
    project: 'Maytri Serenity',
    unitType: '2 BHK',
    budget: '₹ 85 - 95 Lakhs',
    stage: 'New Inquiry',
    source: 'Housing.com',
    assignedTo: 'Sneha Kapoor',
    notes: 'Looking for early bird pricing for pre-launch phase.',
    createdDate: '2026-08-02',
    lastActivity: 'Project video tour shared',
  },
  {
    id: 'LD-1006',
    name: 'Amitabh Sen',
    phone: '+91 98300 45678',
    email: 'amitabh.sen@wipro.com',
    project: 'Maytri Heights',
    unitType: '3 BHK Luxury',
    budget: '₹ 1.8 Cr',
    stage: 'Booked',
    source: 'Site Walk-in',
    assignedTo: 'Ananya Rao',
    notes: 'Flat 1204 booked. All stage payment schedule finalized.',
    createdDate: '2026-07-15',
    lastActivity: 'Agreement signed on 2026-07-30',
  },
  {
    id: 'LD-1007',
    name: 'Meenakshi Sundaram',
    phone: '+91 96543 21098',
    email: 'meena.s@tcs.com',
    project: 'Ambhuja By Maytri',
    unitType: '3 BHK',
    budget: '₹ 1.4 Cr',
    stage: 'Site Visit Scheduled',
    source: 'Website Direct',
    assignedTo: 'Vikram Reddy',
    notes: 'Family visit scheduled for Sunday. Requested pickup from Hitec City.',
    createdDate: '2026-08-02',
    lastActivity: 'Cab confirmation sent',
  },
  {
    id: 'LD-1008',
    name: 'Venkat Rao G',
    phone: '+91 98490 65432',
    email: 'venkat.rao@yahoo.com',
    project: 'Maytri Serenity',
    unitType: '2 BHK',
    budget: '₹ 75 Lakhs',
    stage: 'Lost',
    source: 'MagicBricks',
    assignedTo: 'Sneha Kapoor',
    notes: 'Required immediate possession within 1 month. Opted for resale unit.',
    createdDate: '2026-07-10',
    lastActivity: 'Lead closed as Lost - Timeline mismatch',
  },
]

const INITIAL_INVENTORY: InventoryItem[] = [
  { id: 'inv-101', project: 'Ambhuja By Maytri', block: 'Tower A', unitNo: 'A-102', floor: 1, type: '2 BHK', sqft: 1250, facing: 'East', price: '₹ 1.15 Cr', numericPrice: 11500000, status: 'Available' },
  { id: 'inv-102', project: 'Ambhuja By Maytri', block: 'Tower A', unitNo: 'A-405', floor: 4, type: '3 BHK', sqft: 1680, facing: 'East', price: '₹ 1.45 Cr', numericPrice: 14500000, status: 'Reserved' },
  { id: 'inv-103', project: 'Ambhuja By Maytri', block: 'Tower A', unitNo: 'A-901', floor: 9, type: '3 BHK', sqft: 1850, facing: 'North', price: '₹ 1.60 Cr', numericPrice: 16000000, status: 'Booked' },
  { id: 'inv-104', project: 'Ambhuja By Maytri', block: 'Tower B', unitNo: 'B-1204', floor: 12, type: '4 BHK Penthouse', sqft: 2800, facing: 'East', price: '₹ 2.40 Cr', numericPrice: 24000000, status: 'Available' },
  { id: 'inv-105', project: 'Maytri Heights', block: 'Block 1', unitNo: '1-302', floor: 3, type: '2 BHK', sqft: 1350, facing: 'West', price: '₹ 1.30 Cr', numericPrice: 13000000, status: 'Available' },
  { id: 'inv-106', project: 'Maytri Heights', block: 'Block 1', unitNo: '1-804', floor: 8, type: '3 BHK', sqft: 1920, facing: 'East', price: '₹ 1.85 Cr', numericPrice: 18500000, status: 'Booked' },
  { id: 'inv-107', project: 'Maytri Grand Villas', block: 'Villa Row A', unitNo: 'V-07', floor: 2, type: '4 BHK Triplex', sqft: 4200, facing: 'East', price: '₹ 4.85 Cr', numericPrice: 48500000, status: 'Reserved' },
  { id: 'inv-108', project: 'Maytri Grand Villas', block: 'Villa Row B', unitNo: 'V-12', floor: 2, type: '4 BHK Triplex', sqft: 4500, facing: 'North', price: '₹ 5.20 Cr', numericPrice: 52000000, status: 'Available' },
  { id: 'inv-109', project: 'Maytri Serenity', block: 'Wing A', unitNo: 'S-201', floor: 2, type: '2 BHK', sqft: 1100, facing: 'East', price: '₹ 88 Lakhs', numericPrice: 8800000, status: 'Available' },
  { id: 'inv-110', project: 'Maytri Serenity', block: 'Wing A', unitNo: 'S-504', floor: 5, type: '3 BHK', sqft: 1450, facing: 'West', price: '₹ 1.10 Cr', numericPrice: 11000000, status: 'Available' },
]

const INITIAL_VISITS: SiteVisit[] = [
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
  {
    id: 'SV-502',
    leadName: 'Meenakshi Sundaram',
    leadPhone: '+91 96543 21098',
    project: 'Ambhuja By Maytri',
    date: '2026-08-05',
    time: '03:30 PM',
    salesExecutive: 'Vikram Reddy',
    status: 'Scheduled',
    cabRequired: true,
    notes: 'Interested in club house proximity and swimming pool view.',
  },
  {
    id: 'SV-503',
    leadName: 'Karthik Raja',
    leadPhone: '+91 91234 56789',
    project: 'Maytri Heights',
    date: '2026-08-02',
    time: '02:00 PM',
    salesExecutive: 'Ananya Rao',
    status: 'Completed',
    cabRequired: false,
    notes: 'Visited flat 804. Follow up on Tuesday regarding payment terms.',
  },
  {
    id: 'SV-504',
    leadName: 'Gargi Bannerjee',
    leadPhone: '+91 98877 66554',
    project: 'Maytri Grand Villas',
    date: '2026-08-01',
    time: '10:30 AM',
    salesExecutive: 'Sneha Kapoor',
    status: 'Completed',
    cabRequired: false,
    notes: 'Visited Villa 07. Requested 3D floor plan modifications.',
  },
]

const INITIAL_BOOKINGS: Booking[] = [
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
  {
    id: 'BK-2026-072',
    customerName: 'Narayana Murthy P',
    phone: '+91 99490 12345',
    project: 'Ambhuja By Maytri',
    unitNo: 'A-901',
    agreementValue: '₹ 1.60 Cr',
    amountPaid: '₹ 80.0 Lakhs',
    balanceDue: '₹ 80.0 Lakhs',
    constructionStage: 'Structure Complete',
    bankName: 'SBI Home Loans',
    bookingDate: '2026-06-12',
    nextMilestone: 'Flooring & Tiling - ₹ 30 Lakhs due on 2026-08-25',
  },
  {
    id: 'BK-2026-041',
    customerName: 'Rohan Deshmukh',
    phone: '+91 98200 98765',
    project: 'Maytri Grand Villas',
    unitNo: 'V-04',
    agreementValue: '₹ 4.50 Cr',
    amountPaid: '₹ 3.50 Cr',
    balanceDue: '₹ 1.00 Cr',
    constructionStage: 'Plastering',
    bankName: 'Self-funded / HDFC',
    bookingDate: '2026-03-20',
    nextMilestone: 'Handover & Possession - ₹ 1.00 Cr due on 2026-11-01',
  },
]

// In-memory API Data Store
let projectsData = [...INITIAL_PROJECTS]
let leadsData = [...INITIAL_LEADS]
let inventoryData = [...INITIAL_INVENTORY]
let visitsData = [...INITIAL_VISITS]
let bookingsData = [...INITIAL_BOOKINGS]

// Simulated API Delay helper
const apiDelay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

export const ApiService = {
  // Projects API
  async getProjects(): Promise<Project[]> {
    if (API_BASE_URL) {
      try {
        const res = await fetch(`${API_BASE_URL}/projects`)
        if (res.ok) return await res.json()
      } catch (err) {
        console.warn('API connection failed, serving via API Service Store:', err)
      }
    }
    await apiDelay(250)
    return [...projectsData]
  },

  // Leads API
  async getLeads(): Promise<Lead[]> {
    if (API_BASE_URL) {
      try {
        const res = await fetch(`${API_BASE_URL}/leads`)
        if (res.ok) return await res.json()
      } catch (err) {
        console.warn('API connection failed, serving via API Service Store:', err)
      }
    }
    await apiDelay(300)
    return [...leadsData]
  },

  async createLead(newLeadData: Omit<Lead, 'id' | 'createdDate' | 'lastActivity'>): Promise<Lead> {
    const createdLead: Lead = {
      ...newLeadData,
      id: `LD-${Math.floor(1000 + Math.random() * 9000)}`,
      createdDate: new Date().toISOString().split('T')[0],
      lastActivity: 'Lead created via API',
    }

    if (API_BASE_URL) {
      try {
        const res = await fetch(`${API_BASE_URL}/leads`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(createdLead),
        })
        if (res.ok) return await res.json()
      } catch (err) {
        console.warn('API Post failed, updating API Service Store:', err)
      }
    }

    await apiDelay(300)
    leadsData = [createdLead, ...leadsData]
    return createdLead
  },

  // Inventory API
  async getInventory(): Promise<InventoryItem[]> {
    if (API_BASE_URL) {
      try {
        const res = await fetch(`${API_BASE_URL}/inventory`)
        if (res.ok) return await res.json()
      } catch (err) {
        console.warn('API connection failed, serving via API Service Store:', err)
      }
    }
    await apiDelay(250)
    return [...inventoryData]
  },

  // Site Visits API
  async getSiteVisits(): Promise<SiteVisit[]> {
    if (API_BASE_URL) {
      try {
        const res = await fetch(`${API_BASE_URL}/site-visits`)
        if (res.ok) return await res.json()
      } catch (err) {
        console.warn('API connection failed, serving via API Service Store:', err)
      }
    }
    await apiDelay(250)
    return [...visitsData]
  },

  async createSiteVisit(newVisitData: Omit<SiteVisit, 'id'>): Promise<SiteVisit> {
    const createdVisit: SiteVisit = {
      ...newVisitData,
      id: `SV-${Math.floor(500 + Math.random() * 500)}`,
    }

    if (API_BASE_URL) {
      try {
        const res = await fetch(`${API_BASE_URL}/site-visits`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(createdVisit),
        })
        if (res.ok) return await res.json()
      } catch (err) {
        console.warn('API Post failed, updating API Service Store:', err)
      }
    }

    await apiDelay(300)
    visitsData = [createdVisit, ...visitsData]
    return createdVisit
  },

  // Bookings API
  async getBookings(): Promise<Booking[]> {
    if (API_BASE_URL) {
      try {
        const res = await fetch(`${API_BASE_URL}/bookings`)
        if (res.ok) return await res.json()
      } catch (err) {
        console.warn('API connection failed, serving via API Service Store:', err)
      }
    }
    await apiDelay(250)
    return [...bookingsData]
  },
}
