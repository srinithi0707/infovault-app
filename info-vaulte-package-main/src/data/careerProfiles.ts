export type CareerCategoryFilter =
  | 'All Professionals'
  | 'IT Professionals'
  | 'Influencers & Digital Marketing'
  | 'YouTubers'
  | 'Instagram Influencers'
  | 'Couples'
  | 'Friends'
  | 'Teams'
  | 'Professionals'
  | 'Companies'
  | 'Sports Players'
  | 'Photography & Video Editing'
  | 'E-sports Players'
  | 'Students & College'
  | 'Family'
  | 'Fitness Persons'
  | 'Other Business Profiles'
  | (string & {});

export type CareerPostType =
  | 'Hiring / Recruitment'
  | 'Job Vacancies'
  | 'Work Required'
  | 'Freelance Opportunities'
  | 'Business Promotions'
  | 'Event Announcements'
  | 'Sports Opportunities'
  | 'Professional Services';

export const CAREER_POST_TYPES: CareerPostType[] = [
  'Hiring / Recruitment',
  'Job Vacancies',
  'Work Required',
  'Freelance Opportunities',
  'Business Promotions',
  'Event Announcements',
  'Sports Opportunities',
  'Professional Services',
];

export interface CareerPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorCategory: string;
  postType: CareerPostType;
  title: string;
  description: string;
  bannerUrl: string;
  requiredSkills: string[];
  salaryOrPayment?: string;
  location: string;
  contactInfo: string;
  deadline?: string;
  createdAt: string;
}

export type MembershipTier =
  | 'none'
  | 'detail_access'
  | 'basic'
  | 'unlimited'
  | 'vip';

export type CareerSortOption =
  | 'Recently Updated'
  | 'Most Relevant'
  | 'Location';

export interface CareerProfilePost {
  id: string;
  imageUrl: string;
  caption: string;
  width?: number;
  height?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface CareerProfile {
  id: string;
  ownerId: string;
  isSample: boolean;
  membershipTier: MembershipTier;
  fullName: string;
  username?: string;
  bio?: string;
  profession: string;
  categoryFilter: CareerCategoryFilter;
  subProfileType?: string;
  shortDescription: string;
  aboutMe: string;
  careerObjective: string;
  age?: number;
  qualification: string;
  collegeOrSchool: string;
  course: string;
  completionYear: string;
  experienceYears: number;
  experienceLabel: string;
  previousCompany: string;
  previousRole: string;
  workDescription: string;
  mainSkills: string[];
  additionalSkills: string[];
  technicalSkills: string[];
  specialization: string;
  expectedSalary?: string;
  preferredLocation: string;
  district: string;
  imageUrl: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  instagram?: string;
  facebook?: string;
  linkedin?: string;
  youtube?: string;
  x?: string;
  telegram?: string;
  website?: string;
  github?: string;
  portfolioUrl?: string;
  resumeFileName?: string;
  resumeUri?: string;
  portfolioMedia?: string[];
  certificates?: string[];
  posts?: CareerProfilePost[];
  customFields?: Record<string, unknown>;
  averageRating?: number;
  reviewCount?: number;
  showContactPublicly: boolean;
  showPhone?: boolean;
  showWhatsapp?: boolean;
  showResumePublicly: boolean;
  updatedAt: string;
}

export interface MembershipPlan {
  id: MembershipTier;
  title: string;
  priceLabel: string;
  validity: string;
  description: string;
}

export const CAREER_CATEGORY_FILTERS: CareerCategoryFilter[] = [
  'All Professionals',
  'IT Professionals',
  'Influencers & Digital Marketing',
  'YouTubers',
  'Instagram Influencers',
  'Couples',
  'Friends',
  'Teams',
  'Professionals',
  'Companies',
  'Sports Players',
  'Photography & Video Editing',
  'E-sports Players',
  'Students & College',
  'Family',
  'Fitness Persons',
  'Lawyer',
  'Other Business Profiles',
];

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'basic',
    title: 'Portfolio Basic',
    priceLabel: '₹100',
    validity: 'One-Time Payment',
    description: 'Create one portfolio/profile with personal info, education & skills.',
  },
  {
    id: 'detail_access',
    title: 'Profile Detail Access',
    priceLabel: '₹100',
    validity: 'Unlocks detailed profile & resume access',
    description: 'View full resume, biodata, and direct contact details.',
  },
  {
    id: 'unlimited',
    title: 'Unlimited Membership',
    priceLabel: '₹400 / year',
    validity: '1 Year from payment',
    description: 'Unlimited profile detail views, resume downloads & inquiries.',
  },
  {
    id: 'vip',
    title: 'Portfolio Pro',
    priceLabel: '₹1,400',
    validity: 'One-Time Payment',
    description:
      'Everything in Basic plus premium portfolio presentation & enhanced visibility.',
  },
];

