export type TabRoute = 'home' | 'menu' | 'emergency' | 'career' | 'settings';

export type ScreenRoute =
  | { name: 'tabs'; tab: TabRoute }
  | { name: 'category'; categoryId: string; subcategoryName?: string }
  | { name: 'subcategoryDirectory'; mainCategoryId: string }
  | { name: 'touristPlaces'; district: string }
  | { name: 'touristTravels' }
  | { name: 'clubsMain' }
  | { name: 'clubCreateEdit'; clubId?: string }
  | { name: 'clubCategory'; clubTypeId: string; clubTypeName: string; clubTypeIcon?: string }
  | { name: 'clubDetail'; clubId: string }
  | { name: 'educationMain' }
  | { name: 'educationCreateEdit'; institutionId?: string; initialTypeKey?: string }
  | { name: 'educationDetail'; institutionId: string }
  | { name: 'accommodationMain' }
  | { name: 'accommodationCreateEdit'; propertyId?: string; initialSubcategory?: string }
  | { name: 'accommodationDetail'; propertyId: string }
  | { name: 'eventsMain' }
  | { name: 'eventCreateEdit'; providerId?: string; initialGroupKey?: string }
  | { name: 'eventDetail'; providerId: string }
  | { name: 'realEstateMain' }
  | { name: 'realEstateCreateEdit'; businessId?: string; initialSection?: 'real_estate' | 'construction' }
  | { name: 'realEstateDetail'; businessId: string }
  | { name: 'ePage'; slug: string }
  | { name: 'settings' }
  | {
      name: 'businessProfile';
      mode: 'view' | 'create' | 'edit';
      profileId?: string;
    }
  | {
      name: 'portfolioProfile';
      mode: 'view' | 'create' | 'edit';
      profileId?: string;
    }
  | { name: 'accountHistory' }
  | { name: 'upcomingFeatures' }
  | { name: 'paymentHistory' }
  | { name: 'manageAccounts' }
  | { name: 'emergencyForm'; profileId?: string }
  | {
      name: 'createProfileWizard';
      initialProfileType?: 'business' | 'professional' | 'student' | 'emergency';
    }
  | { name: 'adminFormBuilder' }
  | { name: 'languageSettings' }
  | { name: 'support' }
  | { name: 'createCategory' }
  | { name: 'emergencyDetail'; providerId: string }
  | { name: 'adminEmergency' }
  | { name: 'listingDetail'; listingId: string }
  | { name: 'careerProfileDetail'; profileId: string }
  | { name: 'govOfficeCategory'; categoryName: string }
  | { name: 'government' }
  | { name: 'govAppCategory'; categoryId: string }
  | {
      name: 'govServiceDetail';
      detailKind: 'office' | 'application' | 'announcement';
      itemId: string;
    }
  | { name: 'busTimings'; title?: string }
  | { name: 'trainTimings'; title?: string }
  | { name: 'vipMembers' }
  | { name: 'notifications' }
  | { name: 'shopCreateEdit'; shopId?: string }
  | { name: 'shopBusinessView'; shopId: string }
  | { name: 'myProfiles' }
  | { name: 'serviceCreateEdit'; profileId?: string }
  | { name: 'serviceDetailView'; profileId: string }
  | { name: 'transportCreateEdit'; profileId?: string }
  | { name: 'transportDetailView'; profileId: string }
  | { name: 'govManagementCreate'; initialMode?: 'department' | 'application' }
  | { name: 'trainScheduleCreate' }
  | { name: 'projectDetail'; projectId: string }
  | { name: 'eBadgeDetails' };

export type ListingKind = 'shop' | 'service' | 'transport' | 'tourist' | 'emergency';

export type CategoryIconName =
  | 'shopping-bag'
  | 'wrench'
  | 'car'
  | 'train-front'
  | 'palmtree'
  | 'landmark'
  | 'siren'
  | 'hospital'
  | 'briefcase'
  | 'home'
  | 'calendar'
  | 'graduation-cap'
  | 'file-text'
  | 'users';

export interface SubcategoryItem {
  id: string;
  name: string;
}

export interface CategoryItem {
  id: string;
  title: string;
  icon: CategoryIconName;
  listingKind?: ListingKind;
  subcategories: SubcategoryItem[];
}

export interface BannerItem {
  id: string;
  title: string;
  highlight: string;
  subtitle: string;
  ctaLabel: string;
  imageUrl: string;
  targetCategoryId?: string;
  targetTab?: TabRoute;
}

export interface ListingItem {
  id: string;
  kind: ListingKind;
  categoryId: string;
  subcategory: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  categoryLabel: string;
  imageUrl: string;
  district: string;
  area: string;
  address: string;
  phone: string;
  whatsapp?: string;
  instagram?: string;
  facebook?: string;
  youtube?: string;
  linkedin?: string;
  x?: string;
  telegram?: string;
  website?: string;
  openHours: string;
  rating: string;
  averageRating?: number;
  reviewCount?: number;
  highlights: string[];
  isElite?: boolean;
  isPremium?: boolean;
}

export interface JobItem {
  id: string;
  title: string;
  company: string;
  district: string;
  salary: string;
  type: 'Full-time' | 'Part-time' | 'Contract';
  experience: string;
  postedAgo: string;
  phone: string;
}

export interface GovUpdateItem {
  id: string;
  group: 'Bus Timings' | 'Train Timings' | 'Government Offices' | 'Online Applications' | 'Government Schemes' | 'Public Services';
  title: string;
  subtitle: string;
  district: string;
  timingOrStatus: string;
  details: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  category: 'Alert' | 'Shop' | 'Government' | 'Service';
}
