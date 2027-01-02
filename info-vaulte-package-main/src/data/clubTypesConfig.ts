export type ClubGroupKey =
  | 'social_service'
  | 'sports_fitness'
  | 'cultural_creative'
  | 'youth_education_professional';

export type ClubSchemaTemplateKey =
  | 'rotary'
  | 'lions'
  | 'rotaract'
  | 'inner_wheel'
  | 'leo'
  | 'sports'
  | 'cultural'
  | 'youth_pro'
  | 'other';

export interface ClubTypeDefinition {
  id: string;
  name: string;
  group: ClubGroupKey;
  groupLabel: string;
  template: ClubSchemaTemplateKey;
  icon: string;
}

export interface ClubDynamicFieldDef {
  key: string;
  label: string;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'numeric';
  required?: boolean;
  section: 'typeSpecific' | 'leadership' | 'meeting' | 'activities';
}

export interface ClubAchievementItem {
  id: string;
  title: string;
  description: string;
  dateOrYear: string;
  image?: string | null;
}

export interface ClubActivityItem {
  id: string;
  name: string;
  category?: string;
  description: string;
  date: string;
  location: string;
  status: string;
  images: string[];
}

export const CLUB_ACTIVITY_TYPES = [
  'Community Service',
  'Blood Donation',
  'Educational Support',
  'Medical Camps',
  'Environmental Activities',
  'Youth Development',
  'Sports Events',
  'Cultural Events',
  'Social Welfare',
] as const;

export const MAX_CLUB_ACHIEVEMENTS = 5;

export const CLUB_SUPPORTED_LOCATIONS = [
  'Udumalpet',
  'Palani',
  'Pollachi',
  'Madathukulam',
] as const;

