import { API_BASE_URL as API_BASE } from '../config/api';
import { GovApplicationItem, GovIconKey } from './governmentData';

export interface GovAppCategoryBox {
  id: string;
  name: string;
  icon: GovIconKey;
  subtitle: string;
  applications: (GovApplicationItem & {
    officialDomain: string;
    verifiedFee?: string;
  })[];
}

export const GOV_APP_CATEGORIES_24: GovAppCategoryBox[] = [
  {
    id: 'cat-aadhaar',
    name: 'Aadhaar Services',
    icon: 'id-card',
    subtitle: 'UIDAI enrolment, address update & e-Aadhaar',
    applications: [
      {
        id: 'app-uidai-myaadhaar',
        name: 'myAadhaar Portal (Update / Download)',
        icon: 'id-card',
        department: 'Unique Identification Authority of India (UIDAI)',
        officialDomain: 'myaadhaar.uidai.gov.in',
        shortExplanation: 'Download e-Aadhaar, update address, check PVC card & enrolment status.',
        eligibility: ['Indian residents with valid Aadhaar / Enrolment ID'],
        requiredDocuments: ['Proof of Identity', 'Proof of Address (for address update)'],
        procedure: ['Visit myaadhaar.uidai.gov.in', 'Login using Aadhaar & OTP', 'Select Download or Address Update'],
        officialUrl: 'https://myaadhaar.uidai.gov.in/',
        instructions: 'Ensure your mobile number is linked with Aadhaar for OTP login.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-pan',
    name: 'PAN Card Services',
    icon: 'credit-card',
    subtitle: 'e-PAN, new PAN & corrections',
    applications: [
      {
        id: 'app-pan-efiling',
        name: 'Instant e-PAN & PAN Services',
        icon: 'credit-card',
        department: 'Income Tax Department, Govt. of India',
        officialDomain: 'www.incometax.gov.in',
        shortExplanation: 'Apply for instant Aadhaar-based e-PAN or link PAN with Aadhaar.',
        eligibility: ['Individuals with valid Aadhaar linked to mobile number'],
        requiredDocuments: ['Aadhaar Card', 'Aadhaar-linked mobile number'],
        procedure: ['Open incometax.gov.in', 'Select Instant e-PAN', 'Verify Aadhaar OTP and download e-PAN'],
        officialUrl: 'https://www.incometax.gov.in/iec/foportal/',
        instructions: 'Keep Aadhaar OTP handy for instant e-PAN generation.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-passport',
    name: 'Passport Services',
    icon: 'plane',
    subtitle: 'Fresh passport, renewal & PCC',
    applications: [
      {
        id: 'app-passport-seva',
        name: 'Passport Seva Online Portal',
        icon: 'plane',
        department: 'Ministry of External Affairs',
        officialDomain: 'www.passportindia.gov.in',
        shortExplanation: 'Apply for Fresh Passport, Re-issue, Police Clearance & PSK appointments.',
        eligibility: ['Indian citizens applying for fresh or renewal passport'],
        requiredDocuments: ['Aadhaar / Voter ID', 'Birth Proof / 10th Certificate', 'Address Proof'],
        procedure: ['Register on passportindia.gov.in', 'Fill application & pay fee', 'Book PSK appointment'],
        officialUrl: 'https://www.passportindia.gov.in/',
        instructions: 'Carry original documents during PSK verification.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-dl',
    name: 'Driving Licence',
    icon: 'car',
    subtitle: 'Learner licence, DL & renewal',
    applications: [
      {
        id: 'app-sarathi-dl',
        name: 'Sarathi Parivahan (Driving Licence)',
        icon: 'car',
        department: 'Ministry of Road Transport & Highways',
        officialDomain: 'sarathi.parivahan.gov.in',
        shortExplanation: 'Apply for Learner Licence, Driving Licence, Renewal & Address change.',
        eligibility: ['Age 18+ for geared vehicles (16+ for gearless up to 50cc)'],
        requiredDocuments: ['Aadhaar Card', 'Age Proof', 'Address Proof', 'Form 1A (if 40+)'],
        procedure: ['Select Tamil Nadu on sarathi.parivahan.gov.in', 'Apply & upload documents', 'Book RTO slot'],
        officialUrl: 'https://sarathi.parivahan.gov.in/',
        instructions: 'Select Tamil Nadu state before filling the form.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-vahan',
    name: 'Vehicle Registration',
    icon: 'car',
    subtitle: 'RC status, ownership transfer & fitness',
    applications: [
      {
        id: 'app-vahan-rc',
        name: 'Vahan Citizen Services',
        icon: 'car',
        department: 'Ministry of Road Transport & Highways',
        officialDomain: 'vahan.parivahan.gov.in',
        shortExplanation: 'Check RC details, transfer ownership, hypothecation & road tax.',
        eligibility: ['Registered vehicle owners'],
        requiredDocuments: ['Registration Certificate (RC)', 'Insurance', 'PUC Certificate'],
        procedure: ['Visit vahan.parivahan.gov.in', 'Select State & RTO', 'Choose Citizen Service'],
        officialUrl: 'https://vahan.parivahan.gov.in/',
        instructions: 'Keep chassis and engine last 5 digits ready.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-udyam',
    name: 'Udyam / MSME Registration',
    icon: 'factory',
    subtitle: 'Free MSME Udyam certificate',
    applications: [
      {
        id: 'app-udyam-msme',
        name: 'Udyam Registration (MSME)',
        icon: 'factory',
        department: 'Ministry of Micro, Small & Medium Enterprises',
        officialDomain: 'udyamregistration.gov.in',
        verifiedFee: 'Free (₹0 on official portal)',
        shortExplanation: 'Official MSME registration for micro, small, and medium businesses.',
        eligibility: ['Proprietors, Partnerships, Companies, LLPs & Cooperatives'],
        requiredDocuments: ['Aadhaar Number', 'PAN Number', 'GSTIN (if applicable)', 'Bank Account details'],
        procedure: ['Visit udyamregistration.gov.in', 'Verify Aadhaar OTP', 'Enter enterprise & NIC code details'],
        officialUrl: 'https://udyamregistration.gov.in/',
        instructions: 'Udyam registration on udyamregistration.gov.in is completely free.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-gst',
    name: 'GST Registration',
    icon: 'file-text',
    subtitle: 'GSTIN registration & return filing',
    applications: [
      {
        id: 'app-gst-portal',
        name: 'GST Common Portal',
        icon: 'file-text',
        department: 'Goods and Services Tax Network (GSTN)',
        officialDomain: 'www.gst.gov.in',
        verifiedFee: 'Free (₹0 on official portal)',
        shortExplanation: 'New GST registration, TRN login, return filing & HSN search.',
        eligibility: ['Businesses exceeding GST turnover threshold or voluntary registrants'],
        requiredDocuments: ['PAN Card', 'Aadhaar', 'Business Address Proof', 'Bank Statement'],
        procedure: ['Open gst.gov.in', 'Services -> Registration -> New Registration', 'Verify TRN and submit'],
        officialUrl: 'https://www.gst.gov.in/',
        instructions: 'Keep scanned address proof and bank cancelled cheque ready.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-business-reg',
    name: 'Business Registrations',
    icon: 'briefcase',
    subtitle: 'Udyam, GST, Company & Shop Act',
    applications: [
      {
        id: 'app-biz-udyam',
        name: 'Udyam Registration',
        icon: 'factory',
        department: 'Ministry of MSME',
        officialDomain: 'udyamregistration.gov.in',
        verifiedFee: 'Free',
        shortExplanation: 'Official MSME recognition certificate for small businesses.',
        eligibility: ['Manufacturing and service enterprises'],
        requiredDocuments: ['Aadhaar', 'PAN', 'Bank Account'],
        procedure: ['Open udyamregistration.gov.in', 'Complete Aadhaar OTP verification'],
        officialUrl: 'https://udyamregistration.gov.in/',
        instructions: 'Use only the official .gov.in portal.',
        lastUpdated: '2026-12-01',
      },
      {
        id: 'app-biz-gst',
        name: 'GST Registration',
        icon: 'file-text',
        department: 'GSTN, Govt. of India',
        officialDomain: 'www.gst.gov.in',
        verifiedFee: 'Free',
        shortExplanation: 'Apply for Goods and Services Tax Identification Number.',
        eligibility: ['Eligible traders, manufacturers, and service providers'],
        requiredDocuments: ['PAN', 'Business Address Proof', 'Bank Proof'],
        procedure: ['Visit gst.gov.in', 'Submit Part A and Part B'],
        officialUrl: 'https://www.gst.gov.in/',
        instructions: 'Track ARN status directly on gst.gov.in.',
        lastUpdated: '2026-12-01',
      },
      {
        id: 'app-biz-mca',
        name: 'Company / LLP Registration (MCA)',
        icon: 'building-2',
        department: 'Ministry of Corporate Affairs',
        officialDomain: 'www.mca.gov.in',
        shortExplanation: 'Private Limited, OPC, and LLP incorporation via SPICe+.',
        eligibility: ['Founders incorporating a Company or LLP in India'],
        requiredDocuments: ['DIN / DSC', 'PAN & Aadhaar of Directors', 'Registered Office Proof'],
        procedure: ['Register on mca.gov.in', 'File SPICe+ Part A & B'],
        officialUrl: 'https://www.mca.gov.in/',
        instructions: 'Digital Signature Certificate (DSC) is required for filing.',
        lastUpdated: '2026-12-01',
      },
      {
        id: 'app-biz-shop-act',
        name: 'Shop & Establishment Registration (TN Labour)',
        icon: 'briefcase',
        department: 'Department of Labour, Govt. of Tamil Nadu',
        officialDomain: 'labour.tn.gov.in',
        shortExplanation: 'Tamil Nadu Shops and Establishments registration & renewal.',
        eligibility: ['Shops and commercial establishments operating in Tamil Nadu'],
        requiredDocuments: ['Owner ID', 'Shop Address Proof', 'Employee Count Details'],
        procedure: ['Visit labour.tn.gov.in', 'Select Online Registration', 'Submit establishment details'],
        officialUrl: 'https://labour.tn.gov.in/',
        instructions: 'Verify district jurisdiction before submission.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-voter',
    name: 'Voter ID Services',
    icon: 'vote',
    subtitle: 'New voter registration & EPIC download',
    applications: [
      {
        id: 'app-eci-voters',
        name: 'Voters’ Service Portal (ECI)',
        icon: 'vote',
        department: 'Election Commission of India',
        officialDomain: 'voters.eci.gov.in',
        shortExplanation: 'Form 6 new voter registration, Form 8 correction & e-EPIC download.',
        eligibility: ['Indian citizens aged 18 years or above'],
        requiredDocuments: ['Age Proof', 'Address Proof', 'Passport size photo'],
        procedure: ['Login at voters.eci.gov.in', 'Fill Form 6 or Form 8', 'Track BLO verification'],
        officialUrl: 'https://voters.eci.gov.in/',
        instructions: 'Keep mobile number verified for e-EPIC download.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-ration',
    name: 'Ration Card Services',
    icon: 'shopping-basket',
    subtitle: 'TNPDS smart card & member updates',
    applications: [
      {
        id: 'app-tnpds',
        name: 'TNPDS Smart Ration Card Portal',
        icon: 'shopping-basket',
        department: 'Civil Supplies & Consumer Protection, TN',
        officialDomain: 'www.tnpds.gov.in',
        shortExplanation: 'Apply for new smart card, add/remove family members & address change.',
        eligibility: ['Tamil Nadu resident families'],
        requiredDocuments: ['Aadhaar of family members', 'Gas connection / Address proof'],
        procedure: ['Open tnpds.gov.in', 'Select Electronic Card Services', 'Submit with OTP'],
        officialUrl: 'https://www.tnpds.gov.in/',
        instructions: 'Track status using reference number on tnpds.gov.in.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-community',
    name: 'Community Certificate',
    icon: 'file-text',
    subtitle: 'TN e-Sevai Community Certificate',
    applications: [
      {
        id: 'app-tn-community',
        name: 'Community Certificate (TN e-Sevai)',
        icon: 'file-text',
        department: 'Revenue & Disaster Management, TN',
        officialDomain: 'www.tnesevai.tn.gov.in',
        shortExplanation: 'Apply online for Community Certificate via Tamil Nadu e-Sevai.',
        eligibility: ['Residents of Tamil Nadu'],
        requiredDocuments: ['Photo', 'Address Proof', 'Parent Community Certificate'],
        procedure: ['Login at tnesevai.tn.gov.in or visit nearest e-Sevai centre'],
        officialUrl: 'https://www.tnesevai.tn.gov.in/',
        instructions: 'CAN registration is required before applying.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-income',
    name: 'Income Certificate',
    icon: 'wallet',
    subtitle: 'TN e-Sevai Income Certificate',
    applications: [
      {
        id: 'app-tn-income',
        name: 'Income Certificate (TN e-Sevai)',
        icon: 'wallet',
        department: 'Revenue Department, Govt. of Tamil Nadu',
        officialDomain: 'www.tnesevai.tn.gov.in',
        shortExplanation: 'Apply for official annual family income certificate.',
        eligibility: ['Residents of Tamil Nadu'],
        requiredDocuments: ['Aadhaar', 'Ration Card', 'Salary / Income Proof'],
        procedure: ['Visit tnesevai.tn.gov.in', 'Select REV-103 Income Certificate'],
        officialUrl: 'https://www.tnesevai.tn.gov.in/',
        instructions: 'Download digitally signed certificate once VAO/RI/Tahsildar approves.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-birth-death',
    name: 'Birth & Death Certificates',
    icon: 'baby',
    subtitle: 'CRS & TN Municipal civil registration',
    applications: [
      {
        id: 'app-crs-birth-death',
        name: 'Civil Registration System (CRS)',
        icon: 'baby',
        department: 'Office of the Registrar General, India',
        officialDomain: 'dc.crsorgi.gov.in',
        shortExplanation: 'Official portal for Birth and Death certificate verification & services.',
        eligibility: ['Citizens registering or downloading Birth/Death records'],
        requiredDocuments: ['Hospital Birth/Death Report', 'Parents ID Proof'],
        procedure: ['Visit dc.crsorgi.gov.in or respective Municipal/Town Panchayat portal'],
        officialUrl: 'https://dc.crsorgi.gov.in/',
        instructions: 'In Tamil Nadu cities, municipal portals also provide online downloads.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-gov-jobs',
    name: 'Government Job Applications',
    icon: 'briefcase',
    subtitle: 'National Career Service & state jobs',
    applications: [
      {
        id: 'app-ncs-jobs',
        name: 'National Career Service (NCS)',
        icon: 'briefcase',
        department: 'Ministry of Labour & Employment',
        officialDomain: 'www.ncs.gov.in',
        shortExplanation: 'Verified government & public sector job notifications across India.',
        eligibility: ['Registered job seekers'],
        requiredDocuments: ['Aadhaar / ID', 'Educational Certificates'],
        procedure: ['Register at ncs.gov.in', 'Search & apply to active notifications'],
        officialUrl: 'https://www.ncs.gov.in/',
        instructions: 'Verify notification PDF before applying.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-tnpsc-upsc',
    name: 'TNPSC / UPSC / SSC',
    icon: 'scroll-text',
    subtitle: 'State & central civil service exams',
    applications: [
      {
        id: 'app-tnpsc',
        name: 'TNPSC One-Time Registration & Exams',
        icon: 'scroll-text',
        department: 'Tamil Nadu Public Service Commission',
        officialDomain: 'www.tnpsc.gov.in',
        shortExplanation: 'TNPSC Group I, II, IV notifications, OTR & hall tickets.',
        eligibility: ['Eligible candidates as per TNPSC notification'],
        requiredDocuments: ['OTR ID', 'Photo & Signature', 'Educational & Community Certificates'],
        procedure: ['Visit tnpsc.gov.in', 'Complete OTR and apply for active exam'],
        officialUrl: 'https://www.tnpsc.gov.in/',
        instructions: 'Always check official exam calendar on tnpsc.gov.in.',
        lastUpdated: '2026-12-01',
      },
      {
        id: 'app-upsc',
        name: 'UPSC Online Applications',
        icon: 'scroll-text',
        department: 'Union Public Service Commission',
        officialDomain: 'upsconline.nic.in',
        shortExplanation: 'Civil Services, NDA, CDS, IES OTR and exam applications.',
        eligibility: ['Graduates / eligible candidates per UPSC rules'],
        requiredDocuments: ['OTR Profile', 'Photo ID', 'Degree Certificate'],
        procedure: ['Register at upsconline.nic.in', 'Submit Part I & Part II'],
        officialUrl: 'https://upsconline.nic.in/',
        instructions: 'Use upsconline.nic.in for official OTR and applications.',
        lastUpdated: '2026-12-01',
      },
      {
        id: 'app-ssc',
        name: 'Staff Selection Commission (SSC)',
        icon: 'scroll-text',
        department: 'Staff Selection Commission, Govt. of India',
        officialDomain: 'ssc.gov.in',
        shortExplanation: 'SSC CGL, CHSL, MTS, GD notifications and applications.',
        eligibility: ['10th / 12th / Graduates per exam notification'],
        requiredDocuments: ['Aadhaar', 'Educational Certificates', 'Live Photo capture'],
        procedure: ['Create OTR on ssc.gov.in', 'Apply for active recruitment'],
        officialUrl: 'https://ssc.gov.in/',
        instructions: 'Check official notices on ssc.gov.in.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-railway-rec',
    name: 'Railway Recruitment',
    icon: 'train-front',
    subtitle: 'RRB Chennai & Indian Railways jobs',
    applications: [
      {
        id: 'app-rrb-chennai',
        name: 'Railway Recruitment Board (RRB Chennai)',
        icon: 'train-front',
        department: 'Ministry of Railways',
        officialDomain: 'www.rrbchennai.gov.in',
        shortExplanation: 'NTPC, ALP, Group D, JE notifications for Southern Railway.',
        eligibility: ['10th / ITI / Diploma / Graduates per CEN'],
        requiredDocuments: ['Educational Certificates', 'Community / EWS Certificate', 'Photo & Signature'],
        procedure: ['Check CEN notice on rrbchennai.gov.in', 'Apply via official RRB portal'],
        officialUrl: 'https://www.rrbchennai.gov.in/',
        instructions: 'Beware of unofficial recruitment sites; use only .gov.in RRB portals.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-exams',
    name: 'NEET / JEE / CUET Exams',
    icon: 'graduation-cap',
    subtitle: 'NTA national entrance examinations',
    applications: [
      {
        id: 'app-nta-exams',
        name: 'National Testing Agency (NTA) Exams',
        icon: 'graduation-cap',
        department: 'National Testing Agency, Ministry of Education',
        officialDomain: 'www.nta.ac.in',
        shortExplanation: 'Official portal for NEET (UG), JEE (Main), and CUET.',
        eligibility: ['12th appearing / passed students per exam bulletin'],
        requiredDocuments: ['10th/12th Marksheet', 'Aadhaar', 'Photo & Signature'],
        procedure: ['Visit nta.ac.in for active exam registration links'],
        officialUrl: 'https://www.nta.ac.in/',
        instructions: 'Follow only official NTA bulletins for dates and fees.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-scholarships',
    name: 'Scholarship Schemes',
    icon: 'award',
    subtitle: 'National Scholarship Portal (NSP)',
    applications: [
      {
        id: 'app-nsp',
        name: 'National Scholarship Portal (NSP)',
        icon: 'award',
        department: 'Ministry of Electronics & IT',
        officialDomain: 'scholarships.gov.in',
        shortExplanation: 'Central, UGC, AICTE & State scholarships with OTR.',
        eligibility: ['School & college students meeting scheme income/merit criteria'],
        requiredDocuments: ['Aadhaar', 'Bonafide Certificate', 'Income Certificate', 'Bank Passbook'],
        procedure: ['Complete OTR on scholarships.gov.in', 'Apply under eligible scheme'],
        officialUrl: 'https://scholarships.gov.in/',
        instructions: 'Ensure bank account is Aadhaar-seeded for DBT.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-student-welfare',
    name: 'Student Welfare Schemes',
    icon: 'school',
    subtitle: 'Pudhumai Penn & Tamil Pudhalvan',
    applications: [
      {
        id: 'app-tn-student-welfare',
        name: 'TN Higher Education Student Schemes',
        icon: 'school',
        department: 'Social Welfare & Higher Education Dept., TN',
        officialDomain: 'www.tn.gov.in',
        shortExplanation: 'Information on Pudhumai Penn & Tamil Pudhalvan ₹1,000/month schemes.',
        eligibility: ['Students from Govt/Govt-aided schools pursuing higher education in TN'],
        requiredDocuments: ['EMIS ID', 'College Bonafide', 'Aadhaar-linked Bank Account'],
        procedure: ['Apply through your college nodal officer on TN UMIS portal'],
        officialUrl: 'https://www.tn.gov.in/',
        instructions: 'Verify eligibility with your institution nodal officer.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-farmer-welfare',
    name: 'Farmer Welfare Schemes',
    icon: 'sprout',
    subtitle: 'PM-KISAN & TN Uzhavar services',
    applications: [
      {
        id: 'app-pm-kisan',
        name: 'PM-KISAN Samman Nidhi',
        icon: 'sprout',
        department: 'Ministry of Agriculture & Farmers Welfare',
        officialDomain: 'pmkisan.gov.in',
        shortExplanation: 'Farmer registration, e-KYC & beneficiary installment status.',
        eligibility: ['Eligible landholding farmer families'],
        requiredDocuments: ['Aadhaar', 'Land Record (Patta/Chitta)', 'Bank Account'],
        procedure: ['Visit pmkisan.gov.in', 'Complete e-KYC or check status'],
        officialUrl: 'https://pmkisan.gov.in/',
        instructions: 'Mandatory e-KYC can be done via Aadhaar OTP.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-women-welfare',
    name: 'Women Welfare Schemes',
    icon: 'shield',
    subtitle: 'Kalaignar Magalir Urimai & central schemes',
    applications: [
      {
        id: 'app-women-myscheme',
        name: 'Women & Child Welfare Directory (myScheme)',
        icon: 'shield',
        department: 'Govt. of India / Govt. of Tamil Nadu',
        officialDomain: 'www.myscheme.gov.in',
        shortExplanation: 'Discover verified central and Tamil Nadu women empowerment schemes.',
        eligibility: ['Women citizens based on specific scheme criteria'],
        requiredDocuments: ['Aadhaar', 'Ration Card', 'Bank Account'],
        procedure: ['Search women welfare schemes on myscheme.gov.in'],
        officialUrl: 'https://www.myscheme.gov.in/',
        instructions: 'Check official Tamil Nadu e-Sevai / District Social Welfare office for local forms.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-senior-citizen',
    name: 'Senior Citizen Schemes',
    icon: 'shield',
    subtitle: 'Old age pension & senior welfare',
    applications: [
      {
        id: 'app-senior-nsap',
        name: 'National Social Assistance Programme (NSAP)',
        icon: 'landmark',
        department: 'Ministry of Rural Development / TN Revenue',
        officialDomain: 'nsap.nic.in',
        shortExplanation: 'Indira Gandhi National Old Age Pension & senior citizen assistance.',
        eligibility: ['Senior citizens aged 60+ meeting BPL/state criteria'],
        requiredDocuments: ['Age Proof', 'Aadhaar', 'Bank Passbook'],
        procedure: ['Apply via TN e-Sevai or check pension status on nsap.nic.in'],
        officialUrl: 'https://nsap.nic.in/',
        instructions: 'Tamil Nadu residents can apply for OAP via TN e-Sevai.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-central-schemes',
    name: 'Central Government Schemes',
    icon: 'landmark',
    subtitle: 'myScheme national discovery portal',
    applications: [
      {
        id: 'app-myscheme-central',
        name: 'myScheme – National Schemes Portal',
        icon: 'landmark',
        department: 'National e-Governance Division (NeGD)',
        officialDomain: 'www.myscheme.gov.in',
        shortExplanation: 'Find eligible Central Government welfare, loan & insurance schemes.',
        eligibility: ['All Indian citizens'],
        requiredDocuments: ['Varies by scheme'],
        procedure: ['Open myscheme.gov.in', 'Filter by category, age, income & state'],
        officialUrl: 'https://www.myscheme.gov.in/',
        instructions: 'Official single-window scheme discovery portal.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
  {
    id: 'cat-tn-schemes',
    name: 'Tamil Nadu Government Schemes',
    icon: 'landmark',
    subtitle: 'Official Tamil Nadu Govt. portal',
    applications: [
      {
        id: 'app-tn-gov-portal',
        name: 'Government of Tamil Nadu Official Portal',
        icon: 'landmark',
        department: 'Government of Tamil Nadu',
        officialDomain: 'www.tn.gov.in',
        shortExplanation: 'Official Tamil Nadu departments, welfare schemes, G.O.s & citizen services.',
        eligibility: ['Residents of Tamil Nadu'],
        requiredDocuments: ['Varies by department & scheme'],
        procedure: ['Visit tn.gov.in', 'Navigate to Schemes or Citizen Services'],
        officialUrl: 'https://www.tn.gov.in/',
        instructions: 'Always verify government orders and circulars on tn.gov.in.',
        lastUpdated: '2026-12-01',
      },
    ],
  },
];

export interface GovTransportBox {
  id: string;
  name: string;
  subtitle: string;
  kind: 'train' | 'bus' | 'announcement';
  officialUrl?: string;
}

export const GOV_TRANSPORT_9: GovTransportBox[] = [
  { id: 'tr-railways', name: 'Indian Railways', subtitle: 'Official NTES & IRCTC portal', kind: 'train', officialUrl: 'https://enquiry.indianrail.gov.in/' },
  { id: 'tr-timings', name: 'Train Timings', subtitle: 'Local & express schedules', kind: 'train' },
  { id: 'tr-routes', name: 'Train Routes', subtitle: 'Station stops & routes', kind: 'train' },
  { id: 'tr-updates', name: 'Train Schedule Updates', subtitle: 'Verified & community alerts', kind: 'train' },
  { id: 'bus-tnstc', name: 'TNSTC Bus Information', subtitle: 'Tamil Nadu State Transport', kind: 'bus', officialUrl: 'https://www.tnstc.in/' },
  { id: 'bus-setc', name: 'SETC Bus Information', subtitle: 'Express & intercity buses', kind: 'bus', officialUrl: 'https://www.tnstc.in/' },
  { id: 'bus-timings', name: 'Government Bus Timings', subtitle: 'District & town bus timings', kind: 'bus' },
  { id: 'bus-routes', name: 'Bus Routes', subtitle: 'Stage & route information', kind: 'bus' },
  { id: 'tr-ann', name: 'Transport Announcements', subtitle: 'Special buses & diversions', kind: 'announcement' },
];

export interface TransportCommunityUpdateDTO {
  id: string;
  userId: string;
  authorName: string;
  transportType: string;
  serviceNameOrNumber: string;
  startingLocation: string;
  destination: string;
  title: string;
  description: string;
  eventDateTime: string;
  imageUrl: string | null;
  expiresAt: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reportCount: number;
  submittedAt: string;
  lastUpdatedAt: string;
}

export async function fetchApprovedTransportUpdates(): Promise<
  TransportCommunityUpdateDTO[]
> {
  const res = await fetch(`${API_BASE}/api/transport-updates`);
  if (!res.ok) return [];
  const data = (await res.json().catch(() => ({}))) as {
    updates?: TransportCommunityUpdateDTO[];
  };
  return data.updates || [];
}

export async function submitTransportCommunityUpdate(
  payload: Record<string, unknown>,
  token: string
): Promise<{ id: string; status: string }> {
  const res = await fetch(`${API_BASE}/api/transport-updates`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    id?: string;
    status?: string;
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || 'Failed to submit update');
  }
  return { id: data.id || '', status: data.status || 'PENDING' };
}

export async function reportTransportUpdate(updateId: string): Promise<void> {
  await fetch(
    `${API_BASE}/api/transport-updates/${encodeURIComponent(updateId)}/report`,
    { method: 'POST' }
  ).catch(() => {});
}
