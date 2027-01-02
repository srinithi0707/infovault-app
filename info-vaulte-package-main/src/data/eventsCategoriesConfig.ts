export type EventGroupKey =
  | 'event_management'
  | 'catering'
  | 'dj_entertainment'
  | 'decoration'
  | 'photography'
  | 'venues'
  | 'rentals'
  | 'bridal_groom'
  | 'other_function';

export interface EventFieldDef {
  key: string;
  label: string;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'numeric';
}

export interface EventGroupDef {
  key: EventGroupKey;
  label: string;
  subtitle: string;
  bookingKind: 'service' | 'venue' | 'rental';
  subcategories: string[];
}

export const EVENT_SUPPORTED_LOCATIONS = [
  'Udumalpet',
  'Palani',
  'Pollachi',
  'Madathukulam',
] as const;

export const EVENT_GROUPS: EventGroupDef[] = [
  {
    key: 'event_management',
    label: 'Event Management & Planning',
    subtitle: 'Wedding, Corporate, Birthday, Cultural & A-to-Z Organisers',
    bookingKind: 'service',
    subcategories: [
      'Wedding Event Management',
      'Birthday Event Management',
      'Engagement Event Management',
      'Reception Event Management',
      'Corporate Event Management',
      'College & School Events',
      'Cultural Events',
      'Temple Festival Events',
      'Political Events',
      'Surprise Events',
      'Baby Shower Events',
      'Naming Ceremony Events',
      'Anniversary Events',
      'Housewarming Events',
      'Retirement Events',
      'Exhibition & Trade Fair Management',
      'Product Launch Events',
      'Celebrity & Public Events',
      'Destination Wedding Planners',
      'A to Z Function Organisers',
    ],
  },
  {
    key: 'catering',
    label: 'Catering Services',
    subtitle: 'Wedding, Veg, Non-Veg, Buffet, Live Counters & Bulk Food',
    bookingKind: 'service',
    subcategories: [
      'Wedding Catering',
      'Reception Catering',
      'Engagement Catering',
      'Birthday Party Catering',
      'Corporate Catering',
      'Vegetarian Catering',
      'Non-Vegetarian Catering',
      'Traditional South Indian Catering',
      'North Indian Catering',
      'Buffet Catering',
      'Outdoor Catering',
      'Live Food Counter',
      'Snacks & Tiffin Catering',
      'Sweet & Dessert Catering',
      'Ice Cream Catering',
      'Juice & Beverage Catering',
      'Marriage Meals Catering',
      'Bulk Food Suppliers',
      'Packed Food Catering',
      'Breakfast Catering',
    ],
  },
  {
    key: 'dj_entertainment',
    label: 'DJ, Music & Entertainment',
    subtitle: 'DJs, Orchestra, Live Bands, Nadaswaram, Dance & Hosts',
    bookingKind: 'service',
    subcategories: [
      'DJ Services',
      'Wedding DJ',
      'Birthday DJ',
      'Club DJ',
      'Sound Systems',
      'Orchestra',
      'Live Music Bands',
      'Light Music Teams',
      'Traditional Music Groups',
      'Nadaswaram & Thavil',
      'Karaoke Services',
      'Dance Teams',
      'Dance Performers',
      'Folk Dance',
      'Music Concert Organisers',
      'Anchors & Hosts',
      'Emcees',
      'Mimicry Artists',
      'Magic Show Organisers',
      'Comedy & Entertainment Shows',
      'Celebrity Booking Agencies',
      'Stage Performers',
    ],
  },
  {
    key: 'decoration',
    label: 'Decoration & Stage Setup',
    subtitle: 'Stage, Flower, Balloon, LED, Mandap & Theme Decor',
    bookingKind: 'service',
    subcategories: [
      'Wedding Stage Decoration',
      'Reception Stage Decoration',
      'Birthday Decoration',
      'Engagement Decoration',
      'Baby Shower Decoration',
      'Haldi Decoration',
      'Mehendi Decoration',
      'Balloon Decoration',
      'Flower Decoration',
      'LED Stage Decoration',
      'Theme Decoration',
      'Mandap Decoration',
      'Entrance Decoration',
      'Car Decoration',
      'Home Decoration',
      'Housewarming Decoration',
      'Festival Decoration',
      'Corporate Stage Decoration',
      'Seer Varisai Plate Decoration',
      'Pooja Decoration',
    ],
  },
  {
    key: 'photography',
    label: 'Photography & Videography',
    subtitle: 'Wedding, Candid, Drone, Cinematic Films & Photo Booths',
    bookingKind: 'service',
    subcategories: [
      'Wedding Photography',
      'Wedding Videography',
      'Candid Photography',
      'Pre-Wedding Photography',
      'Pre-Wedding Videography',
      'Drone Photography',
      'Drone Videography',
      'Birthday Photography',
      'Event Photography',
      'Corporate Photography',
      'Cinematic Wedding Films',
      'Baby Photography',
      'Maternity Photography',
      'Traditional Video Coverage',
      'Live Streaming',
      'Photo Album Printing',
      'Instant Photo Booth',
      '360° Photo Booth',
    ],
  },
  {
    key: 'venues',
    label: 'Wedding & Function Venues',
    subtitle: 'Marriage Halls, Mandapams, Lawns, Banquet & Party Halls',
    bookingKind: 'venue',
    subcategories: [
      'Marriage Halls',
      'Kalyana Mandapams',
      'Convention Centres',
      'Mini Function Halls',
      'AC Marriage Halls',
      'Non-AC Marriage Halls',
      'Reception Halls',
      'Birthday Party Halls',
      'Party Halls',
      'Outdoor Event Venues',
      'Open Lawn Venues',
      'Farmhouse Event Venues',
      'Resorts for Functions',
      'Corporate Conference Halls',
      'Community Halls',
      'Temple Function Halls',
      'Banquet Halls',
    ],
  },
  {
    key: 'rentals',
    label: 'Rental & Event Equipment',
    subtitle: 'Shamiana, Pandal, LED Wall, Sound, Lighting, Chairs & Cars',
    bookingKind: 'rental',
    subcategories: [
      'Wedding Furniture Rentals',
      'Chairs & Tables Rentals',
      'Shamiana Rentals',
      'Pandal Rentals',
      'Tent Rentals',
      'Stage Equipment Rentals',
      'LED Wall Rentals',
      'Projector Rentals',
      'Sound System Rentals',
      'DJ Equipment Rentals',
      'Lighting Equipment Rentals',
      'Generator Rentals',
      'AC Rentals for Events',
      'Dining Equipment Rentals',
      'Crockery & Cutlery Rentals',
      'Red Carpet Rentals',
      'Photography Equipment Rentals',
      'Wedding Car Rentals',
      'Luxury Car Rentals',
      'Event Props Rentals',
    ],
  },
  {
    key: 'bridal_groom',
    label: 'Bridal & Groom Services',
    subtitle: 'Bridal Makeup, Mehendi, Hair, Saree Draping & Jewellery',
    bookingKind: 'service',
    subcategories: [
      'Bridal Makeup',
      'Groom Makeup',
      'Bridal Hair Styling',
      'Mehendi Artists',
      'Saree Draping',
      'Wedding Dress Rentals',
      'Bridal Jewellery Rentals',
      'Groom Suit Rentals',
      'Bridal Boutique',
      'Wedding Styling',
      'Wedding Choreographers',
      'Wedding Invitation Designers',
      'Wedding Gift Suppliers',
      'Wedding Return Gift Shops',
      'Wedding Planners & Coordinators',
    ],
  },
  {
    key: 'other_function',
    label: 'Other Function Services',
    subtitle: 'Invitations, Cakes, Fireworks, Valet, Security & Purohit',
    bookingKind: 'service',
    subcategories: [
      'Wedding Invitation Printing',
      'Digital Wedding Invitations',
      'Flex & Banner Printing',
      'Welcome Board Designers',
      'Fireworks & Firecracker Services',
      'Flower Bouquet Suppliers',
      'Return Gift Suppliers',
      'Wedding Cake Makers',
      'Speciality Cake Designers',
      'Chocolate & Gift Hampers',
      'Event Security',
      'Event Cleaning',
      'Event Transportation',
      'Valet Parking',
      'Event Manpower',
      'Event Invitation Distribution',
      'Priest & Purohit Services',
      'Traditional Ceremony Arrangements',
    ],
  },
];