export const CLUB_TYPES_47: ClubTypeDefinition[] = [
  // Social Service & International Clubs
  { id: 'club-cat-rotary', name: 'Rotary Club', group: 'social_service', groupLabel: 'Social Service & International Clubs', template: 'rotary', icon: 'award' },
  { id: 'club-cat-lions', name: 'Lions Club', group: 'social_service', groupLabel: 'Social Service & International Clubs', template: 'lions', icon: 'award' },
  { id: 'club-cat-rotaract', name: 'Rotaract Club', group: 'social_service', groupLabel: 'Social Service & International Clubs', template: 'rotaract', icon: 'award' },
  { id: 'club-cat-inner-wheel', name: 'Inner Wheel Club', group: 'social_service', groupLabel: 'Social Service & International Clubs', template: 'inner_wheel', icon: 'heart-handshake' },
  { id: 'club-cat-leo', name: 'Leo Club', group: 'social_service', groupLabel: 'Social Service & International Clubs', template: 'leo', icon: 'award' },
  { id: 'club-cat-jci', name: 'JCI / Junior Chamber Club', group: 'social_service', groupLabel: 'Social Service & International Clubs', template: 'youth_pro', icon: 'briefcase' },
  { id: 'club-cat-round-table', name: 'Round Table Club', group: 'social_service', groupLabel: 'Social Service & International Clubs', template: 'youth_pro', icon: 'users' },
  { id: 'club-cat-jaycees', name: 'Jaycees Club', group: 'social_service', groupLabel: 'Social Service & International Clubs', template: 'youth_pro', icon: 'users' },
  { id: 'club-cat-community', name: 'Community Club', group: 'social_service', groupLabel: 'Social Service & International Clubs', template: 'youth_pro', icon: 'heart-handshake' },
  { id: 'club-cat-community-service', name: 'Community Service Club', group: 'social_service', groupLabel: 'Social Service & International Clubs', template: 'youth_pro', icon: 'heart-handshake' },
  { id: 'club-cat-social-service', name: 'Social Service Club', group: 'social_service', groupLabel: 'Social Service & International Clubs', template: 'youth_pro', icon: 'heart-handshake' },
  { id: 'club-cat-social-welfare', name: 'Social Welfare Club', group: 'social_service', groupLabel: 'Social Service & International Clubs', template: 'youth_pro', icon: 'heart-handshake' },

  // Cultural & Creative Clubs
  { id: 'club-cat-cultural-club', name: 'Cultural Club', group: 'cultural_creative', groupLabel: 'Cultural & Creative Clubs', template: 'cultural', icon: 'sparkles' },
  { id: 'club-cat-music-club', name: 'Music Club', group: 'cultural_creative', groupLabel: 'Cultural & Creative Clubs', template: 'cultural', icon: 'sparkles' },
  { id: 'club-cat-dance', name: 'Dance Club', group: 'cultural_creative', groupLabel: 'Cultural & Creative Clubs', template: 'cultural', icon: 'sparkles' },
  { id: 'club-cat-arts', name: 'Arts Club', group: 'cultural_creative', groupLabel: 'Cultural & Creative Clubs', template: 'cultural', icon: 'sparkles' },
  { id: 'club-cat-drama', name: 'Drama Club', group: 'cultural_creative', groupLabel: 'Cultural & Creative Clubs', template: 'cultural', icon: 'sparkles' },
  { id: 'club-cat-photography', name: 'Photography Club', group: 'cultural_creative', groupLabel: 'Cultural & Creative Clubs', template: 'cultural', icon: 'sparkles' },
  { id: 'club-cat-literature', name: 'Literature Club', group: 'cultural_creative', groupLabel: 'Cultural & Creative Clubs', template: 'cultural', icon: 'graduation-cap' },
  { id: 'club-cat-reading', name: 'Reading Club', group: 'cultural_creative', groupLabel: 'Cultural & Creative Clubs', template: 'cultural', icon: 'graduation-cap' },
  { id: 'club-cat-heritage', name: 'Heritage Club', group: 'cultural_creative', groupLabel: 'Cultural & Creative Clubs', template: 'cultural', icon: 'sparkles' },

  // Youth, Education & Professional Clubs
  { id: 'club-cat-youth-club', name: 'Youth Club', group: 'youth_education_professional', groupLabel: 'Youth, Education & Professional Clubs', template: 'youth_pro', icon: 'users' },
  { id: 'club-cat-students', name: 'Students Club', group: 'youth_education_professional', groupLabel: 'Youth, Education & Professional Clubs', template: 'youth_pro', icon: 'graduation-cap' },
  { id: 'club-cat-alumni', name: 'Alumni Club', group: 'youth_education_professional', groupLabel: 'Youth, Education & Professional Clubs', template: 'youth_pro', icon: 'graduation-cap' },
  { id: 'club-cat-science', name: 'Science Club', group: 'youth_education_professional', groupLabel: 'Youth, Education & Professional Clubs', template: 'youth_pro', icon: 'graduation-cap' },
  { id: 'club-cat-technology', name: 'Technology Club', group: 'youth_education_professional', groupLabel: 'Youth, Education & Professional Clubs', template: 'youth_pro', icon: 'briefcase' },
  { id: 'club-cat-entrepreneurship', name: 'Entrepreneurship Club', group: 'youth_education_professional', groupLabel: 'Youth, Education & Professional Clubs', template: 'youth_pro', icon: 'briefcase' },
  { id: 'club-cat-business', name: 'Business Club', group: 'youth_education_professional', groupLabel: 'Youth, Education & Professional Clubs', template: 'youth_pro', icon: 'briefcase' },
  { id: 'club-cat-professional-association', name: 'Professional Association Club', group: 'youth_education_professional', groupLabel: 'Youth, Education & Professional Clubs', template: 'youth_pro', icon: 'briefcase' },
  { id: 'club-cat-nature', name: 'Nature Club', group: 'youth_education_professional', groupLabel: 'Youth, Education & Professional Clubs', template: 'youth_pro', icon: 'sparkles' },
  { id: 'club-cat-environment', name: 'Environmental Club', group: 'youth_education_professional', groupLabel: 'Youth, Education & Professional Clubs', template: 'youth_pro', icon: 'sparkles' },
  { id: 'club-cat-hobby', name: 'Hobby Club', group: 'youth_education_professional', groupLabel: 'Youth, Education & Professional Clubs', template: 'cultural', icon: 'sparkles' },
  { id: 'club-cat-other', name: 'Other Club', group: 'youth_education_professional', groupLabel: 'Youth, Education & Professional Clubs', template: 'other', icon: 'award' },
];

export const CLUB_TYPE_NAMES_47: string[] = CLUB_TYPES_47.map((c) => c.name);

