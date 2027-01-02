import { AppLanguage } from '../i18n/translations';

export type AccountPlanType = 'basic' | 'elite';

export type MembershipStatus = 'active' | 'expired' | 'cancelled' | 'pending';

export type PaymentVerificationStatus =
  | 'verified'
  | 'pending'
  | 'failed'
  | 'cancelled';

export interface AppUser {
  id: string;
  isAuthenticated: boolean;
  fullName: string;
  username?: string;
  bio?: string;
  phone: string;
  email: string;
  profession: string;
  district: string;
  city: string;
  profileImage: string;
  preferredLanguage: AppLanguage;
  accountStatus: 'active' | 'suspended';
  profileVisible: boolean;
  profileCompleted?: boolean;
}

export interface MembershipRecord {
  id: string;
  userId: string;
  planType: AccountPlanType;
  amountPaid: number;
  paymentStatus: PaymentVerificationStatus;
  activationDate: string;
  expiryDate: string;
  membershipStatus: MembershipStatus;
  transactionId: string;
}

export interface PaymentTransaction {
  id: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  userId: string;
  planType: AccountPlanType;
  amountInr: number;
  verificationStatus: PaymentVerificationStatus;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  topic: string;
  subject: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
}

export interface MembershipPlanConfig {
  planType: AccountPlanType;
  title: string;
  priceInr: number;
  validityDays: number;
  features: string[];
}

export interface VipMemberItem {
  id: string;
  userId: string;
  fullName: string;
  profession: string;
  location: string;
  district: string;
  profileImage: string;
  joinedDate: string;
  membershipStatus: MembershipStatus;
  paymentStatus: PaymentVerificationStatus;
  expiryDate: string;
  about: string;
  phone?: string;
}

export const MEMBERSHIP_PLAN_CONFIGS: Record<
  AccountPlanType,
  MembershipPlanConfig
> = {
  basic: {
    planType: 'basic',
    title: 'Portfolio / Education Basic',
    priceInr: 100,
    validityDays: 365,
    features: [
      'Personal StoreMate account',
      'Personal profile creation',
      'Profile image upload',
      'Edit personal details',
      'Normal account access',
    ],
  },
  elite: {
    planType: 'elite',
    title: 'Portfolio / Education Pro',
    priceInr: 1400,
    validityDays: 365,
    features: [
      'All Basic membership features',
      'Elite membership badge',
      'Exclusive Elite profile',
      'Access to Elite Members section',
      'Priority profile visibility',
      'Unlimited portfolio photo & video uploads',
      'All standard StoreMate features',
    ],
  },
};

export function hasActiveVipAccess(membership: MembershipRecord | null): boolean {
  if (!membership) return false;
  if (membership.planType !== 'elite') return false;
  if (membership.membershipStatus !== 'active') return false;
  if (membership.paymentStatus !== 'verified') return false;
  return new Date(membership.expiryDate).getTime() > Date.now();
}

export const DEFAULT_USER: AppUser = {
  id: 'auth-user-aravind',
  isAuthenticated: true,
  fullName: 'Aravind Kumar',
  phone: '+91 98422 00123',
  email: 'aravind.kumar@storemate.in',
  profession: 'Retail Business Owner',
  district: 'Coimbatore',
  city: 'RS Puram',
  profileImage:
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  preferredLanguage: 'en',
  accountStatus: 'active',
  profileVisible: true,
};

export const DEFAULT_MEMBERSHIP: MembershipRecord = {
  id: 'mem-101',
  userId: 'auth-user-aravind',
  planType: 'basic',
  amountPaid: 300,
  paymentStatus: 'verified',
  activationDate: '2026-06-01',
  expiryDate: '2027-06-01',
  membershipStatus: 'active',
  transactionId: 'pay_SM98422BASIC01',
};

export const INITIAL_PAYMENTS: PaymentTransaction[] = [
  {
    id: 'pay_SM98422BASIC01',
    razorpayOrderId: 'order_SM98422BASIC01',
    razorpayPaymentId: 'pay_SM98422BASIC01',
    userId: 'auth-user-aravind',
    planType: 'basic',
    amountInr: 300,
    verificationStatus: 'verified',
    createdAt: '2026-06-01',
  },
];

export const INITIAL_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: 'TKT-2041',
    topic: 'Membership Support',
    subject: 'GST Invoice for Basic Membership',
    description: 'Requested downloadable GST receipt for Basic ₹300 plan.',
    status: 'Resolved',
    createdAt: '2026-11-18',
  },
];

export const SAMPLE_VIP_MEMBERS: VipMemberItem[] = [
  {
    id: 'vip-1',
    userId: 'vip-u-1',
    fullName: 'Karthikeyan R',
    profession: 'Electrical Contractor',
    location: 'RS Puram, Coimbatore',
    district: 'Coimbatore',
    profileImage:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
    joinedDate: '2026-11-28',
    membershipStatus: 'active',
    paymentStatus: 'verified',
    expiryDate: '2027-11-28',
    about: 'Commercial & residential electrical contracting across Western TN.',
    phone: '+91 98430 11922',
  },
  {
    id: 'vip-2',
    userId: 'vip-u-2',
    fullName: 'Priya Dharshini S',
    profession: 'IT & Software Consultant',
    location: 'Peelamedu, Coimbatore',
    district: 'Coimbatore',
    profileImage:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    joinedDate: '2026-11-25',
    membershipStatus: 'active',
    paymentStatus: 'verified',
    expiryDate: '2027-11-25',
    about: 'Building digital commerce & mobile solutions for Tamil Nadu SMEs.',
    phone: '+91 98422 90441',
  },
  {
    id: 'vip-3',
    userId: 'vip-u-3',
    fullName: 'Selvakumar T',
    profession: 'Textile Exporter',
    location: 'Avinashi Road, Tiruppur',
    district: 'Tiruppur',
    profileImage:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    joinedDate: '2026-11-20',
    membershipStatus: 'active',
    paymentStatus: 'verified',
    expiryDate: '2027-11-20',
    about: '100% combed cotton knitwear manufacturer & wholesale supplier.',
    phone: '+91 98940 77312',
  },
  {
    id: 'vip-4',
    userId: 'vip-u-4',
    fullName: 'Meenakshi Sundaram',
    profession: 'Jewellery & Retail',
    location: 'T. Nagar, Chennai',
    district: 'Chennai',
    profileImage:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
    joinedDate: '2026-11-15',
    membershipStatus: 'active',
    paymentStatus: 'verified',
    expiryDate: '2027-11-15',
    about: 'BIS 916 hallmark heritage jewellery showroom.',
    phone: '+91 94440 55890',
  },
];
