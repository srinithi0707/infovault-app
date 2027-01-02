export type GovIconKey =
  | 'landmark'
  | 'building-2'
  | 'file-text'
  | 'shield'
  | 'flame'
  | 'mail'
  | 'car'
  | 'zap'
  | 'droplets'
  | 'shopping-basket'
  | 'briefcase'
  | 'sprout'
  | 'stethoscope'
  | 'hospital'
  | 'school'
  | 'graduation-cap'
  | 'scale'
  | 'wallet'
  | 'id-card'
  | 'credit-card'
  | 'vote'
  | 'plane'
  | 'baby'
  | 'scroll-text'
  | 'map-pin'
  | 'bus'
  | 'train-front'
  | 'ticket'
  | 'clock'
  | 'megaphone'
  | 'award'
  | 'factory';

export interface GovOfficeCategory {
  id: string;
  name: string;
  icon: GovIconKey;
}

export interface GovOfficeItem {
  id: string;
  categoryName: string;
  name: string;
  department: string;
  address: string;
  district: string;
  phone?: string;
  workingHours: string;
  officialWebsite: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  verified: boolean;
  lastUpdated: string;
}

export interface GovApplicationItem {
  id: string;
  name: string;
  icon: GovIconKey;
  department: string;
  shortExplanation: string;
  eligibility: string[];
  requiredDocuments: string[];
  procedure: string[];
  officialUrl: string;
  instructions: string;
  lastUpdated: string;
}

export type GovAnnouncementScope = 'Tamil Nadu' | 'Central Government';

export interface GovAnnouncementItem {
  id: string;
  scope: GovAnnouncementScope;
  category: string;
  title: string;
  department: string;
  district: string;
  publishedDate: string;
  lastUpdated: string;
  shortDescription: string;
  fullDescription: string;
  officialSourceName: string;
  officialUrl: string;
}

export interface GovTransportCategory {
  id: string;
  mode: 'bus' | 'train';
  name: string;
  icon: GovIconKey;
  externalUrl?: string;
}

export interface BusTimetableRecord {
  id: string;
  serviceName: string;
  busType: 'Government Bus' | 'Express Bus' | 'Ordinary Bus' | 'AC Bus';
  from: string;
  to: string;
  district: string;
  departureTime: string;
  arrivalTime?: string;
  route: string;
  fare?: string;
  busStand: string;
  officialSource: string;
  lastUpdated: string;
}

export interface TrainTimetableRecord {
  id: string;
  trainNumber: string;
  trainName: string;
  fromStation: string;
  toStation: string;
  district: string;
  departure: string;
  arrival: string;
  duration: string;
  officialBookingUrl: string;
  liveStatusUrl: string;
  lastUpdated: string;
}

export const GOV_OFFICE_CATEGORIES: GovOfficeCategory[] = [
  { id: 'go-1', name: 'District Collector Office', icon: 'landmark' },
  { id: 'go-2', name: 'Taluk Office', icon: 'building-2' },
  { id: 'go-3', name: 'VAO Office', icon: 'file-text' },
  { id: 'go-4', name: 'RDO Office', icon: 'building-2' },
  { id: 'go-5', name: 'Municipality', icon: 'building-2' },
  { id: 'go-6', name: 'Corporation', icon: 'landmark' },
  { id: 'go-7', name: 'Panchayat Office', icon: 'building-2' },
  { id: 'go-8', name: 'Police Station', icon: 'shield' },
  { id: 'go-9', name: 'Fire & Rescue', icon: 'flame' },
  { id: 'go-10', name: 'Post Office', icon: 'mail' },
  { id: 'go-11', name: 'Sub-Registrar Office', icon: 'scroll-text' },
  { id: 'go-12', name: 'RTO Office', icon: 'car' },
  { id: 'go-13', name: 'EB Office', icon: 'zap' },
  { id: 'go-14', name: 'Water Supply Office', icon: 'droplets' },
  { id: 'go-15', name: 'Public Distribution / Ration Office', icon: 'shopping-basket' },
  { id: 'go-16', name: 'Employment Office', icon: 'briefcase' },
  { id: 'go-17', name: 'Agriculture Office', icon: 'sprout' },
  { id: 'go-18', name: 'Veterinary Hospital', icon: 'stethoscope' },
  { id: 'go-19', name: 'Government Hospital', icon: 'hospital' },
  { id: 'go-20', name: 'Government School', icon: 'school' },
  { id: 'go-21', name: 'Government College', icon: 'graduation-cap' },
  { id: 'go-22', name: 'Court', icon: 'scale' },
  { id: 'go-23', name: 'Treasury Office', icon: 'wallet' },
  { id: 'go-24', name: 'Other Government Offices', icon: 'landmark' },
];

