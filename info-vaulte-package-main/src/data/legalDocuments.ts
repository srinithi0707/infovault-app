export interface LegalSection {
  heading: string;
  body: string;
}

export interface LegalDocument {
  title: string;
  subtitle: string;
  lastUpdated: string;
  sections: LegalSection[];
}

export const INFOVAULT_TERMS_AND_CONDITIONS: LegalDocument = {
  title: 'Terms & Conditions',
  subtitle: 'UPM App Platform Terms of Service',
  lastUpdated: 'December 2026',
  sections: [
    {
      heading: '1. User Account and Registration',
      body: 'To create or manage listings on UPM App, you must register with accurate details including your full name, mobile number, and username, and maintain the confidentiality of your password. You are responsible for all actions performed through your UPM App account.',
    },
    {
      heading: '2. Business Profile Creation and Management',
      body: 'Registered users can create and manage Business Profiles across supported categories such as Shops & Stores, Business Services, Clubs, Events & Functions, Education, Real Estate & Construction, Rooms & Accommodation, and Transport. You must only publish businesses you own or are authorized to represent.',
    },
    {
      heading: '3. Portfolio and Student Portfolio',
      body: 'UPM App allows individuals, professionals, creators, athletes, eSports players/teams, and students to create Portfolio and Student Portfolio profiles. Skills, achievements, work samples, and educational details must accurately reflect your own qualifications and experience.',
    },
    {
      heading: '4. Emergency Profile Usage',
      body: 'Emergency listings (including Ambulance, Hospital, Police, Fire Service, and Blood Bank) are provided for local discovery and community assistance. Only verified or legitimate emergency service operators may submit emergency profiles, and UPM App does not replace official government emergency dispatch numbers.',
    },
    {
      heading: '5. Business Listing and Information Accuracy',
      body: 'You are responsible for keeping your business name, category, location, contact numbers, WhatsApp links, product prices (in INR), descriptions, and working hours accurate and up to date. UPM App does not guarantee the quality, safety, or accuracy of third-party listings.',
    },
    {
      heading: '6. Paid Services, Subscriptions and Payments',
      body: 'Certain profile creations, poster packages, and feature upgrades require payment in INR processed through Razorpay. Applicable prices are displayed before checkout and verified on our backend. Completed payments are subject to the scope of the selected package or profile category.',
    },
    {
      heading: '7. Ranking and Promotional Services',
      body: 'Paid Top 10 ranking and promotional placements elevate eligible profiles within their respective category and selected location (Udumalpet, Palani, Pollachi, Madathukulam, or All Locations) based on configured ranking rules and genuine user engagement. Ranking placements are time-bound and subject to anti-manipulation checks.',
    },
    {
      heading: '8. User Responsibilities',
      body: 'You agree to use UPM App lawfully and respectfully, provide truthful information in profiles, reviews, and support requests, and ensure you have the necessary rights to upload any logos, photos, or product images.',
    },
    {
      heading: '9. Prohibited Activities and Misuse',
      body: 'You must not publish false, misleading, defamatory, infringing, or illegal listings; create fake views, likes, or reviews to manipulate rankings; attempt unauthorized access to other accounts or backend APIs; or bypass payment verification.',
    },
    {
      heading: '10. Account Suspension and Termination',
      body: 'UPM App may suspend, restrict, or remove any profile, ranking eligibility, or user account that violates these Terms, engages in fraudulent or suspicious activity, or misuses platform features.',
    },
    {
      heading: '11. Limitation of Liability',
      body: 'UPM App operates as a local directory and discovery platform. To the fullest extent permitted by applicable law, UPM App is not liable for any direct, indirect, or incidental damages arising from interactions, transactions, or services arranged between users and listed providers.',
    },
    {
      heading: '12. Terms Updates',
      body: 'UPM App may update these Terms & Conditions as features, pricing, or legal requirements evolve. Continued use of the UPM App app or web/PWA after updates constitutes acceptance of the revised Terms.',
    },
    {
      heading: '13. Contact and Support',
      body: 'For billing questions, listing corrections, or general assistance, please reach out through the Support & Help option in UPM App Settings.',
    },
  ],
};

