export type AdminNavKey =
  | 'dashboard'
  | 'users'
  | 'business_profiles'
  | 'career_hub'
  | 'memberships'
  | 'payments'
  | 'pricing'
  | 'revenue_analytics'
  | 'notifications'
  | 'settings'
  | 'customers'
  | 'support'
  | 'monitoring'
  | 'traffic_maintenance'
  | 'shops_memberships'
  | 'category_management'
  | 'activity_logs';

export type AnalyticsPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface AdminUser {
  id: string;
  username: string;
  fullName: string;
  role: 'admin' | 'super_admin';
}

export interface AnalyticsPoint {
  label: string;
  customers: number;
  payments: number;
  transactions?: number;
}

export interface RecentUserRow {
  id: string;
  fullName: string;
  username: string;
  phoneNumber: string;
  accountStatus: string;
  createdAt: string;
}

export interface DashboardOverviewData {
  totalCustomers: number;
  activeCustomers?: number;
  totalBusinessProfiles?: number;
  totalPortfolios?: number;
  totalPosters?: number;
  totalEmergency?: number;
  totalPaymentsCount?: number;
  totalPaymentsInr: number;
  pendingPayments?: number;
  failedPayments?: number;
  totalShopsAndServices?: number;
  totalVipMembers?: number;
  unreadSupportCount?: number;
  recentUsers?: RecentUserRow[];
  recentTransactions?: PaymentRecord[];
  paymentAnalytics?: {
    successful: number;
    failed: number;
    pending: number;
    totalRevenueInr: number;
  };
  membershipAnalytics?: {
    basic: number;
    premium: number;
    vip: number;
    expired: number;
  };
  categoryAnalytics?: {
    shops: number;
    services: number;
    transport: number;
    clubs: number;
    government: number;
    career: number;
  };
  series: AnalyticsPoint[];
}

export type PaymentStatus = 'Success' | 'Pending' | 'Failed';

export interface PaymentRecord {
  transactionId: string;
  customerName: string;
  phoneNumber: string;
  planName: string;
  amountInr: number;
  paymentDate: string;
  status: PaymentStatus;
}

export type CustomerStatus = 'Active' | 'Suspended' | 'Pending';

export interface CustomerRecord {
  id: string;
  profileImage: string;
  fullName: string;
  email: string;
  phone: string;
  district: string;
  planName: string;
  registrationDate: string;
  status: CustomerStatus;
}

export type SupportStatus = 'Pending' | 'Resolved';

export interface SupportMessageRecord {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  submittedDate: string;
  status: SupportStatus;
  adminReply?: string;
}

export type HealthSeverity = 'Normal' | 'Warning' | 'Critical' | 'Unavailable';

export interface CloudinaryQuotaMetric {
  used: number;
  limit: number;
  remaining: number;
  percent: number;
}

export interface CloudinaryMonitoringData {
  available: boolean;
  status: HealthSeverity;
  plan?: string;
  reason?: string;
  storage?: CloudinaryQuotaMetric;
  bandwidth?: CloudinaryQuotaMetric;
  transformations?: CloudinaryQuotaMetric;
  lastCheckedAt: string;
}

export interface DatabaseMonitoringData {
  available: boolean;
  connected: boolean;
  status: HealthSeverity;
  responseTimeMs: number | null;
  queryErrors: number;
  connectionFailures: number;
  lastCheckedAt: string;
}

export interface ServerMonitoringData {
  online: boolean;
  status: HealthSeverity;
  cpuPercent: number;
  ramPercent: number;
  usedMemMb: number;
  totalMemMb: number;
  uptimeSeconds: number;
  avgApiResponseMs: number;
  serverErrors: number;
  lastCheckedAt: string;
}

export interface SystemMonitoringOverview {
  cloudinary: CloudinaryMonitoringData;
  database: DatabaseMonitoringData;
  server: ServerMonitoringData;
  errorsSummary: {
    status: HealthSeverity;
    totalOccurrences: number;
    criticalCount: number;
  };
  unreadAlerts: number;
  lastCheckedAt: string;
}

