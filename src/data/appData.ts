export interface ProjectMedia {
  id: number
  media_type: string
  file_url: string
  title: string
  display_order: number
}

export interface Project {
  id: string
  name: string
  location: string
  status: 'Ongoing' | 'Upcoming' | 'Completed' | string
  type?: string
  totalUnits?: number
  availableUnits?: number
  startingPrice?: string
  image?: string
  thumbnail?: string | null
  projectCode?: string
  slug?: string
  city?: string
  state?: string
  pincode?: string
  isActive?: boolean
  description?: string | null
  developerName?: string | null
  startDate?: string | null
  completionDate?: string | null
  reraNumber?: string | null
  brochure?: string | null
  media?: ProjectMedia[] | null
  rawId?: number
  updatedAt?: string
  createdAt?: string
}

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Follow Up'
  | 'Interested'
  | 'Converted'
  | 'Lost'
  | string

export interface Lead {
  id: string
  name: string
  phone: string
  email: string
  project: string
  budget: string
  source: string
  stage: LeadStatus
  createdDate: string
  notes?: string
  lastActivity?: string
  assignedSalesExec?: string
  assignedTo?: string
  unitType?: string
  project_id?: number
  city?: string
  requirement?: string
  follow_up_date?: string
  rawId?: number | string
}

export interface InventoryItem {
  id: string
  project: string
  block: string
  unitNo: string
  floor: number
  type: string
  sqft: number
  facing: string
  price: string
  numericPrice: number
  status: 'Available' | 'Reserved' | 'Booked' | 'Blocked'
}

export interface SiteVisit {
  id: string
  leadName: string
  leadPhone: string
  project: string
  date: string
  time: string
  salesExecutive: string
  status: 'Scheduled' | 'Completed' | 'Cancelled' | 'Rescheduled'
  cabRequired: boolean
  notes?: string
}

export interface Booking {
  id: string
  customerName: string
  phone: string
  project: string
  unitNo: string
  agreementValue: string
  amountPaid: string
  balanceDue: string
  constructionStage: string
  bankName: string
  bookingDate: string
  nextMilestone: string
}

export const PROJECTS: Project[] = []

export const MONTHLY_SALES_DATA = [
  { month: 'Jan', sales: 4.2 },
  { month: 'Feb', sales: 5.8 },
  { month: 'Mar', sales: 7.1 },
  { month: 'Apr', sales: 6.5 },
  { month: 'May', sales: 8.9 },
  { month: 'Jun', sales: 11.4 },
  { month: 'Jul', sales: 9.8 },
  { month: 'Aug', sales: 14.2 },
]

export const MOCK_LEADS: Lead[] = []

export const MOCK_SITE_VISITS: SiteVisit[] = []