export const GOV_OFFICES: GovOfficeItem[] = [
  {
    id: 'office-1',
    categoryName: 'District Collector Office',
    name: 'Coimbatore District Collectorate',
    department: 'Revenue & Disaster Management Dept, Govt of TN',
    address: 'State Bank Road, Gopalapuram, Coimbatore 641018',
    district: 'Coimbatore',
    phone: '0422 230 1114',
    workingHours: 'Mon–Fri • 10:00 AM – 5:45 PM',
    officialWebsite: 'https://coimbatore.nic.in',
    latitude: 11.0005,
    longitude: 76.9681,
    imageUrl:
      'https://images.unsplash.com/photo-1555848962-6e79363ec58f?auto=format&fit=crop&w=500&q=80',
    verified: true,
    lastUpdated: '2026-11-28',
  },
  {
    id: 'office-2',
    categoryName: 'District Collector Office',
    name: 'Chennai District Collectorate (Singaravelar Maaligai)',
    department: 'Revenue Administration, Govt of TN',
    address: '62 Rajaji Salai, George Town, Chennai 600001',
    district: 'Chennai',
    phone: '044 2522 8025',
    workingHours: 'Mon–Fri • 10:00 AM – 5:45 PM',
    officialWebsite: 'https://chennai.nic.in',
    latitude: 13.0914,
    longitude: 80.2899,
    imageUrl:
      'https://images.unsplash.com/photo-1555848962-6e79363ec58f?auto=format&fit=crop&w=500&q=80',
    verified: true,
    lastUpdated: '2026-11-28',
  },
  {
    id: 'office-3',
    categoryName: 'Taluk Office',
    name: 'Coimbatore North Taluk Office',
    department: 'Revenue Department, Govt of TN',
    address: 'Balasundaram Road, ATT Colony, Coimbatore 641018',
    district: 'Coimbatore',
    phone: '0422 224 2210',
    workingHours: 'Mon–Fri • 10:00 AM – 5:45 PM',
    officialWebsite: 'https://coimbatore.nic.in',
    latitude: 11.0092,
    longitude: 76.9742,
    imageUrl:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=500&q=80',
    verified: true,
    lastUpdated: '2026-11-25',
  },
  {
    id: 'office-4',
    categoryName: 'RTO Office',
    name: 'TN-38 Coimbatore North RTO Office',
    department: 'Transport Department, Govt of TN',
    address: 'Mettupalayam Road, Thudiyalur, Coimbatore 641034',
    district: 'Coimbatore',
    phone: '0422 264 2580',
    workingHours: 'Mon–Fri • 10:00 AM – 5:45 PM',
    officialWebsite: 'https://tnsta.gov.in',
    latitude: 11.0785,
    longitude: 76.9421,
    imageUrl:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=500&q=80',
    verified: true,
    lastUpdated: '2026-11-26',
  },
  {
    id: 'office-5',
    categoryName: 'EB Office',
    name: 'TANGEDCO Tatabad Circle Office',
    department: 'Tamil Nadu Generation & Distribution Corp.',
    address: 'Power House Road, Tatabad, Coimbatore 641012',
    district: 'Coimbatore',
    phone: '94987 94987',
    workingHours: 'Mon–Sat • 9:00 AM – 5:00 PM (24x7 Fault Desk)',
    officialWebsite: 'https://www.tangedco.gov.in',
    latitude: 11.0211,
    longitude: 76.9602,
    imageUrl:
      'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=500&q=80',
    verified: true,
    lastUpdated: '2026-11-27',
  },
  {
    id: 'office-6',
    categoryName: 'Government Hospital',
    name: 'Coimbatore Medical College Hospital (CMCH)',
    department: 'Health & Family Welfare Dept, Govt of TN',
    address: 'Trichy Road, Gopalapuram, Coimbatore 641018',
    district: 'Coimbatore',
    phone: '0422 230 1393',
    workingHours: 'Open 24 Hours (OPD: 7:30 AM – 12:00 PM)',
    officialWebsite: 'https://www.tnhealth.tn.gov.in',
    latitude: 10.9963,
    longitude: 76.9701,
    imageUrl:
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=500&q=80',
    verified: true,
    lastUpdated: '2026-11-29',
  },
];

