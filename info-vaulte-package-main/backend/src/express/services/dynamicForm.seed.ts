import { prisma } from '../config/prisma';

export interface SeedFieldDef {
  fieldKey: string;
  label: string;
  fieldType:
    | 'text'
    | 'number'
    | 'dropdown'
    | 'multiselect'
    | 'checkbox'
    | 'date'
    | 'image'
    | 'video'
    | 'project'
    | 'location'
    | 'social'
    | 'price'
    | 'textarea';
  placeholder?: string;
  options?: string[];
  isRequired?: boolean;
}

interface SeedCategoryDef {
  key: string;
  profileType: 'business' | 'professional' | 'student';
  name: string;
  description: string;
  icon: string;
  sortOrder: number;
  subcategories: { key: string; name: string; description?: string }[];
}

const SEED_CATEGORIES: SeedCategoryDef[] = [
  // BUSINESS CATEGORIES
  {
    key: 'shops',
    profileType: 'business',
    name: 'Shops',
    description: 'Grocery, fashion, electronics, home appliances, Aadhaar centre & local shops',
    icon: 'store',
    sortOrder: 1,
    subcategories: [
      { key: 'supermarket', name: 'Supermarket' },
      { key: 'grocery-store', name: 'Grocery Store' },
      { key: 'organic-store', name: 'Organic Store' },
      { key: 'rice-oil-shop', name: 'Rice & Oil Shop' },
      { key: 'bakery', name: 'Bakery' },
      { key: 'sweets-ice-cream-shop', name: 'Sweets & Ice Cream Shop' },
      { key: 'tea-coffee-shop', name: 'Tea & Coffee Shop' },
      { key: 'fruits-vegetables-shop', name: 'Fruits & Vegetables Shop' },
      { key: 'meat-shop', name: 'Meat Shop' },
      { key: 'egg-milk-dairy-shop', name: 'Egg & Milk & Dairy Shop' },
      { key: 'mens-clothing', name: "Men's Clothing" },
      { key: 'womens-clothing', name: "Women's Clothing" },
      { key: 'kids-clothing', name: 'Kids Clothing' },
      { key: 'saree-shop', name: 'Saree Shop' },
      { key: 'footwear-shop', name: 'Footwear Shop' },
      { key: 'bags-luggage-shop', name: 'Bags & Luggage Shop' },
      { key: 'jewellery-shop', name: 'Jewellery Shop' },
      { key: 'fancy-store', name: 'Fancy Store' },
      { key: 'beauty-products-beauty-parlour', name: 'Beauty Products & Beauty Parlour' },
      { key: 'watches-accessories-shop', name: 'Watches & Accessories Shop' },
      { key: 'electrical-electronics-shop', name: 'Electrical & Electronics Shop' },
      { key: 'mobile-mobile-accessories-shop', name: 'Mobile & Mobile Accessories Shop' },
      { key: 'computer-hardware-shop', name: 'Computer Hardware Shop' },
      { key: 'computer-service', name: 'Computer Service' },
      { key: 'cctv-shop-service', name: 'CCTV Shop & Service' },
      { key: 'home-appliances-shop', name: 'Home Appliances Shop' },
      { key: 'medical-store-pharmacy', name: 'Medical Store / Pharmacy' },
      { key: 'optical-shop', name: 'Optical Shop' },
      { key: 'book-stationery-shop', name: 'Book & Stationery Shop' },
      { key: 'gift-toy-shop', name: 'Gift & Toy Shop' },
      { key: 'sports-goods-shop', name: 'Sports Goods Shop' },
      { key: 'hardware-paint-shop', name: 'Hardware & Paint Shop' },
      { key: 'furniture-shop', name: 'Furniture Shop' },
      { key: 'mattress-home-furnishing', name: 'Mattress & Home Furnishing' },
      { key: 'kitchenware-utensils-shop', name: 'Kitchenware & Utensils Shop' },
      { key: 'plastic-household-shop', name: 'Plastic & Household Shop' },
      { key: 'flower-pooja-items-shop', name: 'Flower & Pooja Items Shop' },
      { key: 'pet-shop-pet-food', name: 'Pet Shop & Pet Food' },
      { key: 'nursery-plants-shop', name: 'Nursery & Plants Shop' },
      { key: 'fertilizer-agro-shop', name: 'Fertilizer & Agro Shop' },
      { key: 'automobile-spare-parts-shop', name: 'Automobile Spare Parts Shop' },
      { key: 'tyre-battery-shop', name: 'Tyre & Battery Shop' },
      { key: 'tailoring-materials-shop', name: 'Tailoring Materials Shop' },
      { key: 'aadhaar-service-centre', name: 'Aadhaar Service / Aadhaar Centre' },
      { key: 'other-shops', name: 'Other Shops' },
    ],
  },
  {
    key: 'services',
    profileType: 'business',
    name: 'Services',
    description: 'Home, automobile, digital, professional & personal services',
    icon: 'wrench',
    sortOrder: 2,
    subcategories: [
      { key: 'electrician', name: 'Electrician' },
      { key: 'plumber', name: 'Plumber' },
      { key: 'carpenter', name: 'Carpenter' },
      { key: 'painter', name: 'Painter' },
      { key: 'mason-civil-repair', name: 'Mason & Civil Repair' },
      { key: 'welding-fabrication', name: 'Welding & Fabrication' },
      { key: 'ac-installation-repair', name: 'AC Installation & Repair' },
      { key: 'fridge-washing-machine-repair', name: 'Fridge & Washing Machine Repair' },
      { key: 'tv-home-appliance-repair', name: 'TV & Home Appliance Repair' },
      { key: 'ro-water-purifier-service', name: 'RO Water Purifier Service' },
      { key: 'inverter-ups-battery-service', name: 'Inverter, UPS & Battery Service' },
      { key: 'solar-panel-installation-service', name: 'Solar Panel Installation & Service' },
      { key: 'cctv-security-installation', name: 'CCTV & Security Installation' },
      { key: 'house-deep-cleaning', name: 'House & Deep Cleaning' },
      { key: 'pest-control-services', name: 'Pest Control Services' },
      { key: 'water-tank-cleaning', name: 'Water Tank Cleaning' },
      { key: 'septic-tank-cleaning', name: 'Septic Tank Cleaning' },
      { key: 'interior-design-modular-kitchen', name: 'Interior Design & Modular Kitchen' },
      { key: 'borewell-pump-motor-repair', name: 'Borewell & Pump Motor Repair' },
      { key: 'car-mechanic-service-centre', name: 'Car Mechanic & Service Centre' },
      { key: 'bike-mechanic-service-centre', name: 'Bike Mechanic & Service Centre' },
      { key: 'auto-electrician', name: 'Auto Electrician' },
      { key: 'car-bike-wash-detailing', name: 'Car & Bike Wash / Detailing' },
      { key: 'denting-painting-workshop', name: 'Denting & Painting Workshop' },
      { key: 'tyre-puncture-wheel-alignment', name: 'Tyre Puncture & Wheel Alignment' },
      { key: 'vehicle-towing-breakdown', name: 'Vehicle Towing & Breakdown' },
      { key: 'computer-laptop-repair', name: 'Computer & Laptop Repair' },
      { key: 'mobile-phone-repair', name: 'Mobile Phone Repair' },
      { key: 'printer-scanner-repair', name: 'Printer & Scanner Repair' },
      { key: 'networking-wifi-setup', name: 'Networking & Wi-Fi Setup' },
      { key: 'web-app-development', name: 'Web & App Development' },
      { key: 'software-it-services', name: 'Software & IT Services' },
      { key: 'digital-marketing-seo', name: 'Digital Marketing & SEO' },
      { key: 'graphic-design-branding', name: 'Graphic Design & Branding' },
      { key: 'video-editing-studio', name: 'Video Editing & Studio' },
      { key: 'printing-flex-banner', name: 'Printing & Flex Banner' },
      { key: 'xerox-dtp-online-eservices', name: 'Xerox, DTP & Online E-Services' },
      { key: 'chartered-accountant-auditor', name: 'Chartered Accountant & Auditor' },
      { key: 'gst-tax-consultant', name: 'GST & Tax Consultant' },
      { key: 'advocate-legal-consultant', name: 'Advocate & Legal Consultant' },
      { key: 'documentation-registration-services', name: 'Documentation & Registration Services' },
      { key: 'insurance-loan-advisor', name: 'Insurance & Loan Advisor' },
      { key: 'business-financial-consultant', name: 'Business & Financial Consultant' },
      { key: 'beauty-parlour-womens-salon', name: "Beauty Parlour & Women's Salon" },
      { key: 'mens-salon-grooming', name: "Men's Salon & Grooming" },
      { key: 'tailoring-alteration', name: 'Tailoring & Alteration' },
      { key: 'laundry-dry-cleaning', name: 'Laundry & Dry Cleaning' },
      { key: 'fitness-yoga-personal-trainer', name: 'Fitness, Yoga & Personal Trainer' },
      { key: 'home-nursing-elder-care', name: 'Home Nursing & Elder Care' },
      { key: 'physiotherapy-at-home', name: 'Physiotherapy at Home' },
      { key: 'diagnostic-lab-sample-collection', name: 'Diagnostic Lab & Sample Collection' },
      { key: 'pet-grooming-veterinary-care', name: 'Pet Grooming & Veterinary Care' },
      { key: 'packers-movers-shifting', name: 'Packers, Movers & Shifting' },
      { key: 'courier-parcel-services', name: 'Courier & Parcel Services' },
      { key: 'security-guard-services', name: 'Security Guard Services' },
      { key: 'housekeeping-manpower-services', name: 'Housekeeping & Manpower Services' },
      { key: 'other-services', name: 'Other Services' },
    ],
  },
  {
    key: 'clubs',
    profileType: 'business',
    name: 'Clubs',
    description: 'Local clubs, associations, and community groups',
    icon: 'users',
    sortOrder: 3,
    subcategories: [
      { key: 'local-clubs', name: 'Clubs & Associations' },
    ],
  },
  {
    key: 'education',
    profileType: 'business',
    name: 'Education',
    description: 'Schools, Colleges, Coaching, Tuition & Training',
    icon: 'graduation-cap',
    sortOrder: 4,
    subcategories: [
      { key: 'schools', name: 'Schools' },
      { key: 'colleges', name: 'Colleges' },
      { key: 'academics', name: 'Academics' },
      { key: 'neet-coaching-centres', name: 'NEET Coaching Centres' },
      { key: 'competitive-exam-coaching-centres', name: 'Competitive Exam Coaching Centres' },
      { key: 'coaching-centres', name: 'Coaching Centres' },
      { key: 'tuition-centres', name: 'Tuition Centres' },
      { key: 'training-centres', name: 'Training Centres' },
      { key: 'home-tuition', name: 'Home Tuition' },
      { key: 'online-classes', name: 'Online Classes' },
      { key: 'computer-training-institutes', name: 'Computer Training Institutes' },
      { key: 'skill-development-training-institutes', name: 'Skill Development & Training Institutes' },
      { key: 'study-abroad-educational-consultants', name: 'Study Abroad & Educational Consultants' },
      { key: 'other-educational-services', name: 'Other Educational Services' },
    ],
  },
  {
    key: 'real_estate',
    profileType: 'business',
    name: 'Real Estate & Construction',
    description: 'Properties, rentals, builders, architects, and construction services',
    icon: 'building',
    sortOrder: 5,
    subcategories: [
      { key: 'residential-properties', name: 'Residential Properties' },
      { key: 'commercial-properties', name: 'Commercial Properties' },
      { key: 'rental-houses', name: 'Rental Houses' },
      { key: 'builders-contractors', name: 'Builders & Contractors' },
    ],
  },
  {
    key: 'events',
    profileType: 'business',
    name: 'Events & Functions',
    description: 'Marriage halls, function halls, wedding planners, catering & DJs',
    icon: 'party-popper',
    sortOrder: 6,
    subcategories: [
      { key: 'marriage-halls', name: 'Marriage Halls' },
      { key: 'function-halls', name: 'Function Halls' },
      { key: 'event-organisers', name: 'Event Organisers' },
      { key: 'catering-services', name: 'Catering Services' },
    ],
  },
  {
    key: 'government',
    profileType: 'business',
    name: 'Government Applications',
    description: 'Aadhaar, PAN, Voter ID, Passport & Certificate Applications',
    icon: 'landmark',
    sortOrder: 7,
    subcategories: [
      { key: 'aadhaar-services', name: 'Aadhaar Services' },
      { key: 'pan-card-services', name: 'PAN Card Services' },
      { key: 'voter-id-services', name: 'Voter ID Services' },
      { key: 'govt-certificate-applications', name: 'Government Certificate Applications' },
    ],
  },
  {
    key: 'rooms',
    profileType: 'business',
    name: 'Rooms / Accommodation',
    description: 'Rooms, lodges, PG/hostels, cottages & guest houses',
    icon: 'home',
    sortOrder: 8,
    subcategories: [
      { key: 'single-double-rooms', name: 'Single & Double Rooms' },
      { key: 'pg-hostel', name: 'PG / Hostel' },
      { key: 'cottages-resorts', name: 'Cottages & Resorts' },
      { key: 'serviced-apartments', name: 'Serviced Apartments' },
      { key: 'guest-houses', name: 'Guest Houses' },
    ],
  },
  {
    key: 'packages',
    profileType: 'business',
    name: 'Packages',
    description: 'Tour, wedding, holiday, and custom service packages',
    icon: 'package',
    sortOrder: 9,
    subcategories: [
      { key: 'tour-travel-packages', name: 'Tour & Travel Packages' },
      { key: 'wedding-event-packages', name: 'Wedding & Event Packages' },
      { key: 'holiday-weekend-packages', name: 'Holiday & Weekend Packages' },
      { key: 'business-service-packages', name: 'Business & Service Packages' },
    ],
  },
  {
    key: 'gym',
    profileType: 'business',
    name: 'Gym / Fitness Centre',
    description: 'Gyms, fitness studios, yoga, and personal training centres',
    icon: 'dumbbell',
    sortOrder: 10,
    subcategories: [
      { key: 'unisex-gym', name: 'Unisex Gym' },
      { key: 'fitness-crossfit', name: 'Fitness & CrossFit Studio' },
      { key: 'yoga-zumba', name: 'Yoga & Zumba Centre' },
      { key: 'personal-training', name: 'Personal Training & Martial Arts' },
    ],
  },
  {
    key: 'other-business',
    profileType: 'business',
    name: 'Other Business',
    description: 'Consulting, agriculture, manufacturing, and custom businesses',
    icon: 'briefcase',
    sortOrder: 11,
    subcategories: [
      { key: 'consulting', name: 'Consulting' },
      { key: 'agriculture', name: 'Agriculture' },
      { key: 'manufacturing', name: 'Manufacturing' },
      { key: 'other-business-general', name: 'Other' },
    ],
  },
  {
    key: 'emergency',
    profileType: 'business',
    name: 'Emergency',
    description: 'Ambulance, Police, Fire & Rescue, Hospitals, Blood Bank & Emergency Services',
    icon: 'ambulance',
    sortOrder: 12,
    subcategories: [
      { key: 'ambulance-service', name: 'Ambulance' },
      { key: 'police-station', name: 'Police Station' },
      { key: 'fire-station', name: 'Fire & Rescue' },
      { key: 'government-hospital', name: 'Government Hospital' },
      { key: 'private-hospital', name: 'Private Hospital' },
      { key: 'blood-bank', name: 'Blood Bank' },
      { key: 'other-emergency', name: 'Other Emergency Services' },
    ],
  },

  // PROFESSIONAL PORTFOLIO CATEGORIES
  {
    key: 'it-professional',
    profileType: 'professional',
    name: 'IT Professionals',
    description: 'Software engineers, web/app developers, designers, and data specialists',
    icon: 'code',
    sortOrder: 1,
    subcategories: [
      { key: 'software-development', name: 'Software Development' },
      { key: 'web-development', name: 'Web Development' },
      { key: 'app-development', name: 'App Development' },
      { key: 'ui-ux-design', name: 'UI/UX Design' },
      { key: 'digital-marketing', name: 'Digital Marketing' },
      { key: 'cybersecurity', name: 'Cybersecurity' },
      { key: 'networking', name: 'Networking' },
      { key: 'cloud-computing', name: 'Cloud Computing' },
      { key: 'data-analytics', name: 'Data Analytics' },
      { key: 'it-training-education', name: 'IT Training and Education' },
      { key: 'computer-services', name: 'Computer Services' },
      { key: 'technical-support', name: 'Technical Support' },
    ],
  },
  {
    key: 'influencers-digital-marketing',
    profileType: 'professional',
    name: 'Influencers & Digital Marketing',
    description: 'Creators, social media marketers, and brand promoters',
    icon: 'megaphone',
    sortOrder: 2,
    subcategories: [
      { key: 'content-creator', name: 'Content Creator / Influencer' },
      { key: 'social-media-marketer', name: 'Social Media Marketer' },
      { key: 'seo-performance-marketer', name: 'SEO & Performance Marketer' },
      { key: 'brand-promoter', name: 'Brand Promoter' },
      { key: 'youtuber-podcaster', name: 'YouTuber / Podcaster' },
    ],
  },
  {
    key: 'sports-players',
    profileType: 'professional',
    name: 'Sports Players',
    description: 'Athletes, players, coaches, and sports trainers',
    icon: 'trophy',
    sortOrder: 3,
    subcategories: [
      { key: 'cricket-player', name: 'Cricket Player' },
      { key: 'football-player', name: 'Football Player' },
      { key: 'badminton-tennis-player', name: 'Badminton / Tennis Player' },
      { key: 'athletics-kabaddi', name: 'Athletics / Kabaddi' },
      { key: 'sports-coach-trainer', name: 'Coach / Trainer' },
      { key: 'other-sports', name: 'Other Sports' },
    ],
  },
  {
    key: 'photographer',
    profileType: 'professional',
    name: 'Photography & Video Editing',
    description: 'Wedding, candid, event, and studio photographers & video editors',
    icon: 'camera',
    sortOrder: 4,
    subcategories: [
      { key: 'wedding-photographer', name: 'Wedding Photographer' },
      { key: 'event-photographer', name: 'Event & Candid Photographer' },
      { key: 'product-photographer', name: 'Product & Studio Photographer' },
      { key: 'portrait-fashion-photographer', name: 'Portrait & Fashion Photographer' },
      { key: 'video-editor-cinematographer', name: 'Video Editor & Cinematographer' },
      { key: 'other-photography', name: 'Other Photography' },
    ],
  },
  {
    key: 'esports-players',
    profileType: 'professional',
    name: 'E-sports Players',
    description: 'Competitive mobile & PC gaming players and squads',
    icon: 'gamepad-2',
    sortOrder: 5,
    subcategories: [
      { key: 'bgmi-pubg-player', name: 'BGMI / PUBG Player' },
      { key: 'free-fire-player', name: 'Free Fire Player' },
      { key: 'valorant-pc-esports', name: 'Valorant / PC Esports' },
      { key: 'cod-mobile-player', name: 'Call of Duty Mobile' },
      { key: 'esports-team-squad', name: 'Esports Team / Squad' },
    ],
  },
  {
    key: 'students-college',
    profileType: 'professional',
    name: 'Students & College',
    description: 'College, polytechnic, and ITI students seeking internships & placements',
    icon: 'graduation-cap',
    sortOrder: 6,
    subcategories: [
      { key: 'student-engineering-it', name: 'Engineering & IT (B.E / B.Tech)' },
      { key: 'student-arts-science', name: 'Arts & Science (BCA / B.Sc / B.Com)' },
      { key: 'student-polytechnic-diploma', name: 'Polytechnic & Diploma' },
      { key: 'student-iti-vocational', name: 'ITI & Vocational' },
      { key: 'student-postgraduate', name: 'Postgraduate / Research' },
    ],
  },
  {
    key: 'skilled-technician',
    profileType: 'professional',
    name: 'Skilled Technician',
    description: 'Certified electricians, plumbers, mechanics, and technicians',
    icon: 'wrench',
    sortOrder: 7,
    subcategories: [
      { key: 'pro-electrician', name: 'Electrician' },
      { key: 'pro-plumber', name: 'Plumber' },
      { key: 'pro-ac-technician', name: 'AC & Appliance Technician' },
      { key: 'pro-mechanic', name: 'Mechanic' },
      { key: 'pro-carpenter-painter', name: 'Carpenter / Painter' },
    ],
  },
  {
    key: 'creative-media',
    profileType: 'professional',
    name: 'Creative & Media',
    description: 'Graphic designers, video editors, animators, and digital marketers',
    icon: 'palette',
    sortOrder: 8,
    subcategories: [
      { key: 'pro-graphic-designer', name: 'Graphic Designer' },
      { key: 'pro-video-editor', name: 'Video Editor' },
      { key: 'pro-digital-marketer', name: 'Digital Marketer' },
      { key: 'pro-animator-3d', name: 'Animator / 3D Artist' },
    ],
  },
  {
    key: 'other-professional',
    profileType: 'professional',
    name: 'Other Professional',
    description: 'Tutors, consultants, healthcare, and other specialists',
    icon: 'user',
    sortOrder: 9,
    subcategories: [
      { key: 'pro-tutor-teacher', name: 'Tutor / Teacher' },
      { key: 'pro-consultant', name: 'Consultant / Advisor' },
      { key: 'pro-healthcare', name: 'Healthcare / Wellness' },
      { key: 'pro-general', name: 'General Professional' },
    ],
  },

  // STUDENT PORTFOLIO CATEGORIES
  {
    key: 'engineering-it',
    profileType: 'student',
    name: 'Engineering & IT',
    description: 'B.E / B.Tech / M.Tech students looking for internships & placements',
    icon: 'graduation-cap',
    sortOrder: 1,
    subcategories: [
      { key: 'cse-it-student', name: 'Computer Science / IT' },
      { key: 'ece-eee-student', name: 'ECE / EEE' },
      { key: 'mech-civil-student', name: 'Mechanical / Civil' },
      { key: 'other-eng-student', name: 'Other Engineering' },
    ],
  },
  {
    key: 'arts-science',
    profileType: 'student',
    name: 'Arts & Science',
    description: 'BCA, B.Sc, B.Com, BBA, and Postgraduate students',
    icon: 'book',
    sortOrder: 2,
    subcategories: [
      { key: 'bca-mca-student', name: 'BCA / MCA' },
      { key: 'commerce-mgmt-student', name: 'Commerce & Management' },
      { key: 'other-arts-student', name: 'Other Arts & Science' },
    ],
  },
  {
    key: 'diploma-iti',
    profileType: 'student',
    name: 'Diploma & ITI',
    description: 'Polytechnic diploma & ITI trade students',
    icon: 'award',
    sortOrder: 3,
    subcategories: [
      { key: 'iti-student', name: 'ITI Electrician / Fitter' },
      { key: 'polytechnic-student', name: 'Polytechnic Diploma' },
    ],
  },
];

