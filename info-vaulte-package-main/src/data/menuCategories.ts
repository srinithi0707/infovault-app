export type MenuIconKey =
  | 'shopping-bag'
  | 'shopping-cart'
  | 'store'
  | 'shirt'
  | 'smartphone'
  | 'pill'
  | 'utensils'
  | 'cake'
  | 'gem'
  | 'hammer'
  | 'sprout'
  | 'briefcase-business'
  | 'zap'
  | 'droplets'
  | 'axe'
  | 'paintbrush'
  | 'wrench'
  | 'wind'
  | 'sparkles'
  | 'scissors'
  | 'camera'
  | 'party-popper'
  | 'laptop'
  | 'user-cog'
  | 'bus'
  | 'bus-front'
  | 'train-front'
  | 'compass'
  | 'car-taxi-front'
  | 'bike'
  | 'car'
  | 'truck'
  | 'siren'
  | 'ambulance'
  | 'hospital'
  | 'stethoscope'
  | 'microscope'
  | 'shield-alert'
  | 'flame'
  | 'heart-pulse'
  | 'palmtree'
  | 'landmark'
  | 'church'
  | 'moon-star'
  | 'waves'
  | 'trees'
  | 'castle'
  | 'bed-double'
  | 'building-2'
  | 'file-check-2'
  | 'badge-indian-rupee'
  | 'clock'
  | 'lightbulb'
  | 'building'
  | 'briefcase'
  | 'search-check'
  | 'award'
  | 'graduation-cap'
  | 'school'
  | 'book-open'
  | 'monitor'
  | 'home'
  | 'key-round'
  | 'map'
  | 'calendar-heart'
  | 'calendar-check'
  | 'chef-hat'
  | 'flower-2'
  | 'trophy'
  | 'heart-handshake'
  | 'users'
  | 'handshake'
  | 'paw-print'
  | 'shopping-basket'
  | 'armchair'
  | 'snowflake'
  | 'music'
  | 'plane'
  | 'package'
  | 'luggage'
  | 'headphones'
  | 'cross';

export function getCategoryIconKey(
  name: string,
  fallback: MenuIconKey = 'store'
): MenuIconKey {
  const n = name.toLowerCase();
  if (n.includes('pet')) return 'paw-print';
  if (n.includes('supermarket') || n.includes('hypermarket') || n.includes('mart')) return 'shopping-cart';
  if (n.includes('grocery') || n.includes('kirana') || n.includes('provision') || n.includes('vegetable') || n.includes('fruit')) return 'shopping-basket';
  if (n.includes('bakery') || n.includes('cake') || n.includes('sweet')) return 'cake';
  if (n.includes('pharmacy') || n.includes('medical') || n.includes('chemist')) return 'pill';
  if (n.includes('hospital') || n.includes('clinic') || n.includes('dental')) return 'hospital';
  if (n.includes('ambulance')) return 'ambulance';
  if (n.includes('mobile') || n.includes('phone') || n.includes('telecom')) return 'smartphone';
  if (n.includes('computer') || n.includes('laptop') || n.includes('it ') || n.includes('software')) return 'laptop';
  if (n.includes('electronic') || n.includes('tv') || n.includes('appliance')) return 'monitor';
  if (n.includes('cloth') || n.includes('textile') || n.includes('garment') || n.includes('tailor') || n.includes('fashion') || n.includes('saree')) return 'shirt';
  if (n.includes('furniture') || n.includes('sofa') || n.includes('mattress')) return 'armchair';
  if (n.includes('jewel') || n.includes('gold') || n.includes('diamond')) return 'gem';
  if (n.includes('hardware') || n.includes('carpenter') || n.includes('wood') || n.includes('timber')) return 'hammer';
  if (n.includes('electric')) return 'zap';
  if (n.includes('plumb') || n.includes('water') || n.includes('borewell')) return 'droplets';
  if (n.includes('paint')) return 'paintbrush';
  if (n.includes('ac ') || n.includes('air condition') || n.includes('cooling') || n.includes('fridge')) return 'snowflake';
  if (n.includes('clean') || n.includes('laundry') || n.includes('dry clean')) return 'sparkles';
  if (n.includes('salon') || n.includes('beauty') || n.includes('parlour') || n.includes('barber')) return 'scissors';
  if (n.includes('photo') || n.includes('video') || n.includes('studio')) return 'camera';
  if (n.includes('dj') || n.includes('sound') || n.includes('audio')) return 'headphones';
  if (n.includes('music') || n.includes('dance')) return 'music';
  if (n.includes('cater') || n.includes('restaurant') || n.includes('food') || n.includes('hotel')) return 'utensils';
  if (n.includes('event') || n.includes('decor') || n.includes('wedding') || n.includes('marriage') || n.includes('party')) return 'party-popper';
  if (n.includes('bus')) return 'bus';
  if (n.includes('taxi') || n.includes('cab') || n.includes('car')) return 'car';
  if (n.includes('bike') || n.includes('two-wheeler') || n.includes('cycle')) return 'bike';
  if (n.includes('lorry') || n.includes('truck') || n.includes('goods') || n.includes('packers') || n.includes('movers')) return 'truck';
  if (n.includes('flight') || n.includes('air') || n.includes('travel agency')) return 'plane';
  if (n.includes('courier') || n.includes('parcel') || n.includes('logistics') || n.includes('cargo')) return 'package';
  if (n.includes('holiday') || n.includes('tour package')) return 'luggage';
  if (n.includes('school')) return 'school';
  if (n.includes('college') || n.includes('universit')) return 'graduation-cap';
  if (n.includes('coach') || n.includes('tuition') || n.includes('book') || n.includes('stationery')) return 'book-open';
  if (n.includes('sport') || n.includes('gym') || n.includes('fitness')) return 'trophy';
  if (n.includes('real estate') || n.includes('property') || n.includes('apartment') || n.includes('builder')) return 'building';
  if (n.includes('room') || n.includes('hostel') || n.includes('lodge') || n.includes('pg')) return 'bed-double';
  if (n.includes('mechanic') || n.includes('repair') || n.includes('service')) return 'wrench';
  if (n.includes('flower') || n.includes('nursery') || n.includes('agri') || n.includes('organic')) return 'sprout';
  if (n.includes('club')) return 'users';
  return fallback;
}