export const GOV_APPLICATIONS: GovApplicationItem[] = [
  {
    id: 'app-1',
    name: 'Aadhaar Services',
    icon: 'id-card',
    department: 'UIDAI — Government of India',
    shortExplanation: 'Update address, download e-Aadhaar, check PVC card & enrolment status.',
    eligibility: ['Indian residents with valid enrolment ID or Aadhaar number'],
    requiredDocuments: ['Proof of Identity (POI)', 'Proof of Address (POA)'],
    procedure: [
      'Visit official myAadhaar portal',
      'Authenticate on uidai.gov.in directly',
      'Upload supporting POA/POI documents and track SRN',
    ],
    officialUrl: 'https://myaadhaar.uidai.gov.in',
    instructions: 'Never share Aadhaar OTP or biometrics outside the official UIDAI portal.',
    lastUpdated: '2026-11-30',
  },
  {
    id: 'app-2',
    name: 'PAN Card Services',
    icon: 'credit-card',
    department: 'Income Tax Department, Govt of India',
    shortExplanation: 'Apply for new PAN, reprint, or PAN-Aadhaar linking via official portals.',
    eligibility: ['Individuals, HUFs, and registered businesses'],
    requiredDocuments: ['Aadhaar Card', 'Passport-size Photo', 'Date of Birth Proof'],
    procedure: [
      'Open official Protean (NSDL) or UTIITSL portal',
      'Fill Form 49A and verify via official e-KYC',
      'Pay prescribed fee and download e-PAN',
    ],
    officialUrl: 'https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html',
    instructions: 'Use only official Income Tax / Protean / UTIITSL links.',
    lastUpdated: '2026-11-28',
  },
  {
    id: 'app-3',
    name: 'Voter ID Services',
    icon: 'vote',
    department: 'Election Commission of India',
    shortExplanation: 'New voter registration (Form 6), correction, and e-EPIC download.',
    eligibility: ['Indian citizens aged 18 years and above'],
    requiredDocuments: ['Age Proof', 'Address Proof', 'Passport Photo'],
    procedure: [
      'Visit voters.eci.gov.in',
      'Submit Form 6 / Form 8 online',
      'Track BLO verification status',
    ],
    officialUrl: 'https://voters.eci.gov.in',
    instructions: 'Registration is free on the official ECI portal.',
    lastUpdated: '2026-11-25',
  },
  {
    id: 'app-4',
    name: 'Driving Licence',
    icon: 'car',
    department: 'Ministry of Road Transport & Highways / TNSTA',
    shortExplanation: 'Learner Licence (LLR), Driving Licence renewal, and slot booking.',
    eligibility: ['Age 18+ for geared vehicles (16+ for 50cc non-geared)'],
    requiredDocuments: ['Aadhaar / Address Proof', 'Age Proof', 'Form 1A Medical (if 40+)'],
    procedure: [
      'Open Parivahan Sarathi portal and select Tamil Nadu',
      'Apply for LLR / DL and book RTO slot',
      'Appear at jurisdictional RTO for test',
    ],
    officialUrl: 'https://sarathi.parivahan.gov.in',
    instructions: 'Carry original documents during RTO verification.',
    lastUpdated: '2026-11-29',
  },
  {
    id: 'app-5',
    name: 'Vehicle Registration',
    icon: 'car',
    department: 'Parivahan Sewa / TN Transport Dept',
    shortExplanation: 'RC status, ownership transfer, hypothecation & fitness services.',
    eligibility: ['Registered vehicle owners in Tamil Nadu'],
    requiredDocuments: ['RC Book', 'Insurance', 'PUC Certificate', 'Form 29/30'],
    procedure: [
      'Visit Vahan Citizen Services',
      'Select Tamil Nadu and your RTO',
      'Submit application and schedule RTO inspection',
    ],
    officialUrl: 'https://vahan.parivahan.gov.in',
    instructions: 'Ensure active vehicle insurance and PUC before applying.',
    lastUpdated: '2026-11-24',
  },
  {
    id: 'app-6',
    name: 'Passport Services',
    icon: 'plane',
    department: 'Ministry of External Affairs, Govt of India',
    shortExplanation: 'Fresh passport, renewal, PCC & PSK appointment booking.',
    eligibility: ['Indian citizens'],
    requiredDocuments: ['Aadhaar / Voter ID', 'Birth Proof', 'Address Proof'],
    procedure: [
      'Register on Passport Seva official portal',
      'Fill form, pay fee, and book PSK/POPSK slot',
      'Visit PSK with original documents',
    ],
    officialUrl: 'https://www.passportindia.gov.in',
    instructions: 'Beware of unofficial third-party websites charging extra fees.',
    lastUpdated: '2026-11-27',
  },
  {
    id: 'app-7',
    name: 'Ration Card',
    icon: 'shopping-basket',
    department: 'Civil Supplies & Consumer Protection Dept, TN',
    shortExplanation: 'New Smart Ration Card, member addition/removal & address change.',
    eligibility: ['Permanent residents of Tamil Nadu'],
    requiredDocuments: ['Aadhaar of family members', 'Address Proof', 'Gas connection bill'],
    procedure: [
      'Visit TNPDS official portal',
      'Choose Smart Card Services and submit details',
      'Track verification by Taluk Supply Officer',
    ],
    officialUrl: 'https://www.tnpds.gov.in',
    instructions: 'All family members should have Aadhaar linked for e-KYC.',
    lastUpdated: '2026-11-29',
  },
  {
    id: 'app-8',
    name: 'Birth Certificate',
    icon: 'baby',
    department: 'Directorate of Public Health / Municipality, TN',
    shortExplanation: 'Search & download digitally signed Tamil Nadu Birth Certificate.',
    eligibility: ['Births registered in Tamil Nadu Corporations/Municipalities/Panchayats'],
    requiredDocuments: ['Hospital Birth Record / Registration Number'],
    procedure: [
      'Open CRSTN official portal',
      'Select Birth Certificate and enter registration details',
      'Download QR-verified PDF',
    ],
    officialUrl: 'https://www.crstn.org',
    instructions: 'Verify hospital registration within 21 days of birth.',
    lastUpdated: '2026-11-20',
  },
  {
    id: 'app-9',
    name: 'Death Certificate',
    icon: 'scroll-text',
    department: 'Civil Registration System, Govt of TN',
    shortExplanation: 'Download official digitally signed Death Certificate.',
    eligibility: ['Deaths registered within Tamil Nadu local bodies'],
    requiredDocuments: ['Medical Cause of Death / Registration Number'],
    procedure: [
      'Visit crstn.org',
      'Enter district, local body, and date of death',
      'Download signed certificate',
    ],
    officialUrl: 'https://www.crstn.org',
    instructions: 'Contact local Registrar office for delayed registrations.',
    lastUpdated: '2026-11-20',
  },
  {
    id: 'app-10',
    name: 'Community Certificate',
    icon: 'file-text',
    department: 'Revenue Department (TN e-Sevai)',
    shortExplanation: 'Apply for TN Community Certificate through e-Sevai / CSC.',
    eligibility: ['Residents of Tamil Nadu'],
    requiredDocuments: ['Photo', 'Address Proof', 'Parents Community Certificate'],
    procedure: [
      'Visit Tamil Nadu e-Sevai portal or nearest e-Sevai center',
      'Submit REV-101 Community Certificate application',
      'Download digitally signed certificate after VAO/RI/Tahsildar approval',
    ],
    officialUrl: 'https://www.tnesevai.tn.gov.in',
    instructions: 'Keep self-attested copies ready for VAO field verification.',
    lastUpdated: '2026-11-28',
  },
  {
    id: 'app-11',
    name: 'Income Certificate',
    icon: 'wallet',
    department: 'Revenue Department (TN e-Sevai)',
    shortExplanation: 'Official annual family income certificate for education & schemes.',
    eligibility: ['Residents of Tamil Nadu'],
    requiredDocuments: ['Aadhaar', 'Ration Card', 'Salary / Income Self-Declaration'],
    procedure: [
      'Apply via tnesevai.tn.gov.in (REV-103)',
      'Upload income declaration and address proof',
      'Download after Tahsildar approval',
    ],
    officialUrl: 'https://www.tnesevai.tn.gov.in',
    instructions: 'Valid for 1 year from date of issue.',
    lastUpdated: '2026-11-28',
  },
  {
    id: 'app-12',
    name: 'Nativity Certificate',
    icon: 'map-pin',
    department: 'Revenue Department (TN e-Sevai)',
    shortExplanation: 'Proof of Tamil Nadu nativity for college admissions & jobs.',
    eligibility: ['Individuals born or residing continuously in TN for 5+ years'],
    requiredDocuments: ['Birth Certificate / School TC', 'Ration Card', 'Aadhaar'],
    procedure: [
      'Submit REV-102 application on TN e-Sevai',
      'Complete VAO/RI verification',
      'Download digitally signed PDF',
    ],
    officialUrl: 'https://www.tnesevai.tn.gov.in',
    instructions: 'Attach continuous residence proof for the last 5 years.',
    lastUpdated: '2026-11-28',
  },
  {
    id: 'app-13',
    name: 'First Graduate Certificate',
    icon: 'graduation-cap',
    department: 'Revenue Department (TN e-Sevai)',
    shortExplanation: 'Certificate for first-generation college graduates in a family.',
    eligibility: ['No other sibling or parent has completed a degree'],
    requiredDocuments: ['Self & Sibling Educational Records', 'Ration Card', 'Affidavit'],
    procedure: [
      'Apply via TN e-Sevai (REV-104)',
      'Upload family educational declarations',
      'Download after Tahsildar verification',
    ],
    officialUrl: 'https://www.tnesevai.tn.gov.in',
    instructions: 'Required during TNEA / Tamil Nadu college counseling.',
    lastUpdated: '2026-11-28',
  },
  {
    id: 'app-14',
    name: 'E-Sevai Services',
    icon: 'landmark',
    department: 'Tamil Nadu e-Governance Agency (TNeGA)',
    shortExplanation: 'Unified portal for 60+ Tamil Nadu revenue & welfare certificates.',
    eligibility: ['All Tamil Nadu citizens'],
    requiredDocuments: ['Aadhaar / Mobile Number', 'Service-specific documents'],
    procedure: [
      'Visit tnesevai.tn.gov.in or nearest CSC / e-Sevai kiosk',
      'Select required certificate service',
      'Track application number online',
    ],
    officialUrl: 'https://www.tnesevai.tn.gov.in',
    instructions: 'StoreMate never collects e-Sevai passwords or OTPs.',
    lastUpdated: '2026-11-30',
  },
  {
    id: 'app-15',
    name: 'Land Records',
    icon: 'map-pin',
    department: 'Directorate of Survey & Settlement, TN',
    shortExplanation: 'View A-Register, FMB sketch & town survey land extracts.',
    eligibility: ['Public land record enquiry'],
    requiredDocuments: ['District, Taluk, Village & Survey Number'],
    procedure: [
      'Open eservices.tn.gov.in',
      'Select District, Taluk, Village & Survey/Sub-division No.',
      'View verified online extract',
    ],
    officialUrl: 'https://eservices.tn.gov.in',
    instructions: 'Free online verification on Tamil Nilam portal.',
    lastUpdated: '2026-11-26',
  },
  {
    id: 'app-16',
    name: 'Patta / Chitta',
    icon: 'file-text',
    department: 'Tamil Nilam — Revenue Dept, TN',
    shortExplanation: 'Verify Patta & Chitta extract and Patta transfer status.',
    eligibility: ['Landowners & buyers in Tamil Nadu'],
    requiredDocuments: ['Patta Number or Survey Number'],
    procedure: [
      'Visit eservices.tn.gov.in',
      'Choose View Patta & FMB / Chitta Extract',
      'Enter Survey No. and verify QR code',
    ],
    officialUrl: 'https://eservices.tn.gov.in',
    instructions: 'Always verify Patta QR authenticity before property purchase.',
    lastUpdated: '2026-11-26',
  },
  {
    id: 'app-17',
    name: 'Encumbrance Certificate',
    icon: 'scroll-text',
    department: 'Registration Department, Govt of TN (TNREGINET)',
    shortExplanation: 'Search and download Encumbrance Certificate (EC) & guideline value.',
    eligibility: ['Property buyers, sellers & banks'],
    requiredDocuments: ['Sub-Registrar Office, Village, Survey No. & Period'],
    procedure: [
      'Open tnreginet.gov.in',
      'Use E-Services → Encumbrance Certificate → View EC',
      'Download official PDF',
    ],
    officialUrl: 'https://tnreginet.gov.in',
    instructions: 'Check EC for at least 13–30 years before property registration.',
    lastUpdated: '2026-11-27',
  },
  {
    id: 'app-18',
    name: 'Pension Applications',
    icon: 'wallet',
    department: 'Social Welfare & Revenue Dept, TN',
    shortExplanation: 'Old Age Pension (OAP), Widow, Differently Abled & Destitute pensions.',
    eligibility: ['Eligible senior citizens / beneficiaries as per TN norms'],
    requiredDocuments: ['Aadhaar', 'Bank Passbook', 'Age / Income Certificate'],
    procedure: [
      'Apply via TN e-Sevai or Taluk Social Security Scheme office',
      'Complete VAO/RI verification',
      'Track DBT bank credit status',
    ],
    officialUrl: 'https://www.tnesevai.tn.gov.in',
    instructions: 'Ensure bank account is Aadhaar-seeded for DBT.',
    lastUpdated: '2026-11-22',
  },
  {
    id: 'app-19',
    name: 'Scholarship Applications',
    icon: 'award',
    department: 'National Scholarship Portal / TN Adi Dravidar & BC Welfare',
    shortExplanation: 'Central & State post-matric, Pudhumai Penn & Tamil Pudhalvan schemes.',
    eligibility: ['School & college students meeting income/merit criteria'],
    requiredDocuments: ['Bonafide Certificate', 'Income & Community Cert', 'Bank Passbook'],
    procedure: [
      'Visit scholarships.gov.in (NSP) or TN UMIS portal',
      'Complete OTR registration and institution verification',
      'Track sanction status online',
    ],
    officialUrl: 'https://scholarships.gov.in',
    instructions: 'Submit before academic deadline via your college nodal officer.',
    lastUpdated: '2026-11-29',
  },
  {
    id: 'app-20',
    name: 'Employment Registration',
    icon: 'briefcase',
    department: 'Dept of Employment & Training, Govt of TN',
    shortExplanation: 'Register educational qualifications & renew Employment Exchange card.',
    eligibility: ['Job seekers residing in Tamil Nadu'],
    requiredDocuments: ['10th/12th/Degree Marksheets', 'Community Cert', 'Aadhaar'],
    procedure: [
      'Visit tnvelaivaaippu.gov.in',
      'Register new candidate or renew existing seniority',
      'Print registration slip',
    ],
    officialUrl: 'https://tnvelaivaaippu.gov.in',
    instructions: 'Renew registration every 3 years to maintain seniority.',
    lastUpdated: '2026-11-25',
  },
  {
    id: 'app-21',
    name: 'Government Job Applications',
    icon: 'briefcase',
    department: 'TNPSC / TRB / TNUSRB',
    shortExplanation: 'Official portal for TNPSC Group I, II, IV, VAO & govt recruitments.',
    eligibility: ['As per specific notification age & educational criteria'],
    requiredDocuments: ['OTR ID', 'Educational Certificates', 'PSTM / Community Cert'],
    procedure: [
      'Visit tnpsc.gov.in',
      'Complete One-Time Registration (OTR)',
      'Apply for active notifications and download hall ticket',
    ],
    officialUrl: 'https://www.tnpsc.gov.in',
    instructions: 'Read official notification PDF carefully before applying.',
    lastUpdated: '2026-11-30',
  },
  {
    id: 'app-22',
    name: 'Farmer Services',
    icon: 'sprout',
    department: 'Dept of Agriculture & Farmers Welfare, TN',
    shortExplanation: 'Uzhavan app services, PM-KISAN, crop insurance & subsidy schemes.',
    eligibility: ['Registered farmers in Tamil Nadu'],
    requiredDocuments: ['Patta / Chitta', 'Aadhaar', 'Bank Passbook'],
    procedure: [
      'Visit tnagrisnet.tn.gov.in or GRAINS portal',
      'Register farmer ID with Block Agriculture Office',
      'Apply for seeds, drip irrigation, or crop insurance',
    ],
    officialUrl: 'https://www.tnagrisnet.tn.gov.in',
    instructions: 'Contact your local Assistant Director of Agriculture for field verification.',
    lastUpdated: '2026-11-24',
  },
  {
    id: 'app-23',
    name: 'MSME Registration',
    icon: 'factory',
    department: 'Ministry of MSME, Govt of India',
    shortExplanation: 'Free Udyam Registration for micro, small & medium enterprises.',
    eligibility: ['Manufacturing and service enterprises in India'],
    requiredDocuments: ['Aadhaar', 'PAN', 'Bank Account & GST (if applicable)'],
    procedure: [
      'Visit udyamregistration.gov.in',
      'Verify Aadhaar & PAN details',
      'Download Udyam Registration Certificate immediately',
    ],
    officialUrl: 'https://udyamregistration.gov.in',
    instructions: 'Udyam Registration is 100% free on the official portal.',
    lastUpdated: '2026-11-28',
  },
  {
    id: 'app-24',
    name: 'Business Registration',
    icon: 'building-2',
    department: 'Ministry of Corporate Affairs / TN Industries',
    shortExplanation: 'Company/LLP incorporation, GST & TN Single Window Portal.',
    eligibility: ['Founders, partnerships & LLPs'],
    requiredDocuments: ['PAN', 'Aadhaar', 'Address Proof', 'DSC'],
    procedure: [
      'Visit mca.gov.in or easybusiness.tn.gov.in',
      'Submit SPICe+ / clearance application',
      'Track CIN / approval certificate',
    ],
    officialUrl: 'https://www.mca.gov.in',
    instructions: 'Use only official MCA or TN Guidance portals.',
    lastUpdated: '2026-11-23',
  },
  {
    id: 'app-25',
    name: 'Other Government Applications',
    icon: 'landmark',
    department: 'Government of Tamil Nadu Official Portal',
    shortExplanation: 'Directory of all Tamil Nadu state departments & citizen services.',
    eligibility: ['General public'],
    requiredDocuments: ['Varies by department'],
    procedure: [
      'Visit tn.gov.in',
      'Browse department services and circulars',
      'Follow official department instructions',
    ],
    officialUrl: 'https://www.tn.gov.in',
    instructions: 'Always verify the .gov.in or .nic.in domain before entering details.',
    lastUpdated: '2026-11-30',
  },
];

