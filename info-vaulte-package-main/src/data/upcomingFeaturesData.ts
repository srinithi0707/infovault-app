export type UpcomingFeatureIconKey =
  | 'chat'
  | 'followers'
  | 'emergency'
  | 'shopping'
  | 'education'
  | 'movies'
  | 'ai'
  | 'events'
  | 'news'
  | 'qr'
  | 'food'
  | 'blood'
  | 'sports'
  | 'communities'
  | 'gym'
  | 'habits'
  | 'localUpdates'
  | 'gaming'
  | 'anime';

export interface UpcomingFeatureItem {
  id: string;
  number: string;
  icon: UpcomingFeatureIconKey;
  accentColor: string;
  accentBg: string;
  category: { en: string; ta: string };
  title: { en: string; ta: string };
  description: { en: string; ta: string };
}

export const OFFICIAL_LAUNCH_TARGET_ISO = '2027-01-05T00:00:00+05:30';

export const UPCOMING_PAGE_COPY = {
  screenTitle: {
    en: 'Upcoming Features',
    ta: 'விரைவில் வரவிருக்கும் புதிய வசதிகள்',
  },
  countdownHeading: {
    en: 'UPM APP – OFFICIAL APP LAUNCH',
    ta: 'UPM APP – அதிகாரப்பூர்வ செயலி வெளியீடு',
  },
  countdownSubheading: {
    en: 'Something exciting is coming this Pongal!',
    ta: 'இந்தப் பொங்கலுக்குச் சிறப்பான புதிய அனுபவம் வருகிறது!',
  },
  countdownUnits: {
    en: { days: 'DAYS', hours: 'HOURS', minutes: 'MINUTES', seconds: 'SECONDS' },
    ta: { days: 'நாட்கள்', hours: 'மணி', minutes: 'நிமிடங்கள்', seconds: 'விநாடிகள்' },
  },
  countdownSupport: {
    en: 'UPM APP is preparing for its official application release. Get ready to experience a better way to discover information, connect with people, and explore communities.\n\nThis Pongal, a new experience is coming!',
    ta: 'UPM APP தனது அதிகாரப்பூர்வ செயலி வெளியீட்டிற்குத் தயாராகி வருகிறது. தகவல்களைக் கண்டறியவும், மக்களுடன் இணையவும், சமூகங்களை ஆராயவும் சிறந்த அனுபவத்தைப் பெறத் தயாராகுங்கள்.\n\nஇந்தப் பொங்கலுக்குப் புதிய அனுபவம் வருகிறது!',
  },
  countdownStoresNote: {
    en: 'Coming to Google Play Store and Apple App Store.',
    ta: 'Google Play Store மற்றும் Apple App Store-ல் விரைவில் வருகிறது.',
  },
  countdownReachedTitle: {
    en: 'THE WAIT IS OVER!',
    ta: 'காத்திருப்பு முடிந்தது!',
  },
  countdownReachedBody: {
    en: "UPM APP's official app launch is here! Get ready to experience UPM APP on Google Play Store and Apple App Store.",
    ta: 'UPM APP-ன் அதிகாரப்பூர்வ செயலி வெளியீட்டு நாள் வந்துவிட்டது! Google Play Store மற்றும் Apple App Store-ல் UPM APP-ஐ அனுபவிக்கத் தயாராகுங்கள்.',
  },
  heroHeading: {
    en: 'Something Exciting Is Coming!',
    ta: 'உங்களுக்காக பல புதிய வசதிகள் விரைவில் வருகின்றன!',
  },
  heroDescription: {
    en: 'UPM APP is growing into a complete digital platform. Soon, you will be able to connect with people, discover services, shop online, book tickets, access education and much more – all in one application.',
    ta: 'UPM APP ஒரு முழுமையான டிஜிட்டல் தளமாக வளர்ந்து வருகிறது. விரைவில் மக்களுடன் தொடர்பு கொள்ளுதல், சேவைகளைக் கண்டறிதல், ஆன்லைன் பொருட்கள் வாங்குதல், டிக்கெட்டுகள் முன்பதிவு செய்தல், கல்வி வசதிகளைப் பெறுதல் எனப் பல சேவைகளை ஒரே செயலியில் பயன்படுத்தலாம்.',
  },
  earlyAccessTitle: {
    en: 'Join UPM APP Today – Your Future Features Are On Us!',
    ta: 'இன்றே UPM APP-ல் இணையுங்கள் – வரவிருக்கும் அனைத்து வசதிகளும் உங்களுக்கு இலவசம்!',
  },
  earlyAccessParagraphs: {
    en: [
      'Become an early member of UPM APP and enjoy FREE ACCESS TO ALL FEATURES when our official application launches.',
      'Our first 10,000 users are special to us, and this early-user benefit is our way of saying thank you.',
      'No complicated conditions. We want everyone who joins us during this early version to be part of our journey.',
    ],
    ta: [
      'UPM APP-ன் ஆரம்பகால உறுப்பினராகி, எங்கள் அதிகாரப்பூர்வ செயலி வெளியிடப்படும் போது அனைத்து வசதிகளையும் இலவசமாகப் பயன்படுத்துங்கள்.',
      'எங்கள் முதல் 10,000 பயனர்கள் எங்களுக்குச் சிறப்பு வாய்ந்தவர்கள்; இந்த ஆரம்பகாலப் பயனர் சலுகை எங்கள் நன்றியைத் தெரிவிக்கும் வழியாகும்.',
      'கடினமான நிபந்தனைகள் இல்லை. இந்த ஆரம்பப் பதிப்பில் எங்களுடன் இணையும் அனைவரும் எங்கள் பயணத்தின் ஒரு பகுதியாக இருக்க வேண்டும் என்பதே எங்கள் விருப்பம்.',
    ],
  },
  loginSafetyTitle: {
    en: 'Important: Keep Your Login Details Safe!',
    ta: 'முக்கியம்: உங்கள் உள்நுழைவு விவரங்களைப் பாதுகாப்பாக வைத்திருங்கள்!',
  },
  loginSafetyCopy: {
    en: {
      greeting: 'Dear UPM APP Users,',
      intro: 'UPM APP is currently running on a temporary server environment while we prepare for the official application launch.',
      recommend: 'We recommend that you save your registered Username and Password safely in a personal and secure place.',
      whyTitle: 'Why is this important?',
      whyBody: 'The current version is temporary. When our official UPM APP application is released, you may need your existing login details to access your account.\n\nPlease remember your Username and Password so that you can try logging in to the official application using your existing credentials.',
      reminderTitle: 'A Small Reminder:',
      reminders: [
        'Save your Username somewhere safe.',
        'Keep your Password securely recorded.',
        'Do not share your login credentials with anyone.',
        'Avoid forgetting your account details.',
      ],
      closing: 'We are working towards providing a more stable and permanent UPM APP experience with the official application.\n\nThank you for being part of UPM APP!',
    },
    ta: {
      greeting: 'அன்புள்ள UPM APP பயனர்களே,',
      intro: 'அதிகாரப்பூர்வ செயலி வெளியீட்டிற்குத் தயாராகும் நிலையில், UPM APP தற்போது தற்காலிக சர்வர் சூழலில் இயங்குகிறது.',
      recommend: 'நீங்கள் பதிவு செய்த Username மற்றும் Password விவரங்களைப் பாதுகாப்பான தனிப்பட்ட இடத்தில் சேமித்து வைக்குமாறு பரிந்துரைக்கிறோம்.',
      whyTitle: 'இது ஏன் முக்கியம்?',
      whyBody: 'தற்போதைய பதிப்பு தற்காலிகமானது. எங்கள் அதிகாரப்பூர்வ UPM APP செயலி வெளியிடப்படும் போது, உங்கள் கணக்கை அணுக உங்கள் தற்போதைய உள்நுழைவு விவரங்கள் தேவைப்படலாம்.\n\nஎனவே உங்கள் Username மற்றும் Password-ஐ நினைவில் வைத்திருங்கள்; இதன் மூலம் அதிகாரப்பூர்வ செயலியில் உங்கள் கணக்கில் உள்நுழைய முயற்சிக்கலாம்.',
      reminderTitle: 'ஒரு சிறிய நினைவூட்டல்:',
      reminders: [
        'உங்கள் Username-ஐப் பாதுகாப்பான இடத்தில் சேமிக்கவும்.',
        'உங்கள் Password-ஐப் பாதுகாப்பாகக் குறித்து வைக்கவும்.',
        'உங்கள் உள்நுழைவு விவரங்களை யாருடனும் பகிர வேண்டாம்.',
        'உங்கள் கணக்கு விவரங்களை மறந்துவிடாமல் பார்த்துக்கொள்ளுங்கள்.',
      ],
      closing: 'அதிகாரப்பூர்வ செயலியுடன் கூடிய நிலையான மற்றும் நிரந்தர UPM APP அனுபவத்தை வழங்க நாங்கள் தொடர்ந்து பணியாற்றி வருகிறோம்.\n\nUPM APP-ன் ஒரு பகுதியாக இருப்பதற்கு நன்றி!',
    },
  },
  importantInfoTitle: {
    en: 'Important Information Before Using UPM APP',
    ta: 'UPM APP பயன்படுத்துவதற்கு முன் முக்கியத் தகவல்கள்',
  },
  importantInfoItems: {
    en: [
      {
        number: '1',
        title: 'Save Your Profile Information',
        body: 'Users are advised to keep a personal record of the profiles they create in UPM APP.\nWhen the official UPM APP application is released, users can use their saved profile information to continue using the platform.',
      },
      {
        number: '2',
        title: 'Temporary Server Environment',
        body: 'UPM APP is currently operating in a temporary development environment.\nDue to ongoing server-side improvements, some information or profiles may not remain permanently available in this version.',
      },
      {
        number: '3',
        title: 'Protect Your Login Credentials',
        body: 'Please remember your registered username and password.\nWe strongly recommend keeping your login credentials safely recorded in a personal and secure location.\nDo not share your password with anyone.',
      },
      {
        number: '4',
        title: 'Official Application Launch',
        body: 'UPM APP is working towards its official application release.\nMore improvements, stability updates, and additional features will be introduced in future versions.',
      },
      {
        number: '5',
        title: 'Trusted Platform',
        body: 'UPM APP aims to provide a reliable and user-friendly platform for discovering information and connecting with communities.\nWe are continuously working to improve the platform and user experience.',
      },
    ],
    ta: [
      {
        number: '1',
        title: 'உங்கள் சுயவிவரத் தகவல்களைப் பாதுகாப்பாகச் சேமிக்கவும்',
        body: 'UPM APP-ல் நீங்கள் உருவாக்கும் சுயவிவர விவரங்களைத் தனிப்பட்ட முறையில் சேமித்து வைக்குமாறு அறிவுறுத்தப்படுகிறது.\nஅதிகாரப்பூர்வ UPM APP செயலி வெளியிடப்படும் போது, நீங்கள் சேமித்த தகவல்களைப் பயன்படுத்தித் தொடர்ந்து பயன்படுத்தலாம்.',
      },
      {
        number: '2',
        title: 'தற்காலிக சர்வர் சூழல்',
        body: 'UPM APP தற்போது தற்காலிக மேம்பாட்டு சர்வர் சூழலில் இயங்குகிறது.\nதொடர்ந்து நடைபெறும் சர்வர் மேம்பாடுகள் காரணமாக, இந்தப் பதிப்பில் உள்ள சில தகவல்கள் அல்லது சுயவிவரங்கள் நிரந்தரமாகத் தங்காமல் போகலாம்.',
      },
      {
        number: '3',
        title: 'உங்கள் உள்நுழைவு விவரங்களைப் பாதுகாக்கவும்',
        body: 'நீங்கள் பதிவு செய்த Username மற்றும் Password-ஐ நினைவில் கொள்ளுங்கள்.\nஉங்கள் உள்நுழைவு விவரங்களைப் பாதுகாப்பான இடத்தில் பதிவு செய்து வைக்குமாறு பரிந்துரைக்கிறோம்.\nஉங்கள் Password-ஐ யாருடனும் பகிர வேண்டாம்.',
      },
      {
        number: '4',
        title: 'அதிகாரப்பூர்வ செயலி வெளியீடு',
        body: 'UPM APP தனது அதிகாரப்பூர்வ செயலி வெளியீட்டை நோக்கிச் செயல்பட்டு வருகிறது.\nஎதிர்காலப் பதிப்புகளில் மேலும் பல மேம்பாடுகள், நிலைத்தன்மை புதுப்பிப்புகள் மற்றும் புதிய வசதிகள் அறிமுகப்படுத்தப்படும்.',
      },
      {
        number: '5',
        title: 'நம்பகமான தளம்',
        body: 'தகவல்களைக் கண்டறியவும் சமூகங்களுடன் இணையவும் நம்பகமான மற்றும் எளிதாகப் பயன்படுத்தக்கூடிய தளத்தை வழங்க UPM APP நோக்கமாகக் கொண்டுள்ளது.\nபயனர் அனுபவத்தை மேம்படுத்த நாங்கள் தொடர்ந்து பணியாற்றி வருகிறோம்.',
      },
    ],
  },
  communitiesSectionTitle: {
    en: 'Upcoming Communities',
    ta: 'வரவிருக்கும் சமூகங்கள்',
  },
  playStoreLabel: {
    en: 'Official Release: Coming Soon',
    ta: 'அதிகாரப்பூர்வ வெளியீடு: விரைவில்',
  },
  comingSoonBadge: {
    en: 'Coming Soon',
    ta: 'விரைவில் வருகிறது',
  },
  featuresSectionTitle: {
    en: 'Other Upcoming Improvements',
    ta: 'மற்ற வரவிருக்கும் மேம்பாடுகள்',
  },
  footerNotice: {
    en: 'These exciting features are currently under development. Stay connected with UPM APP for upcoming updates!',
    ta: 'இந்த புதிய வசதிகள் தற்போது உருவாக்கப்பட்டு வருகின்றன. மேலும் புதிய அறிவிப்புகளுக்கு UPM APP உடன் இணைந்திருங்கள்!',
  },
  backToSettings: {
    en: 'Back to Settings',
    ta: 'அமைப்புகளுக்குத் திரும்பு',
  },
} as const;