export const INFOVAULT_PRIVACY_POLICY: LegalDocument = {
  title: 'Privacy Policy',
  subtitle: 'How UPM App Handles Your Information',
  lastUpdated: 'December 2026',
  sections: [
    {
      heading: '1. Personal Information Collection',
      body: 'When you register and use UPM App, we collect the information you provide directly, including your full name, mobile phone number, username, preferred language, and account password.',
    },
    {
      heading: '2. Account and Profile Information',
      body: 'Your account information is used to authenticate your login sessions, associate created profiles and products with your account, and display contact details you choose to publish on your listings.',
    },
    {
      heading: '3. Business and Portfolio Data',
      body: 'Information submitted in Business, Portfolio, Student Portfolio, Career Hub, and Emergency forms—such as business names, descriptions, categories, product listings, skills, achievements, phone numbers, WhatsApp links, and social links—is stored in our database and displayed publicly when published.',
    },
    {
      heading: '4. Profile Images and Uploaded Documents',
      body: 'Logos, cover photos, product images, posters, and portfolio/memory images you upload are validated by our backend and stored using our configured cloud media storage so they can be displayed in the app.',
    },
    {
      heading: '5. Location Information',
      body: 'UPM App uses your selected town/location (Udumalpet, Palani, Pollachi, or Madathukulam) to filter local listings and rankings. If you grant device location permission for nearby discovery, your coordinates are used only to show nearby places and services.',
    },
    {
      heading: '6. Data Usage and Processing',
      body: 'We process your data to operate UPM App features, manage user sessions, calculate genuine engagement for category rankings, verify payments, enforce ownership permissions, and respond to support requests.',
    },
    {
      heading: '7. Data Sharing and Disclosure',
      body: 'UPM App does not sell your personal data. Published Business, Portfolio, and Emergency profile details are visible to app users. External links such as WhatsApp or Google Maps open third-party apps only when you tap them. Information may be disclosed if required by applicable law.',
    },
    {
      heading: '8. Payment Information',
      body: 'Payments on UPM App are processed through Razorpay. UPM App records order IDs, payment IDs, payment status, verified signature records, and transaction amounts in INR for billing and receipt history. UPM App does not collect or store your card numbers, CVV, or UPI PINs.',
    },
    {
      heading: '9. Data Security',
      body: 'Account passwords are stored using salted cryptographic hashing, API traffic uses HTTPS in production, and protected endpoints require JWT authentication with server-side ownership verification.',
    },
    {
      heading: '10. Data Retention and Account Deletion',
      body: 'Your account and published profiles remain stored while your account is active or until you delete a profile. Payment transaction records are retained as needed for accounting and dispute resolution. You may request account deletion via Support & Help in Settings.',
    },
    {
      heading: '11. User Privacy Rights',
      body: 'You can view, update, or delete your created Business, Portfolio, and Emergency profiles at any time through Manage Accounts or profile edit screens, and contact support for data corrections or account deletion requests.',
    },
    {
      heading: '12. Cookies and Analytics',
      body: 'When using UPM App via web browser or PWA, the app uses browser storage (such as localStorage) to preserve your login session and language preference, and a service worker to cache static app shell assets (excluding private API responses).',
    },
    {
      heading: '13. Contact Information',
      body: 'If you have questions about this Privacy Policy or how UPM App handles your information, please contact us using Support & Help in Settings.',
    },
  ],
};

// Backwards-compatible aliases
export const UPM_APP_TERMS_AND_CONDITIONS = INFOVAULT_TERMS_AND_CONDITIONS;
export const UPM_APP_PRIVACY_POLICY = INFOVAULT_PRIVACY_POLICY;