export const GOV_ANNOUNCEMENTS: GovAnnouncementItem[] = [
  {
    id: 'ann-1',
    scope: 'Tamil Nadu',
    category: 'Job Notifications',
    title: 'TNPSC Annual Recruitment Planner & OTR Verification',
    department: 'Tamil Nadu Public Service Commission (TNPSC)',
    district: 'ALL',
    publishedDate: '2026-11-28',
    lastUpdated: '2026-11-30',
    shortDescription:
      'Candidates are advised to link Aadhaar with One-Time Registration (OTR) and verify PSTM / Community documents on tnpsc.gov.in.',
    fullDescription:
      'TNPSC advises all applicants preparing for upcoming Group II, Group IV, and technical exams to keep their One-Time Registration (OTR) updated with valid Aadhaar e-KYC and scanned certificates on the official TNPSC portal.',
    officialSourceName: 'tnpsc.gov.in',
    officialUrl: 'https://www.tnpsc.gov.in',
  },
  {
    id: 'ann-2',
    scope: 'Tamil Nadu',
    category: 'Public Welfare Schemes',
    title: 'Kalaignar Magalir Urimai & Pudhumai Penn Verification',
    department: 'Social Welfare & Women Empowerment Dept, TN',
    district: 'ALL',
    publishedDate: '2026-11-25',
    lastUpdated: '2026-11-29',
    shortDescription:
      'Ensure bank account Aadhaar seeding (NPCI mapper) is active for uninterrupted monthly DBT assistance.',
    fullDescription:
      'Beneficiaries of Tamil Nadu state welfare schemes are requested to ensure their bank account is Aadhaar-seeded and active for DBT credit. Grievances can be submitted at Taluk / Collectorate helpdesks.',
    officialSourceName: 'tn.gov.in',
    officialUrl: 'https://www.tn.gov.in',
  },
  {
    id: 'ann-3',
    scope: 'Tamil Nadu',
    category: 'District Collector Announcements',
    title: 'Monday Public Grievance Redressal Day',
    department: 'Coimbatore District Collectorate',
    district: 'Coimbatore',
    publishedDate: '2026-11-27',
    lastUpdated: '2026-11-29',
    shortDescription:
      'Citizens can submit petitions every Monday from 10:00 AM at Coimbatore Collectorate or via cmcell.tn.gov.in.',
    fullDescription:
      'Weekly Public Grievance Redressal Day is conducted every Monday at the District Collectorate complex. Petitions can also be tracked online through the official Tamil Nadu CM Helpline portal.',
    officialSourceName: 'coimbatore.nic.in',
    officialUrl: 'https://coimbatore.nic.in',
  },
  {
    id: 'ann-4',
    scope: 'Central Government',
    category: 'Scholarship Updates',
    title: 'National Scholarship Portal (NSP) OTR Registration Open',
    department: 'Ministry of Electronics & IT / Education, Govt of India',
    district: 'ALL',
    publishedDate: '2026-11-24',
    lastUpdated: '2026-11-28',
    shortDescription:
      'Students applying for Central Sector & Post-Matric scholarships must complete One-Time Registration (OTR) on scholarships.gov.in.',
    fullDescription:
      'NSP has introduced mandatory One-Time Registration (OTR) using face authentication/Aadhaar e-KYC for all Central Government scholarship schemes.',
    officialSourceName: 'scholarships.gov.in',
    officialUrl: 'https://scholarships.gov.in',
  },
  {
    id: 'ann-5',
    scope: 'Central Government',
    category: 'Agriculture Updates',
    title: 'PM-KISAN e-KYC & Farmer Registry Update',
    department: 'Ministry of Agriculture & Farmers Welfare',
    district: 'ALL',
    publishedDate: '2026-11-22',
    lastUpdated: '2026-11-27',
    shortDescription:
      'Farmers can verify installment status and complete e-KYC via pmkisan.gov.in or local CSC / Agriculture office.',
    fullDescription:
      'Registered PM-KISAN beneficiaries must complete Aadhaar e-KYC and land seeding verification to receive upcoming installments.',
    officialSourceName: 'pmkisan.gov.in',
    officialUrl: 'https://pmkisan.gov.in',
  },
];

