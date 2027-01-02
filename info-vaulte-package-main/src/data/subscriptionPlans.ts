export type SubscriptionCategoryKey =
  | 'shops'
  | 'services'
  | 'transport'
  | 'clubs'
  | 'government'
  | 'career'
  | 'elite';

export interface SubscriptionPlan {
  id: string;
  categoryKey: SubscriptionCategoryKey;
  categoryLabel: string;
  name: string;
  priceInr: number;
  validity: string;
  validityDays: number;
  features: string[];
  benefits: string[];
  isElite?: boolean;
}

export const SUBSCRIPTION_CATEGORIES: {
  key: SubscriptionCategoryKey;
  title: string;
  subtitle: string;
}[] = [
  { key: 'shops', title: 'Shops Membership', subtitle: 'List & promote your local shop' },
  { key: 'services', title: 'Services Membership', subtitle: 'Get hired by nearby customers' },
  { key: 'transport', title: 'Transport Membership', subtitle: 'Travels, taxi, auto & goods' },
  { key: 'clubs', title: 'Clubs Membership', subtitle: 'Clubs & community associations' },
  { key: 'government', title: 'Government Membership', subtitle: 'Public & institutional directory' },
  { key: 'career', title: 'Portfolio / Education Profile', subtitle: 'Education, student & professional portfolios' },
  { key: 'elite', title: 'Elite Membership', subtitle: 'Exclusive StoreMate Elite benefits' },
];

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  // Business Account Plans
  {
    id: 'shops-services-basic',
    categoryKey: 'shops',
    categoryLabel: 'Business Account',
    name: 'Business Basic (Max 10 Posts)',
    priceInr: 105,
    validity: 'One-Time',
    validityDays: 365,
    features: [
      'Create one business profile/card',
      'Add business information, images & logo',
      'Add social media links',
      'Publish up to 10 posts & manage business profile',
    ],
    benefits: ['Reach local Tamil Nadu shoppers directly', 'Upgrade anytime to Business Pro'],
  },
  {
    id: 'shops-services-premium-upgrade',
    categoryKey: 'shops',
    categoryLabel: 'Business Account',
    name: 'Business Pro (Unlimited Posts)',
    priceInr: 1800,
    validity: 'One-Time',
    validityDays: 365,
    features: [
      'Everything included in Business Basic',
      'Unlimited posts',
      'Business review option & Dedicated E-Page',
      'Premium business presentation & enhanced visibility',
    ],
    benefits: ['Maximum customer trust & top Nearby placement'],
    isElite: true,
  },

  // Services Membership
  {
    id: 'services-basic',
    categoryKey: 'services',
    categoryLabel: 'Services Membership',
    name: 'Services Provider Plan',
    priceInr: 300,
    validity: '1 Year',
    validityDays: 365,
    features: [
      'Service provider card in Popular Services',
      'Direct Call, WhatsApp & Directions',
      'Skill & service area listing',
    ],
    benefits: ['Receive local service inquiries with zero commission'],
  },
  {
    id: 'services-pro',
    categoryKey: 'services',
    categoryLabel: 'Services Membership',
    name: 'Services Verified Pro',
    priceInr: 1000,
    validity: '1 Year',
    validityDays: 365,
    features: [
      'Everything in Provider Plan',
      'Verified Technician badge',
      'Top placement in Find Near Me results',
    ],
    benefits: ['Priority visibility for urgent local service calls'],
  },

  // Transport Membership
  {
    id: 'transport-basic',
    categoryKey: 'transport',
    categoryLabel: 'Transport Membership',
    name: 'Transport & Travels Membership',
    priceInr: 600,
    validity: '1 Year',
    validityDays: 365,
    features: [
      'Listing under Transport & Travels',
      'Bus, taxi, auto & goods category tags',
      'Direct Call & WhatsApp booking link',
    ],
    benefits: ['Connect with daily commuters & outstation travelers'],
  },
  {
    id: 'transport-fleet',
    categoryKey: 'transport',
    categoryLabel: 'Transport Membership',
    name: 'Transport Fleet Priority',
    priceInr: 1000,
    validity: '1 Year',
    validityDays: 365,
    features: [
      'Everything in Transport Plan',
      'Verified Fleet badge',
      'Priority Nearby & Route visibility',
    ],
    benefits: ['Stand out in Airport, Drop Taxi & Tour searches'],
  },

  // Clubs Membership
  {
    id: 'clubs-standard',
    categoryKey: 'clubs',
    categoryLabel: 'Clubs Membership',
    name: 'Clubs & Associations Membership',
    priceInr: 2500,
    validity: '1 Year',
    validityDays: 365,
    features: [
      'Club & Association directory card',
      'Event & member contact listing',
      'District-wide discovery',
    ],
    benefits: ['Grow community membership across Tamil Nadu'],
  },

  // Government Membership
  {
    id: 'government-participation',
    categoryKey: 'government',
    categoryLabel: 'Government Participation',
    name: 'Government Participation Membership',
    priceInr: 500,
    validity: '1 Year',
    validityDays: 365,
    features: [
      'Official Government E-Page & department info',
      'Job notifications, recruitment updates & announcements',
      'Admin verification badge for official departments',
    ],
    benefits: ['Connect citizens with verified public services'],
  },

  // Portfolio / Education Profile Plans
  {
    id: 'career-basic',
    categoryKey: 'career',
    categoryLabel: 'Portfolio / Education Profile',
    name: 'Portfolio Basic',
    priceInr: 100,
    validity: 'One-Time',
    validityDays: 365,
    features: [
      'Create one portfolio/profile',
      'Add personal information & upload profile image',
      'Add education, skills & portfolio details',
      'Manage and edit the profile',
    ],
    benefits: ['Ideal for education, student & personal portfolios'],
  },
  {
    id: 'career-pro',
    categoryKey: 'career',
    categoryLabel: 'Portfolio / Education Profile',
    name: 'Portfolio Pro',
    priceInr: 1400,
    validity: 'One-Time',
    validityDays: 365,
    features: [
      'Everything included in Basic',
      'Premium portfolio presentation',
      'Advanced portfolio features',
      'Enhanced profile visibility & additional premium features',
    ],
    benefits: ['Maximum visibility to Tamil Nadu clients & recruiters'],
    isElite: true,
  },
  {
    id: 'career-post-single',
    categoryKey: 'career',
    categoryLabel: 'Career Hub Posting',
    name: 'Pay Per Post (Career Hub Opportunities)',
    priceInr: 5,
    validity: 'Per Post',
    validityDays: 30,
    features: [
      '₹5 per Career Hub job or opportunity post',
      'Separate from Portfolio project uploads',
      'Verified payment before publishing',
    ],
    benefits: ['Flexible pay-as-you-go posting'],
  },
  {
    id: 'career-post-yearly',
    categoryKey: 'career',
    categoryLabel: 'Career Hub Posting',
    name: 'Yearly Unlimited Posting Plan',
    priceInr: 2000,
    validity: '1 Year',
    validityDays: 365,
    features: [
      'Unlimited Career Hub job & opportunity posts for 1 year',
      'Automatic expiry tracking & renewal reminders',
      'Priority opportunity visibility',
    ],
    benefits: ['Best for active recruiters & agencies'],
    isElite: true,
  },

  // Elite Membership (₹2,000)
  {
    id: 'elite-exclusive',
    categoryKey: 'elite',
    categoryLabel: 'Elite Membership',
    name: 'StoreMate Elite Membership',
    priceInr: 2000,
    validity: '1 Year',
    validityDays: 365,
    features: [
      'All Basic membership features',
      'Elite membership badge & exclusive Elite profile',
      'Access to exclusive Elite Members directory',
      'Unlimited shop portfolio photo & video uploads',
    ],
    benefits: [
      'Exclusive StoreMate Elite community access',
      'Priority visibility & all standard StoreMate features',
    ],
    isElite: true,
  },
];