export const DEFAULT_EBATCH_DEMO_PROFILE: CareerProfile = {
  id: 'demo-ebatch-profile-1',
  ownerId: 'demo-ebatch-owner',
  isSample: true,
  membershipTier: 'vip',
  fullName: 'Aravind Krishnan',
  username: 'aravind_dev',
  bio: 'Demo E-Batch Portfolio Profile • Full-Stack Web & Mobile App Developer',
  profession: 'Full-Stack Software Developer',
  categoryFilter: 'Software Developers',
  shortDescription: 'React Native, Node.js & Cloud Architecture Specialist (Demo Profile)',
  aboutMe:
    'Sample E-Batch portfolio demonstrating verified skills, clean experience timeline, and mobile-first project delivery across Tamil Nadu.',
  careerObjective:
    'Build reliable mobile and web applications for growing local businesses.',
  age: 27,
  qualification: 'B.E. Computer Science & Engineering',
  collegeOrSchool: 'Thiagarajar College of Engineering, Madurai',
  course: 'B.E. CSE',
  completionYear: '2020',
  experienceYears: 5,
  experienceLabel: '5 Years Experience',
  previousCompany: 'Madurai Tech Works',
  previousRole: 'Senior Mobile Engineer',
  workDescription:
    'Designed and shipped React Native apps, REST APIs, and PostgreSQL-backed portals.',
  mainSkills: ['React Native', 'TypeScript', 'Node.js'],
  additionalSkills: ['PostgreSQL', 'UI/UX Design'],
  technicalSkills: ['REST APIs', 'Docker', 'AWS'],
  specialization: 'Cross-Platform Mobile & Backend Systems',
  expectedSalary: '₹65,000 / month',
  preferredLocation: 'Anna Nagar, Madurai',
  district: 'Madurai',
  imageUrl:
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
  phone: '+91 98421 00000',
  whatsapp: '+919842100000',
  linkedin: 'https://linkedin.com',
  showContactPublicly: true,
  showPhone: true,
  showWhatsapp: true,
  showResumePublicly: false,
  updatedAt: '2026-12-01T10:00:00.000Z',
};