export const UPCOMING_FEATURES_LIST: UpcomingFeatureItem[] = [
  {
    id: 'feat-01-chat',
    number: '01',
    icon: 'chat',
    accentColor: '#EA580C',
    accentBg: '#FFF7ED',
    category: { en: 'Social & Communication', ta: 'சமூகம் & தொடர்பு' },
    title: { en: 'Chat & User Profile', ta: 'அரட்டை & பயனர் சுயவிவரம்' },
    description: {
      en: 'Connect with friends and other UPM APP users through personal profiles and private messaging. Share photos, documents and messages in one place.',
      ta: 'உங்கள் நண்பர்கள் மற்றும் UPM APP பயனர்களுடன் தனிப்பட்ட Profile மற்றும் Chat வசதி மூலம் தொடர்பு கொள்ளலாம். புகைப்படங்கள், ஆவணங்கள் மற்றும் செய்திகளைப் பகிரலாம்.',
    },
  },
  {
    id: 'feat-02-followers',
    number: '02',
    icon: 'followers',
    accentColor: '#2563EB',
    accentBg: '#EFF6FF',
    category: { en: 'Social Networking', ta: 'சமூக வலைப்பின்னல்' },
    title: { en: 'Followers & Following', ta: 'பின்தொடர்பவர்கள் & பின்தொடர்தல்' },
    description: {
      en: 'Follow your favourite people, creators and local businesses. Stay updated with their latest activities and announcements.',
      ta: 'உங்களுக்குப் பிடித்த நபர்கள், Creators மற்றும் உள்ளூர் வணிக நிறுவனங்களை Follow செய்து அவர்களின் புதிய பதிவுகள் மற்றும் அறிவிப்புகளைப் பார்க்கலாம்.',
    },
  },
  {
    id: 'feat-03-emergency-gps',
    number: '03',
    icon: 'emergency',
    accentColor: '#DC2626',
    accentBg: '#FEF2F2',
    category: { en: 'Safety & Emergency', ta: 'பாதுகாப்பு & அவசர உதவி' },
    title: { en: 'Emergency GPS Tracking', ta: 'அவசர GPS கண்காணிப்பு' },
    description: {
      en: 'Access emergency assistance, share your live location with trusted contacts and discover nearby emergency services when needed.',
      ta: 'அவசர காலங்களில் SOS வசதியைப் பயன்படுத்தி, நம்பகமான தொடர்புகளுடன் உங்கள் நேரடி இருப்பிடத்தைப் பகிர்ந்து அருகிலுள்ள அவசர உதவி சேவைகளைக் கண்டறியலாம்.',
    },
  },
  {
    id: 'feat-04-shopping',
    number: '04',
    icon: 'shopping',
    accentColor: '#FF6900',
    accentBg: '#FFF7ED',
    category: { en: 'Shopping & Payments', ta: 'ஷாப்பிங் & கட்டணங்கள்' },
    title: { en: 'Online Shopping & Purchases', ta: 'ஆன்லைன் ஷாப்பிங் & கொள்முதல்' },
    description: {
      en: 'Discover local products and services, explore offers and purchase products online with convenient digital payment options.',
      ta: 'உள்ளூர் பொருட்கள் மற்றும் சேவைகளைக் கண்டறிந்து, சலுகைகளைப் பார்த்து, எளிதான ஆன்லைன் பணப்பரிவர்த்தனை மூலம் பொருட்களை வாங்கலாம்.',
    },
  },
  {
    id: 'feat-05-education',
    number: '05',
    icon: 'education',
    accentColor: '#0D9488',
    accentBg: '#F0FDFA',
    category: { en: 'Education', ta: 'கல்வி' },
    title: { en: 'School & College Registration', ta: 'பள்ளி & கல்லூரி பதிவு' },
    description: {
      en: 'Discover schools and colleges, register with institutions, explore departments and access educational updates and learning resources.',
      ta: 'பள்ளிகள் மற்றும் கல்லூரிகளைத் தேடி, கல்வி நிறுவனங்களில் பதிவு செய்து, துறைகள், கல்வி அறிவிப்புகள் மற்றும் கற்றல் வளங்களைப் பெறலாம்.',
    },
  },
  {
    id: 'feat-06-movies',
    number: '06',
    icon: 'movies',
    accentColor: '#7C3AED',
    accentBg: '#F5F3FF',
    category: { en: 'Entertainment', ta: 'பொழுதுபோக்கு' },
    title: { en: 'Theatre & Movie Ticket Booking', ta: 'திரையரங்கம் & டிக்கெட் முன்பதிவு' },
    description: {
      en: 'Discover nearby theatres, explore movie schedules, select seats and book movie tickets online.',
      ta: 'அருகிலுள்ள திரையரங்குகளைக் கண்டறிந்து, திரைப்பட நேரங்களைப் பார்த்து, இருக்கைகளைத் தேர்ந்தெடுத்து ஆன்லைனில் டிக்கெட் முன்பதிவு செய்யலாம்.',
    },
  },
  {
    id: 'feat-07-ai',
    number: '07',
    icon: 'ai',
    accentColor: '#EA580C',
    accentBg: '#FFF7ED',
    category: { en: 'Artificial Intelligence', ta: 'செயற்கை நுண்ணறிவு' },
    title: { en: 'UPM APP AI Assistant', ta: 'UPM APP AI உதவியாளர்' },
    description: {
      en: 'Meet your smart AI assistant. Search for local services, find useful information and get assistance using simple Tamil or English questions.',
      ta: 'உங்களுக்கான Smart AI உதவியாளர். உள்ளூர் சேவைகள், தேவையான தகவல்கள் மற்றும் பல்வேறு விவரங்களைத் தமிழ் அல்லது ஆங்கிலத்தில் கேட்டு எளிதாகப் பெறலாம்.',
    },
  },
  {
    id: 'feat-08-events',
    number: '08',
    icon: 'events',
    accentColor: '#D97706',
    accentBg: '#FFFBEB',
    category: { en: 'Events & Entertainment', ta: 'நிகழ்ச்சிகள் & பொழுதுபோக்கு' },
    title: { en: 'Events & Ticket Booking', ta: 'நிகழ்ச்சிகள் & டிக்கெட் முன்பதிவு' },
    description: {
      en: 'Discover local events, college functions, concerts and special programs. Register or book tickets online.',
      ta: 'உள்ளூர் நிகழ்ச்சிகள், கல்லூரி விழாக்கள், இசை நிகழ்ச்சிகள் மற்றும் சிறப்பு நிகழ்வுகளைக் கண்டறிந்து ஆன்லைனில் பதிவு செய்யலாம் அல்லது டிக்கெட் முன்பதிவு செய்யலாம்.',
    },
  },
  {
    id: 'feat-09-news',
    number: '09',
    icon: 'news',
    accentColor: '#0284C7',
    accentBg: '#F0F9FF',
    category: { en: 'News & Updates', ta: 'செய்திகள் & அறிவிப்புகள்' },
    title: { en: 'Local News & Alerts', ta: 'உள்ளூர் செய்திகள் & எச்சரிக்கைகள்' },
    description: {
      en: 'Stay informed with local news, important announcements, public alerts and updates from your surrounding areas.',
      ta: 'உங்கள் சுற்றுப்புறங்களில் நடைபெறும் உள்ளூர் செய்திகள், முக்கிய அறிவிப்புகள், பொதுமக்களுக்கான எச்சரிக்கைகள் மற்றும் புதிய தகவல்களை உடனுக்குடன் அறியலாம்.',
    },
  },
  {
    id: 'feat-10-qr',
    number: '10',
    icon: 'qr',
    accentColor: '#111827',
    accentBg: '#F3F4F6',
    category: { en: 'Digital Identity', ta: 'டிஜிட்டல் அடையாளம்' },
    title: { en: 'Digital ID & QR Profile', ta: 'டிஜிட்டல் அடையாளம் & QR சுயவிவரம்' },
    description: {
      en: 'Create your digital profile with a unique QR code. Share your public profile and essential information quickly by scanning the code.',
      ta: 'உங்களுக்கென தனிப்பட்ட QR Code உடன் Digital Profile உருவாக்கலாம். QR Code Scan செய்வதன் மூலம் உங்கள் பொதுவான Profile விவரங்களை எளிதாகப் பகிரலாம்.',
    },
  },
  {
    id: 'feat-11-food',
    number: '11',
    icon: 'food',
    accentColor: '#E11D48',
    accentBg: '#FFF1F2',
    category: { en: 'Food & Restaurants', ta: 'உணவு & உணவகங்கள்' },
    title: { en: 'Food Ordering & Table Booking', ta: 'உணவு ஆர்டர் & மேசை முன்பதிவு' },
    description: {
      en: 'Explore nearby restaurants, browse menus, order food online and reserve restaurant tables conveniently.',
      ta: 'அருகிலுள்ள உணவகங்களைக் கண்டறிந்து, உணவுப் பட்டியலைப் பார்த்து, ஆன்லைனில் உணவு ஆர்டர் செய்து, உணவகங்களில் மேசைகளையும் முன்பதிவு செய்யலாம்.',
    },
  },
  {
    id: 'feat-12-blood',
    number: '12',
    icon: 'blood',
    accentColor: '#B91C1C',
    accentBg: '#FEF2F2',
    category: { en: 'Health & Community', ta: 'சுகாதாரம் & சமூகம்' },
    title: { en: 'Blood Donor Network', ta: 'இரத்த தான நெட்வொர்க்' },
    description: {
      en: 'Connect with blood donors, search by blood group and location, and send emergency blood donation requests.',
      ta: 'இரத்த தானம் செய்பவர்களைக் கண்டறிந்து, இரத்த வகை மற்றும் இருப்பிடத்தின் அடிப்படையில் தேடி, அவசர கால இரத்த தான கோரிக்கைகளை அனுப்பலாம்.',
    },
  },
  {
    id: 'feat-13-sports',
    number: '13',
    icon: 'sports',
    accentColor: '#16A34A',
    accentBg: '#F0FDF4',
    category: { en: 'Sports & Fitness', ta: 'விளையாட்டு & உடற்பயிற்சி' },
    title: { en: 'Sports & Team Registration', ta: 'விளையாட்டு & அணி பதிவு' },
    description: {
      en: 'Discover different sports, register teams, participate in tournaments and manage sports events through UPM APP.',
      ta: 'பல்வேறு விளையாட்டுகளைக் கண்டறிந்து, அணிகளைப் பதிவு செய்து, போட்டிகளில் பங்கேற்று, விளையாட்டு நிகழ்வுகளை UPM APP மூலம் நிர்வகிக்கலாம்.',
    },
  },
  {
    id: 'feat-14-communities',
    number: '14',
    icon: 'communities',
    accentColor: '#EA580C',
    accentBg: '#FFF7ED',
    category: { en: 'Social & Community', ta: 'சமூகம் & குழுக்கள்' },
    title: { en: 'Communities & Groups', ta: 'சமூகங்கள் & குழுக்கள்' },
    description: {
      en: 'Create and join communities based on your interests, location, college, sports and professional activities. Connect and share information with members.',
      ta: 'உங்கள் விருப்பங்கள், இருப்பிடம், கல்லூரி, விளையாட்டு மற்றும் தொழில் சார்ந்த Community-களை உருவாக்கலாம் அல்லது இணைந்து உறுப்பினர்களுடன் தகவல்களைப் பகிரலாம்.',
    },
  },
  {
    id: 'feat-15-gym',
    number: '15',
    icon: 'gym',
    accentColor: '#EA580C',
    accentBg: '#FFF7ED',
    category: { en: 'Health & Fitness', ta: 'ஆரோக்கியம் & உடற்பயிற்சி' },
    title: { en: 'Gym & Fitness Tracking', ta: 'ஜிம் மற்றும் உடற்பயிற்சி கண்காணிப்பு' },
    description: {
      en: 'Track your daily workouts, gym sessions, exercises, weight progress, fitness goals, and personal fitness journey in one place.',
      ta: 'உங்களுடைய தினசரி உடற்பயிற்சி, ஜிம் பயிற்சிகள், எடை மாற்றம், உடற்பயிற்சி இலக்குகள் மற்றும் Fitness Progress ஆகியவற்றை ஒரே இடத்தில் கண்காணிக்கலாம்.',
    },
  },
  {
    id: 'feat-16-habits',
    number: '16',
    icon: 'habits',
    accentColor: '#0D9488',
    accentBg: '#F0FDFA',
    category: { en: 'Productivity & Wellness', ta: 'தினசரி முன்னேற்றம்' },
    title: { en: 'Habit Tracking', ta: 'தினசரி பழக்கவழக்க கண்காணிப்பு' },
    description: {
      en: 'Build better habits and achieve your daily goals. Track reading, drinking water, waking up early, exercise, studying, and other daily activities with reminders and progress tracking.',
      ta: 'தினமும் நல்ல பழக்கங்களை உருவாக்கி தொடர்ந்து பின்பற்றுங்கள். புத்தகம் படித்தல், தண்ணீர் குடித்தல், சீக்கிரம் எழுதல், உடற்பயிற்சி, படிப்பு போன்ற பழக்கங்களை தினசரி கண்காணித்து உங்கள் முன்னேற்றத்தை அறியலாம்.',
    },
  },
  {
    id: 'feat-17-local-updates',
    number: '17',
    icon: 'localUpdates',
    accentColor: '#0284C7',
    accentBg: '#F0F9FF',
    category: { en: 'Regional News & Updates', ta: 'உள்ளூர் செய்திகள் & அறிவிப்புகள்' },
    title: { en: 'Latest Updates & Local News', ta: 'சமீபத்திய செய்திகள் மற்றும் உள்ளூர் அறிவிப்புகள்' },
    description: {
      en: 'Stay updated with the latest local news, important announcements, community updates, public information, and trending updates from Udumalpet, Pollachi, and nearby areas.',
      ta: 'உடுமலைப்பேட்டை, பொள்ளாச்சி மற்றும் சுற்றுப்புறப் பகுதிகளில் நடைபெறும் சமீபத்திய செய்திகள், முக்கிய அறிவிப்புகள், உள்ளூர் நிகழ்வுகள் மற்றும் பொதுமக்களுக்கான தகவல்களை உடனுக்குடன் தெரிந்துகொள்ளலாம்.',
    },
  },
];