export interface AppErrorLog {
  errorId: string;
  errorType: string;
  errorMessage: string;
  location: string;
  occurredAt: string;
  frequency: number;
  severity: 'Info' | 'Warning' | 'Critical';
}

export interface SystemAlertItem {
  id: string;
  source: string;
  severity: 'Normal' | 'Warning' | 'Critical';
  title: string;
  message: string;
  isRead: boolean;
  isResolved: boolean;
  createdAt: string;
}

export interface TrafficMaintenanceData {
  capacity: {
    totalRegisteredUsers: number;
    activeUsers: number;
    concurrentUsers: number;
    plannedCapacity: number;
    nextUpgradeTarget: number;
    usagePercent: number;
    thresholds: number[];
  };
  traffic: {
    requestsPerMinute: number;
    networkBytesIn: number;
    networkBytesOut: number;
  };
  server: ServerMonitoringData;
  database: DatabaseMonitoringData & { sizeBytes: number };
  maintenance: {
    enabled: boolean;
    reason: string | null;
    startedAt: string | null;
    endsAt: string | null;
    durationMinutes: number | null;
    activatedBy: string | null;
  };
  upgradeStatus: string;
  checklist: {
    key: string;
    title: string;
    completed: boolean;
    updatedAt: string;
  }[];
  notifications: {
    id: string;
    eventType: string;
    targetCount: number;
    deliveredCount: number;
    status: string;
    message: string;
    createdAt: string;
  }[];
  auditLogs: {
    id: string;
    adminUsername: string;
    action: string;
    reason: string;
    details: string;
    createdAt: string;
  }[];
}

export interface AdminShopRecord {
  id: string;
  userId: string;
  ownerName: string;
  ownerEmail: string;
  membershipId: string;
  membershipName: string;
  isElite: boolean;
  shopName: string;
  description: string;
  logoUrl: string | null;
  phoneNumber: string | null;
  whatsappNumber: string | null;
  address: string | null;
  district: string | null;
  city: string | null;
  area: string | null;
  mapUrl: string | null;
  isPublished: boolean;
  status: 'Active' | 'Pending' | 'Rejected' | 'Suspended';
  mediaCount: number;
  maxMediaUploads: number | null;
  createdAt: string;
  socialLinks?: {
    id: string;
    platform: string;
    url: string;
    isVisible: boolean;
  }[];
  media?: {
    id: string;
    mediaUrl: string;
    mediaType: 'image' | 'video';
    caption: string | null;
    createdAt: string;
  }[];
}

export interface AdminMembershipRecord {
  id: string;
  name: string;
  price: number;
  maxMediaUploads: number | null;
  isElite: boolean;
}

export interface AdminCategoryProfileRecord {
  id: string;
  ownerId: string;
  ownerName?: string;
  ownerEmail?: string;
  categoryKey: string;
  title: string;
  district: string | null;
  approvalStatus: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  isPublished: number | boolean;
  rejectionReason: string | null;
  updatedAt: string;
}

export interface AdminGovAppRecord {
  id: string;
  applicationName: string;
  departmentName: string;
  district: string | null;
  lastDate: string | null;
  officialLink: string;
  officialSourceUrl: string;
  approvalStatus: string;
  lastUpdatedAt: string;
}

export interface AdminTrainRecord {
  id: string;
  trainName: string;
  trainNumber: string;
  trainType: string;
  district: string;
  startingStation: string;
  destinationStation: string;
  departureTime: string;
  arrivalTime: string;
  operatingDays: string[];
  verificationStatus: string;
  approvalStatus: string;
  contributorName: string | null;
  lastUpdatedAt: string;
}

export interface AdminDistrictRecord {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
}

export interface AdminContributorRecord {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  role: string;
  assignedCategories: string[];
  assignedDistricts: string[];
  isActive: boolean;
}

export interface AdminAuditRecord {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  previousStatus: string | null;
  newStatus: string;
  actorId: string;
  actorRole: string;
  notes: string | null;
  createdAt: string;
}