export const EVENT_FIELD_SCHEMAS: Record<EventGroupKey, EventFieldDef[]> = {
  catering: [
    { key: 'foodTypes', label: 'Food Types', placeholder: 'South Indian, North Indian, Chinese, Continental', multiline: true },
    { key: 'vegOrNonVeg', label: 'Veg / Non-Veg', placeholder: 'Pure Veg / Non-Veg / Both' },
    { key: 'menuDetails', label: 'Menu Details', placeholder: 'Sample breakfast, lunch, dinner & live counter items', multiline: true },
    { key: 'minGuestCapacity', label: 'Minimum Guest Capacity', placeholder: 'e.g., 50', keyboardType: 'numeric' },
    { key: 'maxGuestCapacity', label: 'Maximum Guest Capacity', placeholder: 'e.g., 2000', keyboardType: 'numeric' },
    { key: 'perPlatePrice', label: 'Per Plate Price (optional)', placeholder: 'e.g., ₹250 onwards' },
    { key: 'serviceLocations', label: 'Service Locations', placeholder: 'Udumalpet, Palani, Pollachi, Madathukulam' },
  ],
  dj_entertainment: [
    { key: 'djEquipment', label: 'DJ / Sound Equipment', placeholder: 'Console, line-array speakers, subwoofers, truss' },
    { key: 'soundSystemDetails', label: 'Sound System Details', placeholder: 'Wattage & indoor/outdoor coverage' },
    { key: 'musicTypes', label: 'Music / Performance Types', placeholder: 'Tamil, Hindi, EDM, Folk, Classical, Live Band' },
    { key: 'eventCoverage', label: 'Event Coverage', placeholder: 'Weddings, Receptions, College Fests, Birthdays' },
    { key: 'availableTimings', label: 'Available Timings', placeholder: 'Morning / Evening / Full Day' },
    { key: 'pricing', label: 'Pricing (optional)', placeholder: 'Package starting price' },
  ],
  decoration: [
    { key: 'decorationTypes', label: 'Decoration Types', placeholder: 'Fresh flower, artificial, LED, balloon, mandap' },
    { key: 'themeOptions', label: 'Theme Options', placeholder: 'Royal, Traditional, Minimal, Floral, Theme Party', multiline: true },
    { key: 'stageDesign', label: 'Stage Design Options', placeholder: 'Custom stage sizes & backdrops' },
    { key: 'flowerDecorationOptions', label: 'Flower Decoration Options', placeholder: 'Jasmine, rose, orchid, marigold arrangements' },
    { key: 'packageDetails', label: 'Package Details', placeholder: 'Included entrance, stage, car & home decor', multiline: true },
    { key: 'pricing', label: 'Pricing (optional)', placeholder: 'Starting package price' },
  ],
  photography: [
    { key: 'photographyType', label: 'Photography Type', placeholder: 'Candid, Traditional, Drone, Cinematic' },
    { key: 'cameraEquipmentInfo', label: 'Camera / Equipment Information', placeholder: 'Sony/Canon Mirrorless, 4K Gimbal, DJI Drone' },
    { key: 'photographyPackages', label: 'Photography Packages', placeholder: 'Engagement + Wedding + Reception packages', multiline: true },
    { key: 'videoCoverage', label: 'Video Coverage', placeholder: '4K highlights, full traditional coverage, live stream' },
    { key: 'albumOptions', label: 'Album Options', placeholder: 'Karizma / Canvera / Matte luxury albums' },
    { key: 'pricing', label: 'Pricing (optional)', placeholder: 'Starting package price' },
  ],
  venues: [
    { key: 'venueCapacity', label: 'Total Venue Capacity', placeholder: 'e.g., 1000 guests', keyboardType: 'numeric' },
    { key: 'seatingCapacity', label: 'Seating Capacity', placeholder: 'e.g., 600 hall + 300 dining', keyboardType: 'numeric' },
    { key: 'acOrNonAc', label: 'AC / Non-AC', placeholder: 'Centralized AC / Non-AC / Both' },
    { key: 'parkingCapacity', label: 'Parking Capacity', placeholder: 'e.g., 80 cars & 200 two-wheelers' },
    { key: 'availableFacilities', label: 'Available Facilities', placeholder: 'Generator backup, bridal rooms, kitchen, lift', multiline: true },
    { key: 'rentalPrice', label: 'Rental Price', placeholder: 'e.g., ₹45,000 per day' },
    { key: 'availableDates', label: 'Availability Info', placeholder: 'Open for muhurtham & weekend bookings' },
  ],
  rentals: [
    { key: 'equipmentName', label: 'Equipment Name / List', placeholder: 'LED Wall, Pandal, Chairs, Generator, Luxury Cars', multiline: true },
    { key: 'equipmentDescription', label: 'Equipment Description', placeholder: 'Specifications & sizes available', multiline: true },
    { key: 'availableQuantity', label: 'Available Quantity', placeholder: 'e.g., 500 chairs, 2 generators' },
    { key: 'rentalPrice', label: 'Rental Price', placeholder: 'Per day / per unit rate' },
    { key: 'availability', label: 'Availability', placeholder: 'Delivery & setup available across all 4 towns' },
  ],
  bridal_groom: [
    { key: 'servicesOffered', label: 'Services Offered', placeholder: 'HD Bridal Makeup, Hair, Saree Draping, Mehendi', multiline: true },
    { key: 'packages', label: 'Packages', placeholder: 'Bridal, Engagement, Reception, Trial makeup', multiline: true },
    { key: 'priceDetails', label: 'Price Details', placeholder: 'Starting rates & travel charges' },
    { key: 'appointmentAvailability', label: 'Appointment Availability', placeholder: 'Studio & venue travel available' },
  ],
  event_management: [
    { key: 'servicesOffered', label: 'Services Offered', placeholder: 'End-to-end planning, vendor coordination, stage & hospitality', multiline: true },
    { key: 'packages', label: 'Event Packages', placeholder: 'Silver, Gold, Platinum & Custom packages', multiline: true },
    { key: 'pricing', label: 'Pricing (optional)', placeholder: 'Budget range / starting fee' },
    { key: 'availability', label: 'Availability', placeholder: 'Advance booking window' },
  ],
  other_function: [
    { key: 'servicesOffered', label: 'Services Offered', placeholder: 'Describe your function service in detail', multiline: true },
    { key: 'packages', label: 'Packages & Options', placeholder: 'Available tiers or custom options', multiline: true },
    { key: 'pricing', label: 'Pricing (optional)', placeholder: 'Starting price' },
    { key: 'availability', label: 'Availability', placeholder: 'Service hours & booking lead time' },
  ],
};

export function resolveEventGroupKey(raw?: string | null): EventGroupKey {
  const val = String(raw || '').trim().toLowerCase();
  const byExact = EVENT_GROUPS.find((g) => g.label.toLowerCase() === val || g.key === val);
  if (byExact) return byExact.key;
  if (val.includes('cater')) return 'catering';
  if (val.includes('dj') || val.includes('music') || val.includes('entertain')) return 'dj_entertainment';
  if (val.includes('decor') || val.includes('stage')) return 'decoration';
  if (val.includes('photo') || val.includes('video')) return 'photography';
  if (val.includes('venue') || val.includes('hall') || val.includes('mandapam')) return 'venues';
  if (val.includes('rental') || val.includes('equipment')) return 'rentals';
  if (val.includes('bridal') || val.includes('groom')) return 'bridal_groom';
  if (val.includes('management') || val.includes('planning')) return 'event_management';
  return 'other_function';
}