export const SAMPLE_CAREER_PROFILES: CareerProfile[] = [
  DEFAULT_EBATCH_DEMO_PROFILE,
  {
    id: 'sample-cp-2',
    ownerId: 'sample-user-2',
    isSample: true,
    membershipTier: 'vip',
    fullName: 'Karthikeyan R',
    profession: 'Senior Electrician',
    categoryFilter: 'Electricians',
    shortDescription: 'Licensed residential & industrial wiring, UPS & panel specialist',
    aboutMe:
      'Certified Class-B wireman with 5+ years handling apartment wiring, 3-phase DB panels, and solar inverter setups.',
    careerObjective:
      'Deliver safe, code-compliant electrical installations across Coimbatore and Tiruppur.',
    age: 29,
    qualification: 'ITI Electrician & Wireman License',
    collegeOrSchool: 'Govt ITI, Coimbatore',
    course: 'Electrician Trade (NCVT)',
    completionYear: '2019',
    experienceYears: 5,
    experienceLabel: '5 Years Experience',
    previousCompany: 'Kovai Power Solutions',
    previousRole: 'Lead Site Electrician',
    workDescription:
      'Handled full apartment block wiring, earthing, DG changeover panels, and fault diagnostics.',
    mainSkills: ['3-Phase Wiring', 'Inverter & UPS', 'MCB Panel'],
    additionalSkills: ['CCTV Cabling', 'Solar Hybrid'],
    technicalSkills: ['Multimeter Diagnostics', 'Load Balancing'],
    specialization: 'Commercial & Residential Electrical Systems',
    expectedSalary: '₹28,000 / month',
    preferredLocation: 'RS Puram, Coimbatore',
    district: 'Coimbatore',
    imageUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    phone: '+91 98430 11922',
    whatsapp: '+919843011922',
    instagram: 'karthik_wireman',
    facebook: 'karthik.electricals',
    linkedin: 'karthikeyan-electrician',
    resumeFileName: 'Karthikeyan_Electrician_Resume.pdf',
    certificates: ['NCVT Wireman Certificate', 'TN Licensing Board Permit'],
    showContactPublicly: false,
    showPhone: false,
    showWhatsapp: false,
    showResumePublicly: true,
    updatedAt: '2026-12-03T10:00:00Z',
  },
  {
    id: 'sample-cp-6',
    ownerId: 'sample-user-6',
    isSample: true,
    membershipTier: 'vip',
    fullName: 'Priya Dharshini S',
    profession: 'Full-Stack Web Developer',
    categoryFilter: 'IT Professionals',
    shortDescription: 'React, TypeScript, Node.js & mobile-responsive web apps',
    aboutMe:
      'Computer Science graduate building fast e-commerce and local business web applications.',
    careerObjective:
      'Join a product-focused engineering team or freelance for Tamil Nadu SMEs.',
    age: 23,
    qualification: 'B.E. Computer Science',
    collegeOrSchool: 'PSG College of Technology',
    course: 'B.E. CSE',
    completionYear: '2025',
    experienceYears: 1,
    experienceLabel: '1 Year Experience',
    previousCompany: 'Kovai Digital Labs',
    previousRole: 'Junior Web Developer',
    workDescription:
      'Built responsive React dashboards, REST APIs, and PostgreSQL integrations.',
    mainSkills: ['React', 'TypeScript', 'Node.js'],
    additionalSkills: ['PostgreSQL', 'Tailwind CSS'],
    technicalSkills: ['Git', 'REST APIs', 'Docker Basics'],
    specialization: 'Frontend & Full-Stack Web Engineering',
    expectedSalary: '₹35,000 / month',
    preferredLocation: 'Peelamedu, Coimbatore',
    district: 'Coimbatore',
    imageUrl:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    phone: '+91 98422 90441',
    whatsapp: '+919842290441',
    instagram: 'priya_dev_tn',
    linkedin: 'priyadharshini-dev',
    resumeFileName: 'Priya_Dharshini_WebDev_CV.pdf',
    certificates: ['AWS Cloud Practitioner', 'Meta React Specialization'],
    showContactPublicly: false,
    showPhone: false,
    showWhatsapp: false,
    showResumePublicly: true,
    updatedAt: '2026-12-03T09:30:00Z',
  },
  {
    id: 'sample-cp-1',
    ownerId: 'sample-user-1',
    isSample: true,
    membershipTier: 'basic',
    fullName: 'Senthil Murugan K',
    profession: 'Home & Commercial Painter',
    categoryFilter: 'Painters',
    shortDescription: 'Interior texture, waterproofing & exterior weathercoat expert',
    aboutMe:
      'Experienced residential and commercial painter trained in Asian Paints & Berger texture finishes.',
    careerObjective:
      'Provide clean, dust-free, and durable painting services on schedule.',
    qualification: '10th Pass + Asian Paints Certified',
    collegeOrSchool: 'Govt High School, Salem',
    course: 'Surface Finishing & Waterproofing',
    completionYear: '2020',
    experienceYears: 3,
    experienceLabel: '3 Years Experience',
    previousCompany: 'ColorCraft Contractors',
    previousRole: 'Senior Painter',
    workDescription:
      'Completed 40+ villa and apartment painting projects with putty, primer, and royal emulsion.',
    mainSkills: ['Wall Putty', 'Texture Paint', 'Waterproofing'],
    additionalSkills: ['Wood Polish', 'Stencil Art'],
    technicalSkills: ['Airless Spray', 'Moisture Meter'],
    specialization: 'Interior & Exterior Architectural Painting',
    expectedSalary: '₹22,000 / month',
    preferredLocation: 'Fairlands, Salem',
    district: 'Salem',
    imageUrl:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
    phone: '+91 94432 67890',
    whatsapp: '+919443267890',
    facebook: 'senthilpaintersalem',
    resumeFileName: 'Senthil_Painter_Biodata.pdf',
    showContactPublicly: false,
    showResumePublicly: false,
    updatedAt: '2026-12-02T16:00:00Z',
  },
  {
    id: 'sample-cp-3',
    ownerId: 'sample-user-3',
    isSample: true,
    membershipTier: 'basic',
    fullName: 'Vigneshwaran P',
    profession: 'Modular Carpenter',
    categoryFilter: 'Carpenters',
    shortDescription: 'Teakwood doors, modular kitchens & wardrobe specialist',
    aboutMe:
      'Skilled woodworker crafting custom wardrobes, kitchen cabinets, and teak main doors.',
    careerObjective:
      'Deliver precision joinery and modern modular interiors across Tiruppur & Coimbatore.',
    qualification: 'ITI Carpentry',
    collegeOrSchool: 'Govt ITI, Tiruppur',
    course: 'Carpentry & Woodwork',
    completionYear: '2020',
    experienceYears: 4,
    experienceLabel: '4 Years Experience',
    previousCompany: 'Kovai Woodcraft Studio',
    previousRole: 'Modular Carpenter',
    workDescription:
      'Installed soft-close hinges, sliding wardrobes, and custom teakwood frames.',
    mainSkills: ['Modular Kitchen', 'Wardrobes', 'Door Fitting'],
    additionalSkills: ['Laminate Pressing', 'Lock Repair'],
    technicalSkills: ['CNC Edge Banding', 'Laser Alignment'],
    specialization: 'Modular Furniture & Teak Joinery',
    expectedSalary: '₹26,000 / month',
    preferredLocation: 'Avinashi Road, Tiruppur',
    district: 'Tiruppur',
    imageUrl:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    phone: '+91 99445 31209',
    whatsapp: '+919944531209',
    instagram: 'vignesh_woodcraft',
    showContactPublicly: false,
    showPhone: false,
    showWhatsapp: false,
    showResumePublicly: true,
    updatedAt: '2026-12-02T11:20:00Z',
  },
  {
    id: 'sample-cp-4',
    ownerId: 'sample-user-4',
    isSample: true,
    membershipTier: 'basic',
    fullName: 'Muthukumar S',
    profession: 'Heavy Vehicle Driver',
    categoryFilter: 'Drivers',
    shortDescription: 'HMV badge holder for tourist coaches, trucks & logistics',
    aboutMe:
      'Accident-free heavy vehicle driver with 6 years of highway experience across South India.',
    careerObjective:
      'Serve reputed travels or logistics companies with safe and punctual driving.',
    qualification: '12th Pass • HMV & Transport Badge',
    collegeOrSchool: 'St. Joseph HSS, Madurai',
    course: 'Defensive Heavy Driving',
    completionYear: '2018',
    experienceYears: 6,
    experienceLabel: '6 Years Experience',
    previousCompany: 'Southern Express Logistics',
    previousRole: 'Senior Fleet Driver',
    workDescription:
      'Operated 12-wheeler cargo trucks and 45-seater AC coaches across TN, KL, and KA.',
    mainSkills: ['HMV License', 'Highway Routes', 'Night Driving'],
    additionalSkills: ['GPS Navigation', 'Basic Diesel Check'],
    technicalSkills: ['Air Brake Systems', 'Logbook Compliance'],
    specialization: 'Long-Haul Goods & Tourist Coach Driving',
    expectedSalary: '₹30,000 / month',
    preferredLocation: 'Mattuthavani, Madurai',
    district: 'Madurai',
    imageUrl:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    phone: '+91 98421 44556',
    whatsapp: '+919842144556',
    facebook: 'muthukumar.driver',
    showContactPublicly: false,
    showPhone: false,
    showWhatsapp: false,
    showResumePublicly: true,
    updatedAt: '2026-12-01T14:00:00Z',
  },
  {
    id: 'sample-cp-5',
    ownerId: 'sample-user-5',
    isSample: true,
    membershipTier: 'basic',
    fullName: 'Deepak Raj M',
    profession: 'Computer Operator',
    categoryFilter: 'IT Professionals',
    shortDescription: 'Tally Prime, MS Office, Tamil/English typing & billing',
    aboutMe:
      'Fast and accurate data entry, GST billing, and office documentation specialist.',
    careerObjective:
      'Support retail stores, clinics, or offices with reliable back-office operations.',
    qualification: 'B.Com (CA) + PGDCA',
    collegeOrSchool: 'Bharathiar University',
    course: 'Commerce with Computer Applications',
    completionYear: '2023',
    experienceYears: 2,
    experienceLabel: '2 Years Experience',
    previousCompany: 'Sri Lakshmi Traders',
    previousRole: 'Billing & Tally Operator',
    workDescription:
      'Managed daily GST invoices, inventory sheets, and e-Way bills.',
    mainSkills: ['Tally Prime', 'MS Excel', 'GST Billing'],
    additionalSkills: ['Tamil Typing', 'Email Support'],
    technicalSkills: ['e-Way Bill Portal', 'VLOOKUP & Pivot'],
    specialization: 'Office Administration & Accounting Software',
    expectedSalary: '₹18,000 / month',
    preferredLocation: 'Thillai Nagar, Tiruchirappalli',
    district: 'Tiruchirappalli',
    imageUrl:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
    phone: '+91 97890 55432',
    linkedin: 'deepakraj-office',
    resumeFileName: 'Deepak_ComputerOperator_CV.pdf',
    showContactPublicly: false,
    showPhone: false,
    showWhatsapp: false,
    showResumePublicly: true,
    updatedAt: '2026-12-01T09:15:00Z',
  },
  {
    id: 'sample-cp-7',
    ownerId: 'sample-user-7',
    isSample: true,
    membershipTier: 'basic',
    fullName: 'Arjun Krishna V',
    profession: 'Graphic Designer',
    categoryFilter: 'Designers',
    shortDescription: 'Brand logos, social media creatives, flyers & packaging',
    aboutMe:
      'Creative visual designer helping local brands, boutiques, and restaurants stand out.',
    careerObjective:
      'Craft clean visual identities and high-converting digital marketing designs.',
    qualification: 'B.Sc. Visual Communication',
    collegeOrSchool: 'Loyola College, Chennai',
    course: 'Visual Communication',
    completionYear: '2022',
    experienceYears: 3,
    experienceLabel: '3 Years Experience',
    previousCompany: 'Madras Pixel Studio',
    previousRole: 'Graphic Designer',
    workDescription:
      'Designed 100+ brand kits, product packaging, and Instagram campaign creatives.',
    mainSkills: ['Photoshop', 'Illustrator', 'Figma'],
    additionalSkills: ['Canva Pro', 'Print Layout'],
    technicalSkills: ['Color Grading', 'Typography'],
    specialization: 'Branding & Social Media Design',
    expectedSalary: '₹30,000 / month',
    preferredLocation: 'T. Nagar, Chennai',
    district: 'Chennai',
    imageUrl:
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80',
    phone: '+91 98401 77881',
    whatsapp: '+919840177881',
    instagram: 'arjun_visuals',
    linkedin: 'arjunkrishna-design',
    resumeFileName: 'Arjun_GraphicDesigner_Portfolio.pdf',
    showContactPublicly: false,
    showPhone: false,
    showWhatsapp: false,
    showResumePublicly: true,
    updatedAt: '2026-11-30T18:00:00Z',
  },
  {
    id: 'sample-cp-8',
    ownerId: 'sample-user-8',
    isSample: true,
    membershipTier: 'basic',
    fullName: 'Suresh Babu N',
    profession: 'AC & Fridge Technician',
    categoryFilter: 'Mechanics',
    shortDescription: 'Inverter split AC, PCB repair, gas refill & chiller service',
    aboutMe:
      'Factory-trained HVAC technician servicing all major split, cassette, and commercial ACs.',
    careerObjective:
      'Provide fast, reliable cooling system repairs for homes and offices.',
    qualification: 'ITI Refrigeration & Air Conditioning',
    collegeOrSchool: 'Govt ITI, Guindy, Chennai',
    course: 'RAC Mechanic',
    completionYear: '2021',
    experienceYears: 4,
    experienceLabel: '4 Years Experience',
    previousCompany: 'CoolTech AC Care',
    previousRole: 'Senior HVAC Technician',
    workDescription:
      'Handled R32/R410A gas charging, copper piping, and inverter PCB troubleshooting.',
    mainSkills: ['Split AC Service', 'Gas Refilling', 'PCB Repair'],
    additionalSkills: ['Fridge Repair', 'Washing Machine'],
    technicalSkills: ['Vacuum Pump Testing', 'Brazing'],
    specialization: 'Inverter HVAC & Domestic Refrigeration',
    expectedSalary: '₹25,000 / month',
    preferredLocation: 'Velachery, Chennai',
    district: 'Chennai',
    imageUrl:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
    phone: '+91 98409 33221',
    whatsapp: '+919840933221',
    facebook: 'sureshacservice',
    showContactPublicly: false,
    showPhone: false,
    showWhatsapp: false,
    showResumePublicly: true,
    updatedAt: '2026-11-29T12:00:00Z',
  },
];