export const GOV_BUS_CATEGORIES: GovTransportCategory[] = [
  { id: 'bus-1', mode: 'bus', name: 'TNSTC Bus Timings', icon: 'bus' },
  { id: 'bus-2', mode: 'bus', name: 'SETC Bus Timings', icon: 'bus' },
  { id: 'bus-3', mode: 'bus', name: 'Government Town Buses', icon: 'bus' },
  { id: 'bus-4', mode: 'bus', name: 'Government Express Buses', icon: 'bus' },
  { id: 'bus-5', mode: 'bus', name: 'District-to-District Buses', icon: 'bus' },
  { id: 'bus-6', mode: 'bus', name: 'Bus Route Details', icon: 'map-pin' },
  { id: 'bus-7', mode: 'bus', name: 'Bus Stand Information', icon: 'building-2' },
  { id: 'bus-8', mode: 'bus', name: 'Bus Fare Information', icon: 'ticket' },
];

export const GOV_TRAIN_CATEGORIES: GovTransportCategory[] = [
  { id: 'trn-1', mode: 'train', name: 'Train Timings', icon: 'train-front' },
  { id: 'trn-2', mode: 'train', name: 'Train Routes', icon: 'map-pin' },
  { id: 'trn-3', mode: 'train', name: 'Railway Stations', icon: 'building-2' },
  { id: 'trn-4', mode: 'train', name: 'Arrival & Departure Information', icon: 'clock' },
  { id: 'trn-5', mode: 'train', name: 'Train Fare Information', icon: 'ticket' },
  {
    id: 'trn-6',
    mode: 'train',
    name: 'PNR Status – Official Railway Link',
    icon: 'scroll-text',
    externalUrl: 'https://www.indianrail.gov.in/enquiry/PNR/PnrEnquiry.html',
  },
];