export const CLUB_FIELD_SCHEMAS: Record<ClubSchemaTemplateKey, ClubDynamicFieldDef[]> = {
  rotary: [
    { key: 'rotaryClubId', label: 'Rotary Club ID (optional)', placeholder: 'e.g., 12345', section: 'typeSpecific' },
    { key: 'rotaryDistrict', label: 'Rotary District', placeholder: 'e.g., RI District 3201', section: 'typeSpecific' },
    { key: 'rotaryZone', label: 'Rotary Zone', placeholder: 'e.g., Zone 6', section: 'typeSpecific' },
    { key: 'rotaryRegion', label: 'Rotary Region (if applicable)', placeholder: 'e.g., Region 2', section: 'typeSpecific' },
    { key: 'rotaryYear', label: 'Rotary Year', placeholder: 'e.g., 2025-26', section: 'typeSpecific' },
    { key: 'presidentName', label: 'Club President Name', placeholder: 'President full name', section: 'leadership' },
    { key: 'secretaryName', label: 'Secretary Name', placeholder: 'Secretary full name', section: 'leadership' },
    { key: 'treasurerName', label: 'Treasurer Name', placeholder: 'Treasurer full name', section: 'leadership' },
    { key: 'pastPresidentName', label: 'Past President Name (optional)', placeholder: 'Immediate Past President', section: 'leadership' },
    { key: 'membershipCount', label: 'Membership Count', placeholder: 'e.g., 45', keyboardType: 'numeric', section: 'typeSpecific' },
    { key: 'meetingDay', label: 'Club Meeting Day', placeholder: 'e.g., Every Thursday', section: 'meeting' },
    { key: 'meetingTime', label: 'Meeting Time', placeholder: 'e.g., 7:00 PM', section: 'meeting' },
    { key: 'meetingLocation', label: 'Meeting Location', placeholder: 'Venue / Hall name', section: 'meeting' },
    { key: 'mainActivities', label: 'Main Activities', placeholder: 'Key weekly/monthly club activities', multiline: true, section: 'activities' },
    { key: 'communityServiceActivities', label: 'Community Service Activities', placeholder: 'Community outreach, camps, literacy...', multiline: true, section: 'activities' },
    { key: 'membershipInformation', label: 'Membership Information', placeholder: 'How to join, eligibility, membership benefits', multiline: true, section: 'typeSpecific' },
  ],
  lions: [
    { key: 'lionsClubId', label: 'Lions Club ID (optional)', placeholder: 'e.g., 67890', section: 'typeSpecific' },
    { key: 'lionsDistrict', label: 'Lions District', placeholder: 'e.g., District 324B4', section: 'typeSpecific' },
    { key: 'multipleDistrict', label: 'Multiple District (if applicable)', placeholder: 'e.g., MD 324', section: 'typeSpecific' },
    { key: 'region', label: 'Region', placeholder: 'e.g., Region IV', section: 'typeSpecific' },
    { key: 'zone', label: 'Zone', placeholder: 'e.g., Zone 2', section: 'typeSpecific' },
    { key: 'lionsYear', label: 'Lions Year', placeholder: 'e.g., 2025-26', section: 'typeSpecific' },
    { key: 'presidentName', label: 'Club President Name', placeholder: 'President full name', section: 'leadership' },
    { key: 'secretaryName', label: 'Secretary Name', placeholder: 'Secretary full name', section: 'leadership' },
    { key: 'treasurerName', label: 'Treasurer Name', placeholder: 'Treasurer full name', section: 'leadership' },
    { key: 'membershipCount', label: 'Membership Count', placeholder: 'e.g., 50', keyboardType: 'numeric', section: 'typeSpecific' },
    { key: 'meetingDay', label: 'Meeting Day', placeholder: 'e.g., 2nd & 4th Wednesday', section: 'meeting' },
    { key: 'meetingTime', label: 'Meeting Time', placeholder: 'e.g., 7:30 PM', section: 'meeting' },
    { key: 'meetingLocation', label: 'Meeting Location', placeholder: 'Venue / Hall name', section: 'meeting' },
    { key: 'communityServiceActivities', label: 'Community Service Activities', placeholder: 'Vision, hunger, diabetes, environment...', multiline: true, section: 'activities' },
    { key: 'mainProjects', label: 'Main Projects', placeholder: 'Signature annual projects', multiline: true, section: 'activities' },
  ],
  rotaract: [
    { key: 'rotaractClubId', label: 'Rotaract Club ID (optional)', placeholder: 'e.g., 98765', section: 'typeSpecific' },
    { key: 'rotaryDistrict', label: 'Rotary District', placeholder: 'e.g., RID 3201', section: 'typeSpecific' },
    { key: 'rotaractDistrict', label: 'Rotaract District', placeholder: 'e.g., Rotaract District 3201', section: 'typeSpecific' },
    { key: 'sponsoringRotaryClub', label: 'Club Sponsoring Rotary Club', placeholder: 'e.g., Rotary Club of Udumalpet', section: 'typeSpecific' },
    { key: 'rotaractZone', label: 'Rotaract Zone (if applicable)', placeholder: 'e.g., Zone 3', section: 'typeSpecific' },
    { key: 'rotaractYear', label: 'Rotaract Year', placeholder: 'e.g., 2025-26', section: 'typeSpecific' },
    { key: 'presidentName', label: 'Club President Name', placeholder: 'President full name', section: 'leadership' },
    { key: 'vicePresidentName', label: 'Vice President Name', placeholder: 'Vice President full name', section: 'leadership' },
    { key: 'secretaryName', label: 'Secretary Name', placeholder: 'Secretary full name', section: 'leadership' },
    { key: 'jointSecretaryName', label: 'Joint Secretary Name', placeholder: 'Joint Secretary full name', section: 'leadership' },
    { key: 'treasurerName', label: 'Treasurer Name', placeholder: 'Treasurer full name', section: 'leadership' },
    { key: 'membershipCount', label: 'Membership Count', placeholder: 'e.g., 60', keyboardType: 'numeric', section: 'typeSpecific' },
    { key: 'meetingDay', label: 'Club Meeting Day', placeholder: 'e.g., Every Sunday', section: 'meeting' },
    { key: 'meetingTime', label: 'Meeting Time', placeholder: 'e.g., 10:00 AM', section: 'meeting' },
    { key: 'meetingLocation', label: 'Meeting Location', placeholder: 'Venue / College / Hall', section: 'meeting' },
    { key: 'youthActivities', label: 'Youth Activities', placeholder: 'Youth leadership, fellowships, competitions...', multiline: true, section: 'activities' },
    { key: 'communityProjects', label: 'Community Projects', placeholder: 'Blood camps, rural upliftment, tree planting...', multiline: true, section: 'activities' },
    { key: 'professionalDevelopmentActivities', label: 'Professional Development Activities', placeholder: 'Workshops, career talks, skill sessions...', multiline: true, section: 'activities' },
  ],
  inner_wheel: [
    { key: 'innerWheelClubId', label: 'Inner Wheel Club ID (optional)', placeholder: 'e.g., IW-102', section: 'typeSpecific' },
    { key: 'innerWheelDistrict', label: 'Inner Wheel District', placeholder: 'e.g., District 320', section: 'typeSpecific' },
    { key: 'region', label: 'Region (if applicable)', placeholder: 'e.g., Region A', section: 'typeSpecific' },
    { key: 'innerWheelYear', label: 'Inner Wheel Year', placeholder: 'e.g., 2025-26', section: 'typeSpecific' },
    { key: 'presidentName', label: 'Club President Name', placeholder: 'President full name', section: 'leadership' },
    { key: 'secretaryName', label: 'Secretary Name', placeholder: 'Secretary full name', section: 'leadership' },
    { key: 'treasurerName', label: 'Treasurer Name', placeholder: 'Treasurer full name', section: 'leadership' },
    { key: 'membershipCount', label: 'Membership Count', placeholder: 'e.g., 35', keyboardType: 'numeric', section: 'typeSpecific' },
    { key: 'meetingDay', label: 'Meeting Day', placeholder: 'e.g., 1st Tuesday', section: 'meeting' },
    { key: 'meetingTime', label: 'Meeting Time', placeholder: 'e.g., 4:00 PM', section: 'meeting' },
    { key: 'meetingLocation', label: 'Meeting Location', placeholder: 'Venue / Hall name', section: 'meeting' },
    { key: 'communityServiceProjects', label: 'Community Service Projects', placeholder: 'Women empowerment, education, health...', multiline: true, section: 'activities' },
    { key: 'socialWelfareActivities', label: 'Social Welfare Activities', placeholder: 'Charity drives, hospital support...', multiline: true, section: 'activities' },
  ],
  leo: [
    { key: 'leoClubId', label: 'Leo Club ID (optional)', placeholder: 'e.g., LEO-405', section: 'typeSpecific' },
    { key: 'lionsSponsoringClub', label: 'Lions Sponsoring Club', placeholder: 'e.g., Lions Club of Palani', section: 'typeSpecific' },
    { key: 'leoDistrict', label: 'Leo District', placeholder: 'e.g., Leo District 324', section: 'typeSpecific' },
    { key: 'leoYear', label: 'Leo Year', placeholder: 'e.g., 2025-26', section: 'typeSpecific' },
    { key: 'presidentName', label: 'President Name', placeholder: 'President full name', section: 'leadership' },
    { key: 'secretaryName', label: 'Secretary Name', placeholder: 'Secretary full name', section: 'leadership' },
    { key: 'treasurerName', label: 'Treasurer Name', placeholder: 'Treasurer full name', section: 'leadership' },
    { key: 'membershipCount', label: 'Membership Count', placeholder: 'e.g., 40', keyboardType: 'numeric', section: 'typeSpecific' },
    { key: 'meetingDetails', label: 'Meeting Details', placeholder: 'Day, time & venue', multiline: true, section: 'meeting' },
    { key: 'youthProjects', label: 'Youth Projects', placeholder: 'Leadership & youth programs', multiline: true, section: 'activities' },
    { key: 'communityActivities', label: 'Community Activities', placeholder: 'Service camps & social initiatives', multiline: true, section: 'activities' },
  ],
  sports: [
    { key: 'sportsCategory', label: 'Sports Category', placeholder: 'e.g., Cricket, Tennis, Athletics', section: 'typeSpecific' },
    { key: 'affiliatedAssociation', label: 'Affiliated Association (optional)', placeholder: 'e.g., Tamil Nadu Cricket Association', section: 'typeSpecific' },
    { key: 'registrationNumber', label: 'Registration Number (optional)', placeholder: 'Club / Academy registration no.', section: 'typeSpecific' },
    { key: 'presidentOrOwnerName', label: 'Club President / Owner Name', placeholder: 'President or owner name', section: 'leadership' },
    { key: 'coachName', label: 'Coach Name', placeholder: 'Head coach name', section: 'leadership' },
    { key: 'teamCaptain', label: 'Team Captain (optional)', placeholder: 'Current team captain', section: 'leadership' },
    { key: 'numberOfMembers', label: 'Number of Members', placeholder: 'e.g., 85', keyboardType: 'numeric', section: 'typeSpecific' },
    { key: 'trainingLocation', label: 'Training Location', placeholder: 'Ground / Stadium / Court name', section: 'meeting' },
    { key: 'trainingDays', label: 'Training Days', placeholder: 'e.g., Mon - Sat', section: 'meeting' },
    { key: 'trainingTimings', label: 'Training Timings', placeholder: 'e.g., 6:00 AM - 8:30 AM & 4:30 PM - 7:00 PM', section: 'meeting' },
    { key: 'ageGroups', label: 'Age Groups', placeholder: 'e.g., U-14, U-19, Seniors', section: 'typeSpecific' },
    { key: 'availableFacilities', label: 'Available Facilities', placeholder: 'Turf, floodlights, gym, locker rooms...', multiline: true, section: 'typeSpecific' },
  ],
  cultural: [
    { key: 'disciplineType', label: 'Club Focus / Discipline', placeholder: 'e.g., Classical Music, Street Photography', section: 'typeSpecific' },
    { key: 'registrationOrAffiliation', label: 'Registration / Affiliation (optional)', placeholder: 'Cultural body / trust registration', section: 'typeSpecific' },
    { key: 'founderOrPresidentName', label: 'Founder / President Name', placeholder: 'Founder or president name', section: 'leadership' },
    { key: 'coordinatorName', label: 'Coordinator Name', placeholder: 'Program coordinator name', section: 'leadership' },
    { key: 'membershipCount', label: 'Membership Count', placeholder: 'e.g., 55', keyboardType: 'numeric', section: 'typeSpecific' },
    { key: 'meetingLocation', label: 'Meeting Location', placeholder: 'Studio / Auditorium / Hall', section: 'meeting' },
    { key: 'meetingDays', label: 'Meeting Days', placeholder: 'e.g., Weekends / Every Saturday', section: 'meeting' },
    { key: 'mainActivities', label: 'Main Activities', placeholder: 'Workshops, rehearsals, exhibitions...', multiline: true, section: 'activities' },
    { key: 'eventsConducted', label: 'Events Conducted', placeholder: 'Annual fest, concerts, competitions...', multiline: true, section: 'activities' },
  ],
  youth_pro: [
    { key: 'organizationOrInstitution', label: 'Organization / Institution (optional)', placeholder: 'College, chapter, or parent body', section: 'typeSpecific' },
    { key: 'presidentOrHeadName', label: 'President / Head Name', placeholder: 'President or chapter head name', section: 'leadership' },
    { key: 'secretaryName', label: 'Secretary Name', placeholder: 'Secretary full name', section: 'leadership' },
    { key: 'coordinatorName', label: 'Coordinator Name', placeholder: 'Coordinator full name', section: 'leadership' },
    { key: 'membershipCount', label: 'Membership Count', placeholder: 'e.g., 75', keyboardType: 'numeric', section: 'typeSpecific' },
    { key: 'meetingLocation', label: 'Meeting Location', placeholder: 'Meeting hall / campus / venue', section: 'meeting' },
    { key: 'mainActivities', label: 'Main Activities', placeholder: 'Regular club activities & initiatives', multiline: true, section: 'activities' },
    { key: 'programsConducted', label: 'Programs Conducted', placeholder: 'Seminars, drives, networking events...', multiline: true, section: 'activities' },
  ],
  other: [
    { key: 'customClubType', label: 'Club Type / Custom Type', placeholder: 'Specify your club category', section: 'typeSpecific' },
    { key: 'founderOrPresident', label: 'Founder / President', placeholder: 'Founder or president name', section: 'leadership' },
    { key: 'secretaryName', label: 'Secretary', placeholder: 'Secretary full name', section: 'leadership' },
    { key: 'membershipCount', label: 'Membership Count', placeholder: 'e.g., 30', keyboardType: 'numeric', section: 'typeSpecific' },
    { key: 'meetingDetails', label: 'Meeting Details', placeholder: 'Day, time & venue', multiline: true, section: 'meeting' },
    { key: 'mainActivities', label: 'Main Activities', placeholder: 'Describe primary club activities', multiline: true, section: 'activities' },
  ],
};