export const SPORTS_HIGHLIGHT_MODULE = {
  badge: { en: 'Special Highlight • Sports Module', ta: 'சிறப்பு அறிமுகம் • விளையாட்டுப் பிரிவு' },
  title: { en: 'Sports Tournaments & Team Hub', ta: 'விளையாட்டுப் போட்டிகள் & அணி மையம்' },
  description: {
    en: 'Create your own sports tournaments, register teams and players, manage matches and follow tournament updates – all within UPM APP.',
    ta: 'UPM APP மூலம் நீங்களே விளையாட்டுப் போட்டிகளை உருவாக்கி, அணிகள் மற்றும் வீரர்களைப் பதிவு செய்து, போட்டி அட்டவணைகள், முடிவுகள் மற்றும் புள்ளிப் பட்டியல்களை நிர்வகிக்கலாம்.',
  },
  capabilities: {
    en: [
      'Cricket tournaments',
      'Football tournaments',
      'Volleyball tournaments',
      'Kabaddi tournaments',
      'Badminton tournaments',
      'Team creation and registration',
      'Individual player registration',
      'Tournament schedules',
      'Match fixtures and results',
      'Points table',
      'Team profiles',
      'Tournament announcements',
    ],
    ta: [
      'கிரிக்கெட் போட்டிகள்',
      'கால்பந்து போட்டிகள்',
      'கைப்பந்து (Volleyball) போட்டிகள்',
      'கபடி போட்டிகள்',
      'பூப்பந்து (Badminton) போட்டிகள்',
      'அணி உருவாக்கம் & பதிவு',
      'தனிப்பட்ட வீரர் பதிவு',
      'போட்டி அட்டவணைகள்',
      'போட்டி ஆட்ட விவரங்கள் & முடிவுகள்',
      'புள்ளிப் பட்டியல்',
      'அணி சுயவிவரங்கள்',
      'போட்டி அறிவிப்புகள்',
    ],
  },
} as const;

