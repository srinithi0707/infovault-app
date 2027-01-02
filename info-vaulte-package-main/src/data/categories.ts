import { CategoryItem } from '../types';
import {
  SERVICE_CATEGORIES_57,
  SHOP_CATEGORIES_45,
  toSubcategoryItems,
  TRAVEL_TRANSPORT_CATEGORIES_40,
} from './businessCategoriesData';

/**
 * First 9 entries are rendered as the 9 Main Categories on the Home Page.
 */
export const CATEGORIES: CategoryItem[] = [
  {
    id: 'shops',
    title: 'Shops',
    icon: 'shopping-bag',
    listingKind: 'shop',
    subcategories: toSubcategoryItems(SHOP_CATEGORIES_45),
  },
  {
    id: 'services',
    title: 'Services',
    icon: 'wrench',
    listingKind: 'service',
    subcategories: toSubcategoryItems(SERVICE_CATEGORIES_57),
  },
  {
    id: 'clubs',
    title: 'Clubs',
    icon: 'users',
    subcategories: [],
  },
  {
    id: 'education',
    title: 'Education',
    icon: 'graduation-cap',
    subcategories: [
      { id: 'schools', name: 'Schools' },
      { id: 'colleges', name: 'Colleges' },
      { id: 'academics', name: 'Academics' },
      { id: 'neet-coaching-centres', name: 'NEET Coaching Centres' },
      { id: 'competitive-exam-coaching-centres', name: 'Competitive Exam Coaching Centres' },
      { id: 'coaching-centres', name: 'Coaching Centres' },
      { id: 'tuition-centres', name: 'Tuition Centres' },
      { id: 'training-centres', name: 'Training Centres' },
      { id: 'home-tuition', name: 'Home Tuition' },
      { id: 'online-classes', name: 'Online Classes' },
      { id: 'computer-training-institutes', name: 'Computer Training Institutes' },
      { id: 'skill-development-training-institutes', name: 'Skill Development & Training Institutes' },
      { id: 'study-abroad-educational-consultants', name: 'Study Abroad & Educational Consultants' },
      { id: 'other-educational-services', name: 'Other Educational Services' },
    ],
  },
  {
    id: 'real_estate',
    title: 'Real Estate & Construction',
    icon: 'home',
    subcategories: [
      { id: 'residential', name: 'Residential Properties' },
      { id: 'commercial', name: 'Commercial Properties' },
      { id: 'rentals', name: 'Rental Houses' },
      { id: 'builders', name: 'Builders' },
    ],
  },
  {
    id: 'events',
    title: 'Events & Functions',
    icon: 'calendar',
    subcategories: [
      { id: 'marriage-halls', name: 'Marriage Halls' },
      { id: 'function-halls', name: 'Function Halls' },
      { id: 'catering-services', name: 'Catering Services' },
      { id: 'decoration-services', name: 'Decoration Services' },
      { id: 'event-management', name: 'Event Management' },
      { id: 'djs', name: 'DJs' },
    ],
  },
  {
    id: 'tourist',
    title: 'Tourist Places',
    icon: 'palmtree',
    listingKind: 'tourist',
    subcategories: [
      { id: 'udumalpet', name: 'Udumalpet' },
      { id: 'palani', name: 'Palani' },
      { id: 'pollachi', name: 'Pollachi' },
      { id: 'madathukulam', name: 'Madathukulam' },
    ],
  },
  {
    id: 'rooms',
    title: 'Rooms / Accommodation',
    icon: 'home',
    listingKind: 'service',
    subcategories: [
      { id: 'single-double-rooms', name: 'Single & Double Rooms' },
      { id: 'pg-hostel', name: 'PG / Hostel' },
      { id: 'cottages-resorts', name: 'Cottages & Resorts' },
      { id: 'serviced-apartments', name: 'Serviced Apartments' },
      { id: 'guest-houses', name: 'Guest Houses' },
    ],
  },
  {
    id: 'other-business',
    title: 'Other Business',
    icon: 'briefcase',
    listingKind: 'shop',
    subcategories: [
      { id: 'all-other-business', name: 'All Other Businesses' },
      { id: 'consulting', name: 'Consulting & Agencies' },
      { id: 'agriculture', name: 'Agriculture & Allied' },
      { id: 'manufacturing', name: 'Manufacturing & Wholesale' },
    ],
  },
  {
    id: 'transport',
    title: 'Travel, Tourism & Transport',
    icon: 'car',
    listingKind: 'transport',
    subcategories: toSubcategoryItems(TRAVEL_TRANSPORT_CATEGORIES_40),
  },
];