export const BUS_TIMETABLES: BusTimetableRecord[] = [
  {
    id: 'bt-1',
    serviceName: 'SETC Ultra Deluxe / AC Sleeper',
    busType: 'AC Bus',
    from: 'Coimbatore',
    to: 'Chennai',
    district: 'Coimbatore',
    departureTime: '09:30 PM',
    arrivalTime: '06:45 AM',
    route: 'Coimbatore → Avinashi → Salem → Ulundurpet → Chennai (KCBT)',
    fare: 'Check tnstc.in for latest fare',
    busStand: 'Gandhipuram / Omni Bus Stand',
    officialSource: 'tnstc.in (Published Schedule)',
    lastUpdated: '2026-11-30',
  },
  {
    id: 'bt-2',
    serviceName: 'SETC Express 1-to-1',
    busType: 'Express Bus',
    from: 'Coimbatore',
    to: 'Madurai',
    district: 'Coimbatore',
    departureTime: '06:00 AM',
    arrivalTime: '11:15 AM',
    route: 'Coimbatore → Pollachi → Udumalpet → Palani → Dindigul → Madurai',
    busStand: 'Ukkadam Bus Stand',
    officialSource: 'tnstc.in (Published Schedule)',
    lastUpdated: '2026-11-30',
  },
  {
    id: 'bt-3',
    serviceName: 'TNSTC Moffusil Ordinary',
    busType: 'Ordinary Bus',
    from: 'Tiruppur',
    to: 'Coimbatore',
    district: 'Tiruppur',
    departureTime: 'Every 15 mins (05:00 AM – 10:30 PM)',
    route: 'Tiruppur New Bus Stand → Avinashi → Karumathampatti → Gandhipuram',
    busStand: 'Tiruppur New Bus Stand',
    officialSource: 'TNSTC Coimbatore Division Timetable',
    lastUpdated: '2026-11-28',
  },
  {
    id: 'bt-4',
    serviceName: 'TNSTC Town Bus 70',
    busType: 'Government Bus',
    from: 'Gandhipuram',
    to: 'Marudhamalai',
    district: 'Coimbatore',
    departureTime: 'Every 20 mins (05:30 AM – 09:30 PM)',
    route: 'Gandhipuram → RS Puram → Lawley Rd → Vadavalli → Marudhamalai',
    busStand: 'Gandhipuram Town Bus Stand',
    officialSource: 'TNSTC Coimbatore Town Timetable',
    lastUpdated: '2026-11-28',
  },
  {
    id: 'bt-5',
    serviceName: 'SETC Super Deluxe',
    busType: 'Express Bus',
    from: 'Chennai',
    to: 'Tiruchirappalli',
    district: 'Chennai',
    departureTime: '07:00 AM • 10:30 AM • 10:00 PM',
    arrivalTime: '6h 30m approx.',
    route: 'Kilambakkam (KCBT) → Tindivanam → Villupuram → Perambalur → Trichy',
    busStand: 'Kalaignar Centenary Bus Terminus (KCBT)',
    officialSource: 'tnstc.in (Published Schedule)',
    lastUpdated: '2026-11-29',
  },
];