export const COMMUNITY_HIGHLIGHT_MODULE = {
  badge: { en: 'Special Highlight • Community Module', ta: 'சிறப்பு அறிமுகம் • சமூகப் பிரிவு' },
  title: { en: 'Communities & Interest Groups', ta: 'சமூகங்கள் & ஆர்வக் குழுக்கள்' },
  description: {
    en: 'Build your own community, connect with like-minded people and share information in one place.',
    ta: 'உங்களுக்குப் பிடித்த தலைப்புகளில் Community உருவாக்கி, ஒரே ஆர்வமுள்ள நபர்களுடன் இணைந்து தகவல்களைப் பகிரலாம்.',
  },
  capabilities: {
    en: [
      'Create a community',
      'Join existing communities',
      'Location-based communities',
      'College and student communities',
      'Sports communities',
      'Business communities',
      'Community announcements',
      'Group discussions',
      'Community administrators and moderators',
    ],
    ta: [
      'புதிய Community உருவாக்குதல்',
      'இருக்கும் Community-களில் இணைதல்',
      'இருப்பிடம் சார்ந்த சமூகங்கள்',
      'கல்லூரி & மாணவர் சமூகங்கள்',
      'விளையாட்டு சமூகங்கள்',
      'வணிக சமூகங்கள்',
      'சமூக அறிவிப்புகள்',
      'குழு விவாதங்கள்',
      'சமூக நிர்வாகிகள் & மதிப்பீட்டாளர்கள்',
    ],
  },
} as const;
