import { getCategoryIconKey, MenuIconKey } from './menuCategories';
import {
  SERVICE_CATEGORIES_57,
  SHOP_CATEGORIES_45,
} from './businessCategoriesData';

export interface DirectorySubcategory {
  id: string;
  name: string;
  icon: MenuIconKey;
}

export interface DirectorySubcategoryGroup {
  groupTitle: string;
  items: DirectorySubcategory[];
}

export interface DirectoryMainCategory {
  id: string;
  name: string;
  icon: MenuIconKey;
  subtitle: string;
  isTouristDirectory?: boolean;
  isEmergency?: boolean;
  groups: DirectorySubcategoryGroup[];
}

const sub = (id: string, name: string, icon: MenuIconKey): DirectorySubcategory => ({
  id,
  name,
  icon,
});

export const DIRECTORY_MAIN_CATEGORIES: DirectoryMainCategory[] = [
  {
    id: 'shops',
    name: 'Shops',
    icon: 'shopping-bag',
    subtitle: 'All 45 Shop & Store categories',
    groups: [
      {
        groupTitle: 'All Shop Categories (45)',
        items: SHOP_CATEGORIES_45.map((name, idx) =>
          sub(`sh-${idx + 1}`, name, getCategoryIconKey(name, 'store'))
        ),
      },
    ],
  },
  {
    id: 'services',
    name: 'Services',
    icon: 'wrench',
    subtitle: 'All 57 Business & Professional Service categories',
    groups: [
      {
        groupTitle: 'All Service Categories (57)',
        items: SERVICE_CATEGORIES_57.map((name, idx) =>
          sub(`sv-${idx + 1}`, name, getCategoryIconKey(name, 'wrench'))
        ),
      },
    ],
  },
  {
    id: 'clubs',
    name: 'Clubs',
    icon: 'award',
    subtitle: 'Create & discover local clubs and associations',
    groups: [],
  },
  {
    id: 'education',
    name: 'Education',
    icon: 'graduation-cap',
    subtitle: 'Schools, Colleges, Coaching, Tuition & Training',
    groups: [
      {
        groupTitle: 'Schools & Colleges',
        items: [
          sub('ed-1', 'Schools', 'school'),
          sub('ed-2', 'Colleges', 'graduation-cap'),
          sub('ed-15', 'Universities', 'graduation-cap'),
          sub('ed-3', 'Academics', 'book-open'),
        ],
      },
      {
        groupTitle: 'Coaching & Tuition',
        items: [
          sub('ed-4', 'NEET Coaching Centres', 'stethoscope'),
          sub('ed-5', 'Competitive Exam Coaching Centres', 'award'),
          sub('ed-6', 'Coaching Centres', 'lightbulb'),
          sub('ed-7', 'Tuition Centres', 'users'),
          sub('ed-14', 'Training Centres', 'award'),
          sub('ed-8', 'Home Tuition', 'home'),
          sub('ed-9', 'Online Classes', 'laptop'),
        ],
      },
      {
        groupTitle: 'Training & Consultancy',
        items: [
          sub('ed-10', 'Computer Training Institutes', 'monitor'),
          sub('ed-11', 'Skill Development & Training Institutes', 'wrench'),
          sub('ed-12', 'Study Abroad & Educational Consultants', 'compass'),
          sub('ed-13', 'Other Educational Services', 'building-2'),
        ],
      },
    ],
  },
  {
    id: 'real_estate',
    name: 'Real Estate & Construction',
    icon: 'building',
    subtitle: 'Properties, rentals, builders, architects & lands',
    groups: [
      {
        groupTitle: 'Properties & Construction',
        items: [
          sub('re-1', 'Residential Properties', 'home'),
          sub('re-2', 'Commercial Properties', 'building-2'),
          sub('re-3', 'Agricultural Lands', 'trees'),
          sub('re-4', 'Rental Houses', 'key-round'),
          sub('re-5', 'Apartments', 'building'),
          sub('re-6', 'Land Sales', 'map'),
          sub('re-7', 'Builders', 'hammer'),
          sub('re-8', 'Contractors', 'hammer'),
          sub('re-9', 'Architects', 'compass'),
          sub('re-10', 'Interior Designers', 'home'),
          sub('re-11', 'Civil Engineers', 'building'),
          sub('re-12', 'Construction Materials', 'building'),
          sub('re-13', 'Property Consultants', 'briefcase'),
        ],
      },
    ],
  },
  {
    id: 'events',
    name: 'Events & Functions',
    icon: 'party-popper',
    subtitle: 'Marriage halls, wedding planners, catering & DJs',
    groups: [
      {
        groupTitle: 'Venues & Event Services',
        items: [
          sub('ev-1', 'Marriage Halls', 'calendar-heart'),
          sub('ev-2', 'Function Halls', 'building-2'),
          sub('ev-3', 'Event Organisers', 'calendar-check'),
          sub('ev-4', 'Wedding Planners', 'calendar-heart'),
          sub('ev-5', 'Catering Services', 'chef-hat'),
          sub('ev-6', 'Decoration Services', 'flower-2'),
          sub('ev-7', 'Photography', 'camera'),
          sub('ev-8', 'Videography', 'camera'),
          sub('ev-9', 'DJs', 'party-popper'),
          sub('ev-10', 'Sound Systems', 'party-popper'),
          sub('ev-11', 'Stage Decoration', 'flower-2'),
          sub('ev-12', 'Birthday Events', 'cake'),
          sub('ev-13', 'Corporate Events', 'briefcase'),
          sub('ev-14', 'Cultural Events', 'sparkles'),
        ],
      },
    ],
  },
  {
    id: 'rooms',
    name: 'Rooms / Accommodation',
    icon: 'home',
    subtitle: 'Hotels, rooms, PG/hostels, cottages & guest houses',
    groups: [
      {
        groupTitle: 'Stay & Accommodation',
        items: [
          sub('rm-1', 'Single & Double Rooms', 'home'),
          sub('rm-2', 'PG / Hostel', 'building-2'),
          sub('rm-3', 'Cottages & Resorts', 'palmtree'),
          sub('rm-4', 'Serviced Apartments', 'building-2'),
          sub('rm-5', 'Guest Houses', 'home'),
        ],
      },
    ],
  },
  {
    id: 'other-business',
    name: 'Other Business',
    icon: 'briefcase-business',
    subtitle: 'Custom business & local service listings',
    groups: [
      {
        groupTitle: 'Custom & Other Businesses',
        items: [
          sub('ob-1', 'All Other Businesses', 'briefcase-business'),
          sub('ob-2', 'Consulting & Agencies', 'briefcase'),
          sub('ob-3', 'Agriculture & Allied', 'sprout'),
          sub('ob-4', 'Manufacturing & Wholesale', 'building-2'),
        ],
      },
    ],
  },
];