export interface MenuCategoryItem {
  id: string;
  name: string;
  groupId: string;
  icon: MenuIconKey;
  /** Maps to parent categoryId in src/data/categories.ts for listing lookup */
  parentCategoryId: string;
  /** Optional keywords for matching listings & search */
  keywords: string[];
}

export interface MenuCategoryGroup {
  id: string;
  title: string;
  items: MenuCategoryItem[];
}

export const MENU_CATEGORY_GROUPS: MenuCategoryGroup[] = [
  {
    id: 'shopping-business',
    title: 'SHOPS',
    items: [
      { id: 'menu-1', name: 'Supermarket', groupId: 'shopping-business', icon: 'store', parentCategoryId: 'shops', keywords: ['supermarket', 'mart'] },
      { id: 'menu-2', name: 'Grocery Store', groupId: 'shopping-business', icon: 'shopping-cart', parentCategoryId: 'shops', keywords: ['grocery', 'daily'] },
      { id: 'menu-3', name: 'Organic Store', groupId: 'shopping-business', icon: 'sprout', parentCategoryId: 'shops', keywords: ['organic', 'natural'] },
      { id: 'menu-4', name: 'Rice & Oil Shop', groupId: 'shopping-business', icon: 'droplets', parentCategoryId: 'shops', keywords: ['rice', 'oil'] },
      { id: 'menu-5', name: 'Bakery', groupId: 'shopping-business', icon: 'cake', parentCategoryId: 'shops', keywords: ['bakery', 'cake'] },
      { id: 'menu-6', name: "Men's & Women's Clothing", groupId: 'shopping-business', icon: 'shirt', parentCategoryId: 'shops', keywords: ['clothing', 'saree', 'fashion'] },
      { id: 'menu-7', name: 'Jewellery Shop', groupId: 'shopping-business', icon: 'gem', parentCategoryId: 'shops', keywords: ['jewellery', 'gold'] },
      { id: 'menu-8', name: 'Mobile & Mobile Accessories Shop', groupId: 'shopping-business', icon: 'smartphone', parentCategoryId: 'shops', keywords: ['mobile', 'accessories'] },
      { id: 'menu-9', name: 'Electrical & Electronics Shop', groupId: 'shopping-business', icon: 'zap', parentCategoryId: 'shops', keywords: ['electrical', 'electronics'] },
      { id: 'menu-10', name: 'Home Appliances Shop', groupId: 'shopping-business', icon: 'wind', parentCategoryId: 'shops', keywords: ['home appliances', 'fridge', 'tv'] },
      { id: 'menu-11', name: 'Aadhaar Service / Aadhaar Centre', groupId: 'shopping-business', icon: 'file-check-2', parentCategoryId: 'shops', keywords: ['aadhaar', 'centre'] },
      { id: 'menu-12', name: 'Other Shops', groupId: 'shopping-business', icon: 'briefcase-business', parentCategoryId: 'shops', keywords: ['other', 'shop'] },
    ],
  },
  {
    id: 'home-personal-services',
    title: 'HOME & PERSONAL SERVICES',
    items: [
      { id: 'menu-13', name: 'Electricians', groupId: 'home-personal-services', icon: 'zap', parentCategoryId: 'services', keywords: ['electrician', 'wiring', 'electrical'] },
      { id: 'menu-14', name: 'Plumbers', groupId: 'home-personal-services', icon: 'droplets', parentCategoryId: 'services', keywords: ['plumber', 'plumbing', 'leak', 'pipe'] },
      { id: 'menu-15', name: 'Carpenters', groupId: 'home-personal-services', icon: 'axe', parentCategoryId: 'services', keywords: ['carpenter', 'woodcraft', 'furniture'] },
      { id: 'menu-16', name: 'Painters', groupId: 'home-personal-services', icon: 'paintbrush', parentCategoryId: 'services', keywords: ['painter', 'painting', 'wall'] },
      { id: 'menu-17', name: 'Mechanics', groupId: 'home-personal-services', icon: 'wrench', parentCategoryId: 'services', keywords: ['mechanic', 'garage', 'auto', 'bike'] },
      { id: 'menu-18', name: 'AC & Refrigerator Services', groupId: 'home-personal-services', icon: 'wind', parentCategoryId: 'services', keywords: ['ac', 'refrigerator', 'fridge', 'cooling'] },
      { id: 'menu-19', name: 'Cleaning Services', groupId: 'home-personal-services', icon: 'sparkles', parentCategoryId: 'services', keywords: ['cleaning', 'housekeeping'] },
      { id: 'menu-20', name: 'Beauty & Salon', groupId: 'home-personal-services', icon: 'scissors', parentCategoryId: 'services', keywords: ['beauty', 'salon', 'parlour'] },
      { id: 'menu-21', name: 'Photography', groupId: 'home-personal-services', icon: 'camera', parentCategoryId: 'services', keywords: ['photography', 'photo', 'wedding'] },
      { id: 'menu-22', name: 'Event Services', groupId: 'home-personal-services', icon: 'party-popper', parentCategoryId: 'services', keywords: ['event', 'party'] },
      { id: 'menu-23', name: 'Computer & IT Services', groupId: 'home-personal-services', icon: 'laptop', parentCategoryId: 'services', keywords: ['computer', 'laptop', 'it'] },
      { id: 'menu-24', name: 'Other Professional Services', groupId: 'home-personal-services', icon: 'user-cog', parentCategoryId: 'services', keywords: ['service', 'professional'] },
    ],
  },
  {
    id: 'transport-travels',
    title: 'TRANSPORT SERVICES (UNDER SERVICES)',
    items: [
      { id: 'menu-25', name: 'Taxi Service', groupId: 'transport-travels', icon: 'car-taxi-front', parentCategoryId: 'services', keywords: ['taxi', 'cab'] },
      { id: 'menu-26', name: 'Cab Service', groupId: 'transport-travels', icon: 'car-taxi-front', parentCategoryId: 'services', keywords: ['cab', 'taxi'] },
      { id: 'menu-27', name: 'Car Rental / Car Service', groupId: 'transport-travels', icon: 'car', parentCategoryId: 'services', keywords: ['car', 'rental', 'service'] },
      { id: 'menu-28', name: 'Tourist Bus Services', groupId: 'transport-travels', icon: 'bus-front', parentCategoryId: 'services', keywords: ['tourist', 'bus'] },
      { id: 'menu-29', name: 'Goods Transport', groupId: 'transport-travels', icon: 'truck', parentCategoryId: 'services', keywords: ['goods', 'transport'] },
      { id: 'menu-30', name: 'Lorry / Truck Services', groupId: 'transport-travels', icon: 'truck', parentCategoryId: 'services', keywords: ['lorry', 'truck'] },
      { id: 'menu-31', name: 'Active Drivers', groupId: 'transport-travels', icon: 'user-cog', parentCategoryId: 'services', keywords: ['driver', 'acting driver'] },
      { id: 'menu-32', name: 'Courier Services', groupId: 'transport-travels', icon: 'briefcase', parentCategoryId: 'services', keywords: ['courier', 'parcel'] },
      { id: 'menu-33', name: 'Packers & Movers', groupId: 'transport-travels', icon: 'truck', parentCategoryId: 'services', keywords: ['packers', 'movers'] },
    ],
  },
  {
    id: 'emergency-healthcare',
    title: 'EMERGENCY & HEALTHCARE',
    items: [
      { id: 'menu-34', name: 'Emergency Services', groupId: 'emergency-healthcare', icon: 'siren', parentCategoryId: 'emergency', keywords: ['emergency', '108', 'rescue'] },
      { id: 'menu-35', name: 'Ambulance', groupId: 'emergency-healthcare', icon: 'ambulance', parentCategoryId: 'emergency', keywords: ['ambulance', 'icu', '108'] },
      { id: 'menu-36', name: 'Hospitals', groupId: 'emergency-healthcare', icon: 'hospital', parentCategoryId: 'hospitals', keywords: ['hospital', 'trauma', 'clinic'] },
      { id: 'menu-37', name: 'Clinics', groupId: 'emergency-healthcare', icon: 'stethoscope', parentCategoryId: 'hospitals', keywords: ['clinic', 'doctor', 'hospital'] },
      { id: 'menu-38', name: 'Medical Laboratories', groupId: 'emergency-healthcare', icon: 'microscope', parentCategoryId: 'hospitals', keywords: ['lab', 'diagnostic', 'scan'] },
      { id: 'menu-39', name: 'Pharmacies', groupId: 'emergency-healthcare', icon: 'pill', parentCategoryId: 'hospitals', keywords: ['pharmacy', 'medical', 'medicine'] },
      { id: 'menu-40', name: 'Police Stations', groupId: 'emergency-healthcare', icon: 'shield-alert', parentCategoryId: 'emergency', keywords: ['police', '100', 'station'] },
      { id: 'menu-41', name: 'Fire & Rescue', groupId: 'emergency-healthcare', icon: 'flame', parentCategoryId: 'emergency', keywords: ['fire', 'rescue', '101'] },
      { id: 'menu-42', name: 'Blood Donors', groupId: 'emergency-healthcare', icon: 'heart-pulse', parentCategoryId: 'emergency', keywords: ['blood', 'donor', 'bank'] },
    ],
  },
  {
    id: 'tourism-worship',
    title: 'TOURISM & WORSHIP',
    items: [
      { id: 'menu-43', name: 'Tourist Places', groupId: 'tourism-worship', icon: 'palmtree', parentCategoryId: 'tourist', keywords: ['tourist', 'attractions', 'places'] },
      { id: 'menu-44', name: 'Temples', groupId: 'tourism-worship', icon: 'landmark', parentCategoryId: 'temples', keywords: ['temple', 'kovil', 'worship'] },
      { id: 'menu-45', name: 'Churches', groupId: 'tourism-worship', icon: 'church', parentCategoryId: 'temples', keywords: ['church', 'worship'] },
      { id: 'menu-46', name: 'Mosques', groupId: 'tourism-worship', icon: 'moon-star', parentCategoryId: 'temples', keywords: ['mosque', 'masjid', 'worship'] },
      { id: 'menu-47', name: 'Waterfalls', groupId: 'tourism-worship', icon: 'waves', parentCategoryId: 'tourist', keywords: ['waterfall', 'falls', 'dam'] },
      { id: 'menu-48', name: 'Parks & Gardens', groupId: 'tourism-worship', icon: 'trees', parentCategoryId: 'tourist', keywords: ['park', 'garden', 'botanical'] },
      { id: 'menu-49', name: 'Historical Places', groupId: 'tourism-worship', icon: 'castle', parentCategoryId: 'tourist', keywords: ['historical', 'heritage', 'fort'] },
      { id: 'menu-50', name: 'Hotels & Accommodation', groupId: 'tourism-worship', icon: 'bed-double', parentCategoryId: 'tourist', keywords: ['hotel', 'resort', 'stay'] },
    ],
  },
  {
    id: 'government-public',
    title: 'GOVERNMENT & PUBLIC SERVICES',
    items: [
      { id: 'menu-51', name: 'Government Offices', groupId: 'government-public', icon: 'building-2', parentCategoryId: 'govt-services', keywords: ['government', 'office', 'collectorate', 'taluk'] },
      { id: 'menu-52', name: 'Government Online Applications', groupId: 'government-public', icon: 'file-check-2', parentCategoryId: 'govt-services', keywords: ['online', 'esevai', 'application'] },
      { id: 'menu-53', name: 'Government Schemes', groupId: 'government-public', icon: 'badge-indian-rupee', parentCategoryId: 'govt-services', keywords: ['scheme', 'welfare', 'magalir'] },
      { id: 'menu-54', name: 'Government Bus & Train Timings', groupId: 'government-public', icon: 'clock', parentCategoryId: 'govt-transport', keywords: ['bus', 'train', 'timing', 'setc', 'tnstc'] },
      { id: 'menu-55', name: 'Public Utility Services', groupId: 'government-public', icon: 'lightbulb', parentCategoryId: 'govt-services', keywords: ['utility', 'tangedco', 'eb', 'water'] },
      { id: 'menu-56', name: 'Municipality & Panchayat Services', groupId: 'government-public', icon: 'building', parentCategoryId: 'govt-services', keywords: ['municipality', 'panchayat', 'corporation'] },
    ],
  },
  {
    id: 'career-education',
    title: 'CAREER & EDUCATION',
    items: [
      { id: 'menu-57', name: 'Career Hub', groupId: 'career-education', icon: 'briefcase', parentCategoryId: 'jobs', keywords: ['career', 'job', 'hiring'] },
      { id: 'menu-58', name: 'Job Opportunities', groupId: 'career-education', icon: 'search-check', parentCategoryId: 'jobs', keywords: ['job', 'opening', 'vacancy'] },
      { id: 'menu-59', name: 'Skilled Professionals', groupId: 'career-education', icon: 'award', parentCategoryId: 'jobs', keywords: ['skilled', 'technician', 'developer'] },
      { id: 'menu-60', name: 'Colleges', groupId: 'career-education', icon: 'graduation-cap', parentCategoryId: 'education', keywords: ['college', 'university', 'degree'] },
      { id: 'menu-61', name: 'Schools', groupId: 'career-education', icon: 'school', parentCategoryId: 'education', keywords: ['school', 'cbse', 'matric'] },
    ],
  },
  {
    id: 'property-events',
    title: 'PROPERTY & EVENTS',
    items: [
      { id: 'menu-64', name: 'Home & Real Estate', groupId: 'property-events', icon: 'home', parentCategoryId: 'realestate', keywords: ['real estate', 'home', 'property'] },
      { id: 'menu-65', name: 'Rental Houses', groupId: 'property-events', icon: 'key-round', parentCategoryId: 'realestate', keywords: ['rent', 'rental', 'house', 'flat'] },
      { id: 'menu-66', name: 'Land & Properties', groupId: 'property-events', icon: 'map', parentCategoryId: 'realestate', keywords: ['land', 'plot', 'dtcp'] },
      { id: 'menu-67', name: 'Marriage Halls', groupId: 'property-events', icon: 'calendar-heart', parentCategoryId: 'mandapam', keywords: ['marriage', 'mandapam', 'kalyana'] },
      { id: 'menu-68', name: 'Event Management', groupId: 'property-events', icon: 'calendar-check', parentCategoryId: 'mandapam', keywords: ['event', 'management', 'wedding'] },
      { id: 'menu-69', name: 'Catering Services', groupId: 'property-events', icon: 'chef-hat', parentCategoryId: 'mandapam', keywords: ['catering', 'food', 'banquet'] },
      { id: 'menu-70', name: 'Decoration Services', groupId: 'property-events', icon: 'flower-2', parentCategoryId: 'mandapam', keywords: ['decoration', 'stage', 'flowers'] },
    ],
  },
];