export const TRAIN_TIMETABLES: TrainTimetableRecord[] = [
  {
    id: 'tt-1',
    trainNumber: '12675',
    trainName: 'Kovai Superfast Express',
    fromStation: 'Chennai Central (MAS)',
    toStation: 'Coimbatore Jn (CBE)',
    district: 'Coimbatore',
    departure: '06:10 AM',
    arrival: '01:55 PM',
    duration: '7h 45m',
    officialBookingUrl: 'https://www.irctc.co.in',
    liveStatusUrl: 'https://enquiry.indianrail.gov.in/mntes/',
    lastUpdated: '2026-11-30',
  },
  {
    id: 'tt-2',
    trainNumber: '12676',
    trainName: 'Kovai Superfast Express',
    fromStation: 'Coimbatore Jn (CBE)',
    toStation: 'Chennai Central (MAS)',
    district: 'Coimbatore',
    departure: '03:15 PM',
    arrival: '10:50 PM',
    duration: '7h 35m',
    officialBookingUrl: 'https://www.irctc.co.in',
    liveStatusUrl: 'https://enquiry.indianrail.gov.in/mntes/',
    lastUpdated: '2026-11-30',
  },
  {
    id: 'tt-3',
    trainNumber: '12637',
    trainName: 'Pandian Superfast Express',
    fromStation: 'Chennai Egmore (MS)',
    toStation: 'Madurai Jn (MDU)',
    district: 'Madurai',
    departure: '09:40 PM',
    arrival: '05:25 AM',
    duration: '7h 45m',
    officialBookingUrl: 'https://www.irctc.co.in',
    liveStatusUrl: 'https://enquiry.indianrail.gov.in/mntes/',
    lastUpdated: '2026-11-30',
  },
  {
    id: 'tt-4',
    trainNumber: '20643',
    trainName: 'Vande Bharat Express',
    fromStation: 'Chennai Central (MAS)',
    toStation: 'Coimbatore Jn (CBE)',
    district: 'Chennai',
    departure: '02:15 PM',
    arrival: '08:15 PM',
    duration: '6h 00m',
    officialBookingUrl: 'https://www.irctc.co.in',
    liveStatusUrl: 'https://enquiry.indianrail.gov.in/mntes/',
    lastUpdated: '2026-11-30',
  },
];