interface SeedFormDef {
  profileType: 'business' | 'professional' | 'student';
  categoryKey: string;
  subcategoryKey: string | null;
  title: string;
  description: string;
  fields: SeedFieldDef[];
}

const SEED_FORMS: SeedFormDef[] = [
  // Rooms / Accommodation (Category-level form)
  {
    profileType: 'business',
    categoryKey: 'rooms',
    subcategoryKey: null,
    title: 'Rooms / Accommodation Form',
    description: 'Property, room types, pricing, and facilities',
    fields: [
      { fieldKey: 'businessName', label: 'Property / Room Name', fieldType: 'text', placeholder: 'e.g. Green Valley Residency', isRequired: true },
      { fieldKey: 'roomType', label: 'Room Type', fieldType: 'dropdown', options: ['Single Room', 'Double / Deluxe Room', 'AC Suite', 'PG / Shared Hostel', 'Family Cottage', 'Serviced Apartment'], isRequired: true },
      { fieldKey: 'numberOfRooms', label: 'Number of Rooms', fieldType: 'number', placeholder: 'e.g. 12', isRequired: true },
      { fieldKey: 'price', label: 'Price (₹ per Night / Month)', fieldType: 'price', placeholder: 'e.g. ₹1,200 / night', isRequired: true },
      { fieldKey: 'availableFacilities', label: 'Available Facilities', fieldType: 'multiselect', options: ['AC', 'Wi-Fi', 'Parking', 'Hot Water', '24/7 Power Backup', 'CCTV Security', 'Room Service', 'Kitchen'] },
      { fieldKey: 'contactNumber', label: 'Contact Information', fieldType: 'text', placeholder: '10-digit mobile number', isRequired: true },
      { fieldKey: 'district', label: 'Location', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Description', fieldType: 'textarea', placeholder: 'Describe room comfort, check-in rules, and nearby landmarks...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Social Media & Website Links', fieldType: 'social' },
      { fieldKey: 'galleryImages', label: 'Room Images (Up to 5)', fieldType: 'image' },
    ],
  },
  // Packages (Category-level form)
  {
    profileType: 'business',
    categoryKey: 'packages',
    subcategoryKey: null,
    title: 'Packages Form',
    description: 'Package details, inclusions, duration, and pricing',
    fields: [
      { fieldKey: 'businessName', label: 'Package Name', fieldType: 'text', placeholder: 'e.g. Munnar 2N/3D Family Package', isRequired: true },
      { fieldKey: 'price', label: 'Package Price (₹)', fieldType: 'price', placeholder: 'e.g. ₹4,999', isRequired: true },
      { fieldKey: 'duration', label: 'Duration', fieldType: 'text', placeholder: 'e.g. 2 Nights / 3 Days', isRequired: true },
      { fieldKey: 'whatsIncluded', label: "What's Included", fieldType: 'textarea', placeholder: 'List stay, meals, transport, sightseeing, or deliverables...', isRequired: true },
      { fieldKey: 'contactNumber', label: 'Contact Details', fieldType: 'text', placeholder: '10-digit mobile number', isRequired: true },
      { fieldKey: 'district', label: 'Location', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Package Description', fieldType: 'textarea', placeholder: 'Describe highlights and terms of this package...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Social Media & Website Links', fieldType: 'social' },
      { fieldKey: 'galleryImages', label: 'Package Images (Up to 5)', fieldType: 'image' },
    ],
  },
  // Gym / Fitness Centre (Category-level form)
  {
    profileType: 'business',
    categoryKey: 'gym',
    subcategoryKey: null,
    title: 'Gym / Fitness Centre Form',
    description: 'Membership plans, pricing, facilities, and trainers',
    fields: [
      { fieldKey: 'businessName', label: 'Gym Name', fieldType: 'text', placeholder: 'e.g. IronPeak Fitness Studio', isRequired: true },
      { fieldKey: 'membershipPackages', label: 'Membership Packages', fieldType: 'text', placeholder: 'e.g. Monthly, Quarterly, Annual, Couple Plan', isRequired: true },
      { fieldKey: 'monthlyPrice', label: 'Monthly Pricing (₹)', fieldType: 'price', placeholder: 'e.g. ₹1,000 / month', isRequired: true },
      { fieldKey: 'yearlyPrice', label: 'Yearly Pricing (₹)', fieldType: 'price', placeholder: 'e.g. ₹9,500 / year', isRequired: true },
      { fieldKey: 'availableFacilities', label: 'Available Facilities', fieldType: 'multiselect', options: ['AC Workout Floor', 'Cardio Zone', 'Strength & Free Weights', 'CrossFit', 'Zumba / Group Classes', 'Steam / Shower', 'Locker Room', 'Parking'] },
      { fieldKey: 'trainersInfo', label: 'Trainers Information', fieldType: 'textarea', placeholder: 'Certified trainers, specializations, and personal training availability...' },
      { fieldKey: 'address', label: 'Address', fieldType: 'text', placeholder: 'Full street address', isRequired: true },
      { fieldKey: 'contactNumber', label: 'Contact Information', fieldType: 'text', placeholder: '10-digit mobile number', isRequired: true },
      { fieldKey: 'district', label: 'Location', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'About Gym & Timings', fieldType: 'textarea', placeholder: 'Describe equipment, morning/evening batches, and coaching...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Social Media Links', fieldType: 'social' },
      { fieldKey: 'galleryImages', label: 'Gym Logo / Images (Up to 5)', fieldType: 'image' },
    ],
  },
  // Example A: DJ Services
  {
    profileType: 'business',
    categoryKey: 'services',
    subcategoryKey: 'dj-services',
    title: 'DJ Services Profile Form',
    description: 'Dynamic fields for DJ, Sound & Event Lighting businesses',
    fields: [
      { fieldKey: 'businessName', label: 'DJ Business Name', fieldType: 'text', placeholder: 'e.g. BeatDrop DJ & Sounds', isRequired: true },
      { fieldKey: 'ownerName', label: 'Owner Name', fieldType: 'text', placeholder: 'Full name of owner', isRequired: true },
      { fieldKey: 'experience', label: 'DJ Experience', fieldType: 'text', placeholder: 'e.g. 6 Years', isRequired: true },
      {
        fieldKey: 'eventsHandled',
        label: 'Types of Events Handled',
        fieldType: 'multiselect',
        options: ['Wedding Events', 'Birthday Parties', 'College Functions', 'Corporate Events', 'Cultural Programs'],
        isRequired: true,
      },
      { fieldKey: 'soundSystemDetails', label: 'Sound System Details', fieldType: 'textarea', placeholder: 'e.g. JBL Dual 18-inch Subwoofers, Pioneer CDJ-3000, 8000W RMS' },
      { fieldKey: 'lightingFacilities', label: 'Lighting Facilities', fieldType: 'textarea', placeholder: 'e.g. Moving Heads, LED Par Cans, Laser & Smoke Machine' },
      { fieldKey: 'availableEquipment', label: 'Available Equipment', fieldType: 'text', placeholder: 'e.g. Truss, DJ Console, Wireless Mics, Generator' },
      { fieldKey: 'serviceAreas', label: 'Service Areas', fieldType: 'text', placeholder: 'e.g. Coimbatore, Tiruppur, Pollachi' },
      { fieldKey: 'startingPrice', label: 'Starting Price (₹)', fieldType: 'price', placeholder: 'e.g. ₹8,500 per event' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'whatsappNumber', label: 'WhatsApp Number', fieldType: 'text', placeholder: '+91 98765 43210' },
      { fieldKey: 'district', label: 'District & Locality', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Business Description', fieldType: 'textarea', placeholder: 'Describe your DJ setup, music genres, and event packages...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Social Media (Instagram, YouTube, etc.)', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Projects (Up to 5)', fieldType: 'project' },
      { fieldKey: 'portfolioVideos', label: 'Portfolio Videos (YouTube / Reel Links)', fieldType: 'video', placeholder: 'https://youtube.com/watch?v=...' },
    ],
  },
  // Example B: Digital Marketing
  {
    profileType: 'business',
    categoryKey: 'services',
    subcategoryKey: 'digital-marketing',
    title: 'Digital Marketing Agency Form',
    description: 'Dynamic fields for Digital Marketing & Creative Agencies',
    fields: [
      { fieldKey: 'businessName', label: 'Agency Name', fieldType: 'text', placeholder: 'e.g. GrowthSpark Digital', isRequired: true },
      { fieldKey: 'ownerName', label: 'Owner Name', fieldType: 'text', placeholder: 'Founder / Owner name', isRequired: true },
      { fieldKey: 'experience', label: 'Years of Experience', fieldType: 'number', placeholder: 'e.g. 5', isRequired: true },
      {
        fieldKey: 'marketingServices',
        label: 'Services Provided',
        fieldType: 'multiselect',
        options: ['SEO Services', 'Social Media Marketing', 'Google Ads', 'Meta Ads', 'Website Development', 'Branding', 'Graphic Design'],
        isRequired: true,
      },
      { fieldKey: 'previousProjects', label: 'Previous Projects', fieldType: 'textarea', placeholder: 'Highlight key campaigns or client results...' },
      { fieldKey: 'clientPortfolio', label: 'Client Portfolio / Case Study URL', fieldType: 'text', placeholder: 'https://youragency.com/portfolio' },
      { fieldKey: 'startingPrice', label: 'Pricing / Retainer', fieldType: 'price', placeholder: 'e.g. Starting ₹10,000 / month' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'whatsappNumber', label: 'WhatsApp Number', fieldType: 'text', placeholder: '+91 98765 43210' },
      { fieldKey: 'district', label: 'District & Address', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Agency Description', fieldType: 'textarea', placeholder: 'Describe your agency strengths and industries served...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Social Media Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Projects (Up to 5)', fieldType: 'project' },
    ],
  },
  // Example C: Electrician
  {
    profileType: 'business',
    categoryKey: 'services',
    subcategoryKey: 'electrician',
    title: 'Electrician Services Form',
    description: 'Dynamic fields for Electrician & Wiring Specialists',
    fields: [
      { fieldKey: 'businessName', label: 'Business / Service Name', fieldType: 'text', placeholder: 'e.g. Sri Murugan Electricals', isRequired: true },
      { fieldKey: 'ownerName', label: 'Electrician Name', fieldType: 'text', placeholder: 'Technician name', isRequired: true },
      { fieldKey: 'experience', label: 'Years of Experience', fieldType: 'number', placeholder: 'e.g. 8', isRequired: true },
      {
        fieldKey: 'electricianServices',
        label: 'Electrical Services',
        fieldType: 'multiselect',
        options: ['Residential Services', 'Commercial Services', 'Wiring', 'Electrical Repairs', 'Installation Services', 'Inverter & UPS Setup'],
        isRequired: true,
      },
      { fieldKey: 'emergencyAvailable', label: '24/7 Emergency Availability', fieldType: 'checkbox' },
      { fieldKey: 'serviceAreas', label: 'Service Areas', fieldType: 'text', placeholder: 'e.g. RS Puram, Gandhipuram, Peelamedu' },
      { fieldKey: 'startingPrice', label: 'Visiting / Starting Price (₹)', fieldType: 'price', placeholder: 'e.g. ₹250 inspection charge' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'whatsappNumber', label: 'WhatsApp Number', fieldType: 'text', placeholder: '+91 98765 43210' },
      { fieldKey: 'district', label: 'District & Locality', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Service Description', fieldType: 'textarea', placeholder: 'Describe your license, safety standards, and work...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Social Media Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Projects (Up to 5)', fieldType: 'project' },
    ],
  },
  // Example D: Clothing Store
  {
    profileType: 'business',
    categoryKey: 'shops',
    subcategoryKey: 'clothing-store',
    title: 'Clothing Store Form',
    description: 'Dynamic fields for Apparel, Boutique & Textile Stores',
    fields: [
      { fieldKey: 'businessName', label: 'Shop Name', fieldType: 'text', placeholder: 'e.g. Kovai Silk & Fashion', isRequired: true },
      { fieldKey: 'ownerName', label: 'Owner Name', fieldType: 'text', placeholder: 'Owner full name', isRequired: true },
      {
        fieldKey: 'clothingTypes',
        label: 'Clothing Types',
        fieldType: 'multiselect',
        options: ["Men's Wear", "Women's Wear", "Kids' Wear", 'Ethnic & Sarees', 'Casual & Sportswear'],
        isRequired: true,
      },
      { fieldKey: 'brandsAvailable', label: 'Brands Available', fieldType: 'text', placeholder: 'e.g. Raymond, Allen Solly, Custom Tailoring' },
      { fieldKey: 'openingHours', label: 'Opening Hours', fieldType: 'text', placeholder: 'e.g. 9:30 AM – 9:30 PM' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'whatsappNumber', label: 'WhatsApp Number', fieldType: 'text', placeholder: '+91 98765 43210' },
      { fieldKey: 'district', label: 'Shop Address & District', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Shop Description', fieldType: 'textarea', placeholder: 'Describe your collections, offers, and specialties...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Instagram & Social Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Projects (Up to 5)', fieldType: 'project' },
    ],
  },
  // Example E: Taxi / Travels
  {
    profileType: 'business',
    categoryKey: 'transport',
    subcategoryKey: 'taxi',
    title: 'Taxi & Travels Form',
    description: 'Dynamic fields for Taxi, Cab & Tour Vehicle Operators',
    fields: [
      { fieldKey: 'businessName', label: 'Travels Name', fieldType: 'text', placeholder: 'e.g. GreenLine Call Taxi & Travels', isRequired: true },
      { fieldKey: 'ownerName', label: 'Owner Name', fieldType: 'text', placeholder: 'Owner full name', isRequired: true },
      {
        fieldKey: 'vehicleTypes',
        label: 'Vehicle Types',
        fieldType: 'multiselect',
        options: ['Sedan (Dzire/Etios)', 'SUV (Innova/Ertiga)', 'Hatchback', 'Tempo Traveller', 'Mini Bus'],
        isRequired: true,
      },
      { fieldKey: 'availableVehicles', label: 'Available Vehicles Count', fieldType: 'number', placeholder: 'e.g. 6' },
      { fieldKey: 'seatingCapacity', label: 'Seating Capacity', fieldType: 'text', placeholder: 'e.g. 4+1, 7+1, 12+1' },
      {
        fieldKey: 'acOption',
        label: 'AC / Non-AC',
        fieldType: 'dropdown',
        options: ['AC Only', 'Non-AC', 'Both AC & Non-AC'],
        isRequired: true,
      },
      {
        fieldKey: 'tripTypes',
        label: 'Trip Types',
        fieldType: 'multiselect',
        options: ['Local Trips', 'Outstation Trips', 'Airport Pickup', 'Hill Station Packages'],
        isRequired: true,
      },
      { fieldKey: 'startingPrice', label: 'Pricing (Per KM / Package)', fieldType: 'price', placeholder: 'e.g. ₹14 / km' },
      { fieldKey: 'serviceAreas', label: 'Service Areas', fieldType: 'text', placeholder: 'e.g. Coimbatore, Ooty, Bangalore, Chennai' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'whatsappNumber', label: 'WhatsApp Number', fieldType: 'text', placeholder: '+91 98765 43210' },
      { fieldKey: 'district', label: 'District & Stand Location', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Travels Description', fieldType: 'textarea', placeholder: 'Describe driver experience, 24/7 booking, safety...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Social Media Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Projects (Up to 5)', fieldType: 'project' },
    ],
  },
  // Category-level fallback forms (used for all other subcategories and custom categories)
  {
    profileType: 'business',
    categoryKey: 'shops',
    subcategoryKey: null,
    title: 'General Shop Profile Form',
    description: 'Dynamic form for retail shops & stores',
    fields: [
      { fieldKey: 'businessName', label: 'Shop Name', fieldType: 'text', placeholder: 'Enter your shop name', isRequired: true },
      { fieldKey: 'ownerName', label: 'Owner Name', fieldType: 'text', placeholder: 'Owner full name', isRequired: true },
      { fieldKey: 'productsOffered', label: 'Products & Brands Available', fieldType: 'textarea', placeholder: 'List main products, brands, or categories...' },
      { fieldKey: 'openingHours', label: 'Opening Hours', fieldType: 'text', placeholder: 'e.g. 9:00 AM – 9:00 PM' },
      { fieldKey: 'homeDelivery', label: 'Home Delivery Available', fieldType: 'checkbox' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'whatsappNumber', label: 'WhatsApp Number', fieldType: 'text', placeholder: '+91 98765 43210' },
      { fieldKey: 'district', label: 'Shop Address & District', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Shop Description', fieldType: 'textarea', placeholder: 'Describe your shop, quality, and offers...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Social Media Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Projects (Up to 5)', fieldType: 'project' },
    ],
  },
  {
    profileType: 'business',
    categoryKey: 'services',
    subcategoryKey: null,
    title: 'General Service Provider Form',
    description: 'Dynamic form for service businesses',
    fields: [
      { fieldKey: 'businessName', label: 'Business / Service Name', fieldType: 'text', placeholder: 'Enter service business name', isRequired: true },
      { fieldKey: 'ownerName', label: 'Owner / Provider Name', fieldType: 'text', placeholder: 'Your full name', isRequired: true },
      { fieldKey: 'experience', label: 'Years of Experience', fieldType: 'number', placeholder: 'e.g. 5' },
      { fieldKey: 'servicesOffered', label: 'Key Services Offered', fieldType: 'textarea', placeholder: 'List your core services...' },
      { fieldKey: 'serviceAreas', label: 'Service Areas', fieldType: 'text', placeholder: 'Areas you cover' },
      { fieldKey: 'startingPrice', label: 'Starting Price (₹)', fieldType: 'price', placeholder: 'e.g. ₹500 onwards' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'whatsappNumber', label: 'WhatsApp Number', fieldType: 'text', placeholder: '+91 98765 43210' },
      { fieldKey: 'district', label: 'District & Locality', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Service Description', fieldType: 'textarea', placeholder: 'Describe your work and reliability...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Social Media Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Projects (Up to 5)', fieldType: 'project' },
      { fieldKey: 'portfolioVideos', label: 'Portfolio Video Links', fieldType: 'video', placeholder: 'https://youtube.com/...' },
    ],
  },
  {
    profileType: 'business',
    categoryKey: 'transport',
    subcategoryKey: null,
    title: 'Transport & Fleet Form',
    description: 'Dynamic form for transport operators',
    fields: [
      { fieldKey: 'businessName', label: 'Transport / Travels Name', fieldType: 'text', placeholder: 'Enter transport business name', isRequired: true },
      { fieldKey: 'ownerName', label: 'Owner Name', fieldType: 'text', placeholder: 'Owner full name', isRequired: true },
      { fieldKey: 'vehicleDetails', label: 'Vehicle Types & Capacity', fieldType: 'text', placeholder: 'e.g. 14ft Truck, Tempo Traveller, 7-Seater SUV' },
      { fieldKey: 'acOption', label: 'AC / Non-AC', fieldType: 'dropdown', options: ['AC', 'Non-AC', 'Both'] },
      { fieldKey: 'serviceAreas', label: 'Routes & Service Areas', fieldType: 'text', placeholder: 'e.g. All Tamil Nadu & Interstate' },
      { fieldKey: 'startingPrice', label: 'Starting Price / Rate', fieldType: 'price', placeholder: 'e.g. ₹15 / km' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'whatsappNumber', label: 'WhatsApp Number', fieldType: 'text', placeholder: '+91 98765 43210' },
      { fieldKey: 'district', label: 'District & Base Location', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Transport Description', fieldType: 'textarea', placeholder: 'Describe your fleet and booking availability...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Social Media Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Projects (Up to 5)', fieldType: 'project' },
    ],
  },
  {
    profileType: 'business',
    categoryKey: 'travels',
    subcategoryKey: null,
    title: 'Travels & Tour Packages Form',
    description: 'Dynamic form for travel agencies & tour operators',
    fields: [
      { fieldKey: 'businessName', label: 'Travels / Agency Name', fieldType: 'text', placeholder: 'Enter travels name', isRequired: true },
      { fieldKey: 'ownerName', label: 'Owner Name', fieldType: 'text', placeholder: 'Owner name', isRequired: true },
      { fieldKey: 'tourPackages', label: 'Tour Packages Offered', fieldType: 'textarea', placeholder: 'e.g. Ooty, Kodaikanal, Munnar, Temple Tours' },
      { fieldKey: 'vehicleTypes', label: 'Available Fleet', fieldType: 'text', placeholder: 'e.g. Innova Crysta, Urbania, 21-Seater Coach' },
      { fieldKey: 'startingPrice', label: 'Starting Package Price', fieldType: 'price', placeholder: 'e.g. ₹4,999 / trip' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'whatsappNumber', label: 'WhatsApp Number', fieldType: 'text', placeholder: '+91 98765 43210' },
      { fieldKey: 'district', label: 'District & Office Address', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'About Your Travels', fieldType: 'textarea', placeholder: 'Describe your travel services...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Social Media Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Projects (Up to 5)', fieldType: 'project' },
    ],
  },
  {
    profileType: 'business',
    categoryKey: 'other-business',
    subcategoryKey: null,
    title: 'Business Profile Form',
    description: 'Dynamic form for custom & general businesses',
    fields: [
      { fieldKey: 'businessName', label: 'Business Name', fieldType: 'text', placeholder: 'Enter business name', isRequired: true },
      { fieldKey: 'ownerName', label: 'Owner Name', fieldType: 'text', placeholder: 'Owner full name', isRequired: true },
      { fieldKey: 'keyOfferings', label: 'Products / Services Offered', fieldType: 'textarea', placeholder: 'What does your business offer?' },
      { fieldKey: 'startingPrice', label: 'Pricing Details', fieldType: 'price', placeholder: 'Optional starting price' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'whatsappNumber', label: 'WhatsApp Number', fieldType: 'text', placeholder: '+91 98765 43210' },
      { fieldKey: 'district', label: 'District & Address', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Business Description', fieldType: 'textarea', placeholder: 'Describe your business...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Social Media Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Projects (Up to 5)', fieldType: 'project' },
    ],
  },

  // PROFESSIONAL PORTFOLIO FORMS
  {
    profileType: 'professional',
    categoryKey: 'it-professional',
    subcategoryKey: null,
    title: 'IT Professional Portfolio Form',
    description: 'Tailored fields for software engineers & IT specialists',
    fields: [
      { fieldKey: 'fullName', label: 'Full Name', fieldType: 'text', placeholder: 'Your full name', isRequired: true },
      { fieldKey: 'profession', label: 'Role / Title', fieldType: 'text', placeholder: 'e.g. Full Stack Developer', isRequired: true },
      { fieldKey: 'technicalSkills', label: 'Technical Skills', fieldType: 'text', placeholder: 'e.g. System Design, Cloud, REST APIs', isRequired: true },
      { fieldKey: 'programmingLanguages', label: 'Programming Languages', fieldType: 'text', placeholder: 'e.g. TypeScript, Python, Go' },
      { fieldKey: 'frameworks', label: 'Frameworks & Tools', fieldType: 'text', placeholder: 'e.g. React Native, Next.js, Node.js, PostgreSQL' },
      { fieldKey: 'projects', label: 'Key Projects', fieldType: 'textarea', placeholder: 'Describe 2-3 key projects you built...' },
      { fieldKey: 'workExperience', label: 'Work Experience', fieldType: 'textarea', placeholder: 'e.g. 4 years as Senior Developer at...' },
      { fieldKey: 'education', label: 'Education', fieldType: 'text', placeholder: 'e.g. B.E. Computer Science' },
      { fieldKey: 'certifications', label: 'Certifications', fieldType: 'text', placeholder: 'e.g. AWS Solutions Architect' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'district', label: 'Location & District', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Professional Summary', fieldType: 'textarea', placeholder: 'Short bio and career summary...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'GitHub, LinkedIn & Social Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Projects (Up to 5)', fieldType: 'project' },
    ],
  },
  {
    profileType: 'professional',
    categoryKey: 'photographer',
    subcategoryKey: null,
    title: 'Photographer Portfolio Form',
    description: 'Tailored fields for wedding, event, and studio photographers',
    fields: [
      { fieldKey: 'fullName', label: 'Name / Studio Name', fieldType: 'text', placeholder: 'e.g. Arun Candid Studio', isRequired: true },
      { fieldKey: 'profession', label: 'Profession / Specialization', fieldType: 'text', placeholder: 'e.g. Wedding & Candid Photographer', isRequired: true },
      { fieldKey: 'photographyType', label: 'Photography Type', fieldType: 'multiselect', options: ['Wedding & Pre-Wedding', 'Birthday & Events', 'Product & Commercial', 'Portrait & Fashion', 'Drone Shoot'], isRequired: true },
      { fieldKey: 'experience', label: 'Experience (Years)', fieldType: 'number', placeholder: 'e.g. 5', isRequired: true },
      { fieldKey: 'equipment', label: 'Camera & Equipment', fieldType: 'textarea', placeholder: 'e.g. Sony A7IV, 85mm f/1.4, DJI Mavic Drone, Gimbal' },
      { fieldKey: 'previousWork', label: 'Previous Work Highlights', fieldType: 'textarea', placeholder: 'Mention notable weddings or shoots...' },
      { fieldKey: 'services', label: 'Services Included', fieldType: 'text', placeholder: 'e.g. Candid Photos, 4K Highlight Reel, Album Printing' },
      { fieldKey: 'startingPrice', label: 'Starting Package Price', fieldType: 'price', placeholder: 'e.g. ₹15,000 / day' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'district', label: 'Location & District', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'About Your Work', fieldType: 'textarea', placeholder: 'Describe your photography style...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Instagram, YouTube & Social Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Projects (Up to 5)', fieldType: 'project' },
    ],
  },
  {
    profileType: 'professional',
    categoryKey: 'esports-players',
    subcategoryKey: null,
    title: 'E-sports Player Profile Form',
    description: 'Gaming-focused profile for competitive E-sports players',
    fields: [
      { fieldKey: 'fullName', label: 'Full Name', fieldType: 'text', placeholder: 'Your full name', isRequired: true },
      { fieldKey: 'gamingUsername', label: 'User Name (Gaming Username / IGN)', fieldType: 'text', placeholder: 'e.g. ShadowX_TN', isRequired: true },
      { fieldKey: 'gameId', label: 'Game ID / UID', fieldType: 'text', placeholder: 'e.g. 5123456789 or ShadowX#1234', isRequired: true },
      { fieldKey: 'gameName', label: 'Game Name', fieldType: 'dropdown', options: ['BGMI', 'Free Fire', 'PUBG Mobile', 'Valorant', 'Call of Duty Mobile', 'Clash of Clans', 'Other'], isRequired: true },
      { fieldKey: 'playingPosition', label: 'In-Game Role / Position', fieldType: 'text', placeholder: 'e.g. IGL, Assaulter, Sniper' },
      { fieldKey: 'teamName', label: 'Team / Clan Name (Optional)', fieldType: 'text', placeholder: 'Current squad or clan' },
      { fieldKey: 'tournamentDetails', label: 'Tournament & Scrims Experience', fieldType: 'textarea', placeholder: 'Notable tournaments, ranks, or achievements...' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'district', label: 'Location & District', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Player Bio', fieldType: 'textarea', placeholder: 'Describe your playstyle and experience...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'YouTube, Instagram & Discord/Social Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Highlights / Clips (Up to 5)', fieldType: 'project' },
    ],
  },
  {
    profileType: 'professional',
    categoryKey: 'influencers-digital-marketing',
    subcategoryKey: null,
    title: 'Influencer & Digital Marketing Form',
    description: 'Tailored fields for creators, influencers & digital marketers',
    fields: [
      { fieldKey: 'fullName', label: 'Creator / Agency Name', fieldType: 'text', placeholder: 'Your name or brand', isRequired: true },
      { fieldKey: 'profession', label: 'Role / Specialization', fieldType: 'text', placeholder: 'e.g. Content Creator, Performance Marketer', isRequired: true },
      { fieldKey: 'contentCategory', label: 'Content / Niche Category', fieldType: 'text', placeholder: 'e.g. Tech, Food, Fashion, Local Business' },
      { fieldKey: 'marketingServices', label: 'Services Offered', fieldType: 'text', placeholder: 'e.g. Reels Promotion, Meta Ads, SEO' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'district', label: 'Location & District', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'About Your Work', fieldType: 'textarea', placeholder: 'Describe your audience and collaborations...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Instagram, YouTube & Social Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Campaigns / Portfolio (Up to 5)', fieldType: 'project' },
    ],
  },
  {
    profileType: 'professional',
    categoryKey: 'sports-players',
    subcategoryKey: null,
    title: 'Sports Player Profile Form',
    description: 'Tailored fields for athletes, players & coaches',
    fields: [
      { fieldKey: 'fullName', label: 'Player / Coach Name', fieldType: 'text', placeholder: 'Your full name', isRequired: true },
      { fieldKey: 'profession', label: 'Sport & Role', fieldType: 'text', placeholder: 'e.g. Cricket All-Rounder, Football Striker', isRequired: true },
      { fieldKey: 'playingPosition', label: 'Playing Position / Category', fieldType: 'text', placeholder: 'e.g. Midfielder, Opening Batsman' },
      { fieldKey: 'achievements', label: 'Achievements & Tournaments', fieldType: 'textarea', placeholder: 'District, state, or club achievements...' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'district', label: 'Location & District', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Player Bio', fieldType: 'textarea', placeholder: 'About your sports journey...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Social Media Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Match Highlights (Up to 5)', fieldType: 'project' },
    ],
  },
  {
    profileType: 'professional',
    categoryKey: 'students-college',
    subcategoryKey: null,
    title: 'Student & College Portfolio Form',
    description: 'Tailored fields for college, polytechnic, and ITI students',
    fields: [
      { fieldKey: 'fullName', label: 'Full Name', fieldType: 'text', placeholder: 'Student full name', isRequired: true },
      { fieldKey: 'profession', label: 'Career / Profession Goal', fieldType: 'text', placeholder: 'e.g. Software Engineer, Data Analyst' },
      { fieldKey: 'collegeName', label: 'College / Institution Name', fieldType: 'text', placeholder: 'e.g. PSG College of Technology', isRequired: true },
      { fieldKey: 'degree', label: 'Degree / Course', fieldType: 'text', placeholder: 'e.g. B.E. / B.Tech / BCA / Diploma', isRequired: true },
      { fieldKey: 'department', label: 'Department', fieldType: 'text', placeholder: 'e.g. Computer Science & Engineering' },
      { fieldKey: 'skills', label: 'Technical & Soft Skills', fieldType: 'text', placeholder: 'e.g. Python, React, Communication', isRequired: true },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'district', label: 'Location & District', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Career Objective / Bio', fieldType: 'textarea', placeholder: 'Your learning goals and career aspirations...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'LinkedIn, GitHub & Portfolio Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Academic Projects (Up to 5)', fieldType: 'project' },
    ],
  },
  {
    profileType: 'professional',
    categoryKey: '_default_professional',
    subcategoryKey: null,
    title: 'Professional Portfolio Form',
    description: 'Dynamic portfolio form for professionals',
    fields: [
      { fieldKey: 'fullName', label: 'Full Name', fieldType: 'text', placeholder: 'Your full name', isRequired: true },
      { fieldKey: 'profession', label: 'Profession / Title', fieldType: 'text', placeholder: 'e.g. Senior Electrician', isRequired: true },
      { fieldKey: 'age', label: 'Age', fieldType: 'number', placeholder: 'e.g. 29' },
      { fieldKey: 'expectedSalary', label: 'Expected Salary / Rate', fieldType: 'price', placeholder: 'e.g. ₹28,000 / month' },
      { fieldKey: 'skills', label: 'Core Skills', fieldType: 'text', placeholder: 'Comma separated skills', isRequired: true },
      { fieldKey: 'workExperience', label: 'Work Experience', fieldType: 'textarea', placeholder: 'Years and previous roles...' },
      { fieldKey: 'education', label: 'Education / License', fieldType: 'text', placeholder: 'Qualification or trade license' },
      { fieldKey: 'certifications', label: 'Certifications', fieldType: 'text', placeholder: 'Relevant certificates' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'district', label: 'Location & District', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Professional Summary', fieldType: 'textarea', placeholder: 'About me and career objective...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'Social Media Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Projects (Up to 5)', fieldType: 'project' },
    ],
  },

  // EMERGENCY FORMS
  {
    profileType: 'business',
    categoryKey: 'emergency',
    subcategoryKey: 'ambulance-service',
    title: 'Ambulance Service Profile Form',
    description: 'Dedicated form for verified Ambulance & Patient Transport providers',
    fields: [
      { fieldKey: 'businessName', label: 'Ambulance Service Name', fieldType: 'text', placeholder: 'e.g. Kongu Rapid 24x7 Ambulance', isRequired: true },
      { fieldKey: 'ownerName', label: 'Owner / Organisation Name', fieldType: 'text', placeholder: 'Organisation or owner name', isRequired: true },
      { fieldKey: 'contactPerson', label: 'Ambulance Contact Person', fieldType: 'text', placeholder: 'Coordinator / Driver name', isRequired: true },
      { fieldKey: 'contactNumber', label: 'Primary Emergency Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'altPhone', label: 'Alternative Contact Number', fieldType: 'text', placeholder: 'Secondary phone number' },
      { fieldKey: 'whatsappNumber', label: 'WhatsApp Number', fieldType: 'text', placeholder: '+91 98765 43210' },
      { fieldKey: 'operatingHours', label: 'Emergency Availability', fieldType: 'dropdown', options: ['24/7', 'Daytime Only', 'Specific Hours'], isRequired: true },
      { fieldKey: 'district', label: 'Location (State, District, Area & Address)', fieldType: 'location', isRequired: true },
      { fieldKey: 'landmark', label: 'Landmark', fieldType: 'text', placeholder: 'Near GH / Bus Stand' },
      { fieldKey: 'pincode', label: 'PIN Code', fieldType: 'number', placeholder: '641001', isRequired: true },
      { fieldKey: 'gpsCoords', label: 'GPS Coordinates (Lat, Lng - optional)', fieldType: 'text', placeholder: 'e.g. 11.0168, 76.9558' },
      { fieldKey: 'totalAmbulances', label: 'Total Number of Ambulances', fieldType: 'number', placeholder: 'e.g. 4', isRequired: true },
      { fieldKey: 'availableAmbulances', label: 'Available Ambulance Count', fieldType: 'number', placeholder: 'e.g. 3' },
      {
        fieldKey: 'ambulanceCapabilities',
        label: 'Ambulance Equipment & Support',
        fieldType: 'multiselect',
        options: ['Basic Life Support (BLS)', 'Advanced Life Support (ALS)', 'ICU Ambulance', 'Oxygen Support', 'Ventilator Support', 'Patient Transport', 'Wheelchair Support'],
        isRequired: true,
      },
      { fieldKey: 'vehicleRegistration', label: 'Vehicle Registration Details', fieldType: 'text', placeholder: 'e.g. TN 38 AB 1234' },
      {
        fieldKey: 'emergencyServicesProvided',
        label: 'Emergency Services Provided',
        fieldType: 'multiselect',
        options: ['Hospital Transfer', 'Intercity / Outstation Transfer', '24/7 Emergency Service', 'Accident & Trauma Care'],
      },
      { fieldKey: 'serviceAreas', label: 'Service Coverage Areas', fieldType: 'text', placeholder: 'e.g. Pollachi, Coimbatore, Tiruppur' },
      { fieldKey: 'startingPrice', label: 'Starting Price (if applicable)', fieldType: 'price', placeholder: 'e.g. ₹1,200 base / ₹20 per km' },
      { fieldKey: 'additionalCharges', label: 'Additional Charges Info', fieldType: 'text', placeholder: 'Oxygen / Ventilator / Waiting charges' },
      { fieldKey: 'registrationDetails', label: 'Ambulance / Organisation Registration Details (Private)', fieldType: 'text', placeholder: 'Reg No / Permit ID (Admin verification only)', isRequired: true },
      { fieldKey: 'licencePermit', label: 'Licence / Permit Number (Private)', fieldType: 'text', placeholder: 'RTO Ambulance Permit No' },
      { fieldKey: 'description', label: 'Service Description', fieldType: 'textarea', placeholder: 'Describe response time, equipment, and coverage...', isRequired: true },
      { fieldKey: 'galleryImages', label: 'Ambulance & Logo Images (Up to 5)', fieldType: 'image' },
    ],
  },
  {
    profileType: 'business',
    categoryKey: 'emergency',
    subcategoryKey: 'hospital',
    title: 'Hospital Emergency Profile Form',
    description: 'Dedicated form for Hospitals & Trauma Centers',
    fields: [
      { fieldKey: 'businessName', label: 'Hospital Name', fieldType: 'text', placeholder: 'e.g. Kovai Multi-Speciality Hospital', isRequired: true },
      { fieldKey: 'hospitalType', label: 'Hospital Type', fieldType: 'dropdown', options: ['Multi-Speciality', 'Government Hospital', 'Trauma & Emergency Center', 'Clinic / Nursing Home'], isRequired: true },
      { fieldKey: 'contactNumber', label: 'Emergency Contact Number', fieldType: 'text', placeholder: '+91 422 2345678', isRequired: true },
      { fieldKey: 'altPhone', label: 'Alternative Contact Number', fieldType: 'text', placeholder: 'Secondary helpline' },
      { fieldKey: 'doctorEmergencyContact', label: 'Doctor / Emergency Dept Contact', fieldType: 'text', placeholder: 'Casualty Desk Number' },
      { fieldKey: 'district', label: 'Location (District, Area & Address)', fieldType: 'location', isRequired: true },
      { fieldKey: 'gpsCoords', label: 'GPS Location (Lat, Lng - optional)', fieldType: 'text', placeholder: 'e.g. 11.0168, 76.9558' },
      { fieldKey: 'operatingHours', label: '24/7 Emergency Availability', fieldType: 'dropdown', options: ['24/7 Emergency', 'Daytime Only'], isRequired: true },
      {
        fieldKey: 'hospitalFacilities',
        label: 'Emergency Facilities Available',
        fieldType: 'multiselect',
        options: ['Emergency Department', 'ICU Availability', 'Oxygen Availability', 'Ambulance Availability', 'Blood Bank Availability'],
        isRequired: true,
      },
      { fieldKey: 'icuBedCount', label: 'ICU Bed Availability (Count)', fieldType: 'number', placeholder: 'e.g. 12' },
      { fieldKey: 'generalBedCount', label: 'General Bed Availability (Count)', fieldType: 'number', placeholder: 'e.g. 45' },
      { fieldKey: 'specialities', label: 'Important Specialities', fieldType: 'textarea', placeholder: 'Cardiology, Trauma, Neurology, Pediatrics...' },
      { fieldKey: 'registrationDetails', label: 'Hospital Registration / Verification Details (Private)', fieldType: 'text', placeholder: 'CEA / TN Clinical Establishment Reg No', isRequired: true },
      { fieldKey: 'description', label: 'Hospital Overview', fieldType: 'textarea', placeholder: 'Emergency facilities and trauma care details...', isRequired: true },
      { fieldKey: 'galleryImages', label: 'Hospital Images (Up to 5)', fieldType: 'image' },
    ],
  },
  {
    profileType: 'business',
    categoryKey: 'emergency',
    subcategoryKey: 'police-station',
    title: 'Police Station Profile Form',
    description: 'Dedicated form for Police Stations & Outposts',
    fields: [
      { fieldKey: 'businessName', label: 'Police Station Name', fieldType: 'text', placeholder: 'e.g. Pollachi Town Police Station', isRequired: true },
      { fieldKey: 'stationType', label: 'Station Type', fieldType: 'dropdown', options: ['Law & Order', 'Traffic Police', 'All Women Police Station', 'Cyber Crime', 'Highway Patrol'], isRequired: true },
      { fieldKey: 'jurisdiction', label: 'Area / Jurisdiction', fieldType: 'text', placeholder: 'e.g. Pollachi Town & Surrounding Wards', isRequired: true },
      { fieldKey: 'contactNumber', label: 'Official Station Contact Number', fieldType: 'text', placeholder: 'e.g. 04259 222100', isRequired: true },
      { fieldKey: 'altPhone', label: 'Alternative Contact Number', fieldType: 'text', placeholder: 'Control room / Inspector number' },
      { fieldKey: 'operatingHours', label: 'Operating Hours', fieldType: 'text', placeholder: '24/7' },
      { fieldKey: 'district', label: 'Location (District, Area & Address)', fieldType: 'location', isRequired: true },
      { fieldKey: 'gpsCoords', label: 'Station GPS Location (Lat, Lng - optional)', fieldType: 'text', placeholder: 'e.g. 10.6582, 77.0082' },
      { fieldKey: 'officialWebsite', label: 'Official Website (optional)', fieldType: 'text', placeholder: 'https://eservices.tnpolice.gov.in' },
      { fieldKey: 'registrationDetails', label: 'Official Verification Details (Private)', fieldType: 'text', placeholder: 'Station Code / Official Department ID', isRequired: true },
      { fieldKey: 'description', label: 'Station Details', fieldType: 'textarea', placeholder: 'Jurisdiction and emergency helpdesk info...', isRequired: true },
      { fieldKey: 'galleryImages', label: 'Station Images (Up to 5)', fieldType: 'image' },
    ],
  },
  {
    profileType: 'business',
    categoryKey: 'emergency',
    subcategoryKey: 'fire-station',
    title: 'Fire & Rescue Station Profile Form',
    description: 'Dedicated form for Fire & Rescue Stations',
    fields: [
      { fieldKey: 'businessName', label: 'Fire Station Name', fieldType: 'text', placeholder: 'e.g. Pollachi Fire & Rescue Station', isRequired: true },
      { fieldKey: 'contactNumber', label: 'Official Emergency Contact Number', fieldType: 'text', placeholder: 'e.g. 04259 223101', isRequired: true },
      { fieldKey: 'altPhone', label: 'Alternative Contact Number', fieldType: 'text', placeholder: 'Station officer contact' },
      { fieldKey: 'operatingHours', label: 'Operating Hours', fieldType: 'text', placeholder: '24/7' },
      { fieldKey: 'serviceAreas', label: 'Service Coverage Areas', fieldType: 'text', placeholder: 'e.g. Pollachi, Kinathukadavu, Anaimalai', isRequired: true },
      {
        fieldKey: 'rescueServices',
        label: 'Available Fire & Rescue Services',
        fieldType: 'multiselect',
        options: ['Fire Fighting', 'Road Accident Rescue', 'Building Collapse Rescue', 'Water / Flood Rescue', 'Industrial Hazmat', 'Animal Rescue'],
        isRequired: true,
      },
      { fieldKey: 'district', label: 'Location (District, Area & Address)', fieldType: 'location', isRequired: true },
      { fieldKey: 'gpsCoords', label: 'GPS Location (Lat, Lng - optional)', fieldType: 'text', placeholder: 'e.g. 10.6582, 77.0082' },
      { fieldKey: 'registrationDetails', label: 'Official Verification Details (Private)', fieldType: 'text', placeholder: 'TNFRS Station Code / Verification Ref', isRequired: true },
      { fieldKey: 'description', label: 'Station & Equipment Overview', fieldType: 'textarea', placeholder: 'Fire tenders, rescue equipment, and response coverage...', isRequired: true },
      { fieldKey: 'galleryImages', label: 'Station Images (Up to 5)', fieldType: 'image' },
    ],
  },

  // STUDENT PORTFOLIO FORM
  {
    profileType: 'student',
    categoryKey: '_default_student',
    subcategoryKey: null,
    title: 'Student Portfolio Form',
    description: 'Tailored fields for college, polytechnic, and ITI students',
    fields: [
      { fieldKey: 'fullName', label: 'Full Name', fieldType: 'text', placeholder: 'Student full name', isRequired: true },
      { fieldKey: 'profession', label: 'Career / Profession Goal', fieldType: 'text', placeholder: 'e.g. Software Engineer, Data Analyst' },
      { fieldKey: 'collegeName', label: 'College / Institution Name', fieldType: 'text', placeholder: 'e.g. PSG College of Technology', isRequired: true },
      { fieldKey: 'degree', label: 'Degree / Course', fieldType: 'text', placeholder: 'e.g. B.E. / B.Tech / BCA / Diploma', isRequired: true },
      { fieldKey: 'department', label: 'Department', fieldType: 'text', placeholder: 'e.g. Computer Science & Engineering', isRequired: true },
      { fieldKey: 'yearOfStudy', label: 'Year of Study', fieldType: 'dropdown', options: ['1st Year', '2nd Year', '3rd Year', 'Final Year', 'Recent Graduate'], isRequired: true },
      { fieldKey: 'skills', label: 'Technical & Soft Skills', fieldType: 'text', placeholder: 'e.g. Python, React, Communication', isRequired: true },
      { fieldKey: 'projects', label: 'Academic & Personal Projects', fieldType: 'textarea', placeholder: 'Describe your mini/final-year projects...' },
      { fieldKey: 'certifications', label: 'Certifications', fieldType: 'text', placeholder: 'e.g. NPTEL, Coursera, AWS Cloud' },
      { fieldKey: 'achievements', label: 'Achievements & Hackathons', fieldType: 'textarea', placeholder: 'Competitions, awards, or paper presentations...' },
      { fieldKey: 'internshipExperience', label: 'Internship Experience', fieldType: 'textarea', placeholder: 'Company, duration, and role (if any)...' },
      { fieldKey: 'contactNumber', label: 'Contact Number', fieldType: 'text', placeholder: '+91 98765 43210', isRequired: true },
      { fieldKey: 'district', label: 'District & City', fieldType: 'location', isRequired: true },
      { fieldKey: 'description', label: 'Career Objective / Bio', fieldType: 'textarea', placeholder: 'Your learning goals and career aspirations...', isRequired: true },
      { fieldKey: 'socialLinks', label: 'LinkedIn, GitHub & Portfolio Links', fieldType: 'social' },
      { fieldKey: 'projects', label: 'Projects (Up to 5)', fieldType: 'project' },
    ],
  },
];

let seededOnce = false;
let seedingPromise: Promise<void> | null = null;

export async function ensureDynamicFormsSeeded(): Promise<void> {
  if (seededOnce) return;
  if (seedingPromise) return seedingPromise;

  seedingPromise = (async () => {
    // Migrate non-emergency galleryImages fields to projects (up to 5)
    const legacyGalleryFields = await prisma.dynamicFormField.findMany({
      where: {
        fieldKey: 'galleryImages',
        form: {
          profileType: { in: ['business', 'professional', 'student'] },
          categoryKey: { not: 'emergency' },
        },
      },
      select: { id: true, formId: true },
    });
    for (const f of legacyGalleryFields) {
      const hasProjects = await prisma.dynamicFormField.findFirst({
        where: { formId: f.formId, fieldKey: 'projects' },
        select: { id: true },
      });
      if (hasProjects) {
        await prisma.dynamicFormField.delete({ where: { id: f.id } });
      } else {
        await prisma.dynamicFormField.update({
          where: { id: f.id },
          data: {
            fieldKey: 'projects',
            label: 'Projects (Up to 5)',
            fieldType: 'project',
          },
        });
      }
    }

    // Fast-path: skip full 60-query upsert if Education (14 subs), Portfolio (9 cats) & Esports form are already synced
    const [eduSubCount, proCatCount, esportsFormCount] = await Promise.all([
      prisma.dynamicSubcategory.count({
        where: { isActive: true, category: { key: 'education' } },
      }),
      prisma.dynamicCategory.count({
        where: { isActive: true, profileType: 'professional', isCustom: false },
      }),
      prisma.dynamicFormDefinition.count({
        where: { categoryKey: 'esports-players' },
      }),
    ]);
    if (eduSubCount >= 14 && proCatCount >= 9 && esportsFormCount >= 1) {
      seededOnce = true;
      return;
    }

    // Deactivate any demo-only custom categories
    await prisma.dynamicCategory.updateMany({
      where: {
        OR: [
          { key: { startsWith: 'demo-custom-' } },
          { name: { startsWith: 'Demo Custom', mode: 'insensitive' } },
        ],
      },
      data: { isActive: false },
    });

    // Deactivate deprecated built-in business categories (e.g. old top-level transport/travels)
    const activeBusinessKeys = SEED_CATEGORIES.filter((c) => c.profileType === 'business').map(
      (c) => c.key
    );
    await prisma.dynamicCategory.updateMany({
      where: {
        profileType: 'business',
        isCustom: false,
        key: { notIn: activeBusinessKeys },
      },
      data: { isActive: false },
    });

    const catByKey = new Map<string, string>();
    for (const cat of SEED_CATEGORIES) {
      const createdCat = await prisma.dynamicCategory.upsert({
        where: { key: cat.key },
        update: {
          name: cat.name,
          description: cat.description,
          icon: cat.icon,
          sortOrder: cat.sortOrder,
          isActive: true,
        },
        create: {
          key: cat.key,
          profileType: cat.profileType,
          name: cat.name,
          description: cat.description,
          icon: cat.icon,
          sortOrder: cat.sortOrder,
          isCustom: false,
          approvalStatus: 'APPROVED',
        },
      });
      catByKey.set(cat.key, createdCat.id);

      if (cat.subcategories.length > 0) {
        const subKeys = cat.subcategories.map((s) => s.key);
        if (cat.profileType === 'business') {
          await prisma.dynamicSubcategory.updateMany({
            where: {
              categoryId: createdCat.id,
              isCustom: false,
              key: { notIn: subKeys },
            },
            data: { isActive: false },
          });
        }
        for (let i = 0; i < cat.subcategories.length; i++) {
          const sub = cat.subcategories[i];
          await prisma.dynamicSubcategory.upsert({
            where: { categoryId_key: { categoryId: createdCat.id, key: sub.key } },
            update: {
              name: sub.name,
              description: sub.description || null,
              sortOrder: i + 1,
              isActive: true,
            },
            create: {
              categoryId: createdCat.id,
              key: sub.key,
              name: sub.name,
              description: sub.description || null,
              sortOrder: i + 1,
              isCustom: false,
              approvalStatus: 'APPROVED',
            },
          });
        }
      }
    }

    for (const form of SEED_FORMS) {
      let subId: string | null = null;
      if (form.subcategoryKey) {
        const catId = catByKey.get(form.categoryKey);
        if (catId) {
          const sub = await prisma.dynamicSubcategory.findUnique({
            where: { categoryId_key: { categoryId: catId, key: form.subcategoryKey } },
          });
          subId = sub?.id ?? null;
        }
      }

      const existingForm = await prisma.dynamicFormDefinition.findFirst({
        where: {
          profileType: form.profileType,
          categoryKey: form.categoryKey,
          subcategoryKey: form.subcategoryKey,
        },
      });

      if (!existingForm) {
        const createdForm = await prisma.dynamicFormDefinition.create({
          data: {
            profileType: form.profileType,
            categoryKey: form.categoryKey,
            subcategoryKey: form.subcategoryKey,
            subcategoryId: subId,
            title: form.title,
            description: form.description,
          },
        });

        await prisma.dynamicFormField.createMany({
          data: form.fields.map((f, idx) => ({
            formId: createdForm.id,
            fieldKey: f.fieldKey,
            label: f.label,
            fieldType: f.fieldType,
            placeholder: f.placeholder || null,
            optionsJson: f.options ? f.options : undefined,
            isRequired: Boolean(f.isRequired),
            isEnabled: true,
            sortOrder: idx + 1,
          })),
          skipDuplicates: true,
        });
      }
    }

    seededOnce = true;
  })().finally(() => {
    seedingPromise = null;
  });

  return seedingPromise;
}