export function resolveClubTypeDefinition(clubTypeName?: string | null): ClubTypeDefinition {
  const normalized = String(clubTypeName || '').trim().toLowerCase();
  const exact = CLUB_TYPES_47.find((c) => c.name.toLowerCase() === normalized);
  if (exact) return exact;

  if (normalized.includes('rotaract')) {
    return CLUB_TYPES_47.find((c) => c.template === 'rotaract')!;
  }
  if (normalized.includes('rotary')) {
    return CLUB_TYPES_47.find((c) => c.template === 'rotary')!;
  }
  if (normalized.includes('inner wheel')) {
    return CLUB_TYPES_47.find((c) => c.template === 'inner_wheel')!;
  }
  if (normalized.includes('lions')) {
    return CLUB_TYPES_47.find((c) => c.template === 'lions')!;
  }
  if (normalized.includes('leo')) {
    return CLUB_TYPES_47.find((c) => c.template === 'leo')!;
  }
  if (
    normalized.includes('sport') ||
    normalized.includes('cricket') ||
    normalized.includes('football') ||
    normalized.includes('volleyball') ||
    normalized.includes('badminton') ||
    normalized.includes('tennis') ||
    normalized.includes('chess') ||
    normalized.includes('athletics') ||
    normalized.includes('cycling') ||
    normalized.includes('fitness') ||
    normalized.includes('martial') ||
    normalized.includes('silambam') ||
    normalized.includes('karate') ||
    normalized.includes('academy')
  ) {
    return CLUB_TYPES_47.find((c) => c.template === 'sports')!;
  }
  if (
    normalized.includes('cultural') ||
    normalized.includes('music') ||
    normalized.includes('dance') ||
    normalized.includes('art') ||
    normalized.includes('drama') ||
    normalized.includes('photo') ||
    normalized.includes('literature') ||
    normalized.includes('reading') ||
    normalized.includes('heritage') ||
    normalized.includes('hobby')
  ) {
    return CLUB_TYPES_47.find((c) => c.template === 'cultural')!;
  }
  if (normalized === 'other' || normalized === 'other club') {
    return CLUB_TYPES_47.find((c) => c.template === 'other')!;
  }
  return CLUB_TYPES_47.find((c) => c.name === 'Youth Club')!;
}

export function getClubFieldsForType(
  clubTypeName?: string | null,
  adminExtraFields?: ClubDynamicFieldDef[]
): ClubDynamicFieldDef[] {
  const def = resolveClubTypeDefinition(clubTypeName);
  const base = CLUB_FIELD_SCHEMAS[def.template] || CLUB_FIELD_SCHEMAS.other;
  if (!adminExtraFields || adminExtraFields.length === 0) {
    return base;
  }
  const existingKeys = new Set(base.map((f) => f.key));
  const merged = [...base];
  for (const extra of adminExtraFields) {
    if (extra.key && extra.label && !existingKeys.has(extra.key)) {
      merged.push(extra);
      existingKeys.add(extra.key);
    }
  }
  return merged;
}
