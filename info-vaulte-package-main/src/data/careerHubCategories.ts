export type CareerHubMainCategoryId =
  | 'normal-portfolio'
  | 'it-professionals'
  | 'influencers-digital-marketing'
  | 'youtubers'
  | 'instagram-influencers'
  | 'couples'
  | 'friends'
  | 'teams'
  | 'professionals'
  | 'companies'
  | 'sports-players'
  | 'photography-video-editing'
  | 'esports-players'
  | 'students-college'
  | 'family'
  | 'fitness-persons'
  | 'other-business-profiles';

export interface CareerHubCategoryDef {
  id: CareerHubMainCategoryId;
  name: string;
  subtitle: string;
  icon: string;
}

export const CAREER_HUB_MAIN_CATEGORIES: CareerHubCategoryDef[] = [
  {
    id: 'normal-portfolio',
    name: 'Professional / Normal Portfolio Profile',
    subtitle: 'Simple portfolio with username, name, photo & bio (₹555)',
    icon: 'briefcase',
  },
  {
    id: 'it-professionals',
    name: 'IT Professionals',
    subtitle: 'Developers, engineers, designers & tech specialists',
    icon: 'code',
  },
  {
    id: 'influencers-digital-marketing',
    name: 'Influencers & Digital Marketing',
    subtitle: 'Creators, social media marketers & brand promoters',
    icon: 'megaphone',
  },
  {
    id: 'sports-players',
    name: 'Sports Players',
    subtitle: 'Athletes, players, coaches & club representatives',
    icon: 'trophy',
  },
  {
    id: 'photography-video-editing',
    name: 'Photography & Video Editing',
    subtitle: 'Photographers by genre & professional video editors',
    icon: 'camera',
  },
  {
    id: 'esports-players',
    name: 'E-sports Players',
    subtitle: 'Individual competitive players & E-sports teams',
    icon: 'gamepad-2',
  },
  {
    id: 'students-college',
    name: 'Students & College',
    subtitle: 'Student portfolios & college profiles',
    icon: 'graduation-cap',
  },
  {
    id: 'youtubers',
    name: 'YouTubers',
    subtitle: 'YouTube channels, video creators & content niches',
    icon: 'youtube',
  },
  {
    id: 'instagram-influencers',
    name: 'Instagram Influencers',
    subtitle: 'Instagram creators, reels artists & brand ambassadors',
    icon: 'instagram',
  },
  {
    id: 'couples',
    name: 'Couples',
    subtitle: 'Couple profiles, shared stories & partner socials',
    icon: 'heart',
  },
  {
    id: 'friends',
    name: 'Friends',
    subtitle: 'Friend groups & squads (up to 5 members)',
    icon: 'users',
  },
  {
    id: 'teams',
    name: 'Teams',
    subtitle: 'Creative, sports & project teams (up to 15 members)',
    icon: 'users',
  },
  {
    id: 'professionals',
    name: 'Professionals',
    subtitle: 'Independent specialists, consultants & skilled experts',
    icon: 'briefcase',
  },
  {
    id: 'companies',
    name: 'Companies',
    subtitle: 'Local companies, agencies & registered organizations',
    icon: 'building-2',
  },
  {
    id: 'family',
    name: 'Family',
    subtitle: 'Family profiles, shared family stories & memories',
    icon: 'heart',
  },
  {
    id: 'fitness-persons',
    name: 'Fitness Persons',
    subtitle: 'Fitness trainers, athletes, gym coaches & fitness photos',
    icon: 'dumbbell',
  },
  {
    id: 'other-business-profiles',
    name: 'Other Business Profiles',
    subtitle: 'Flexible custom business & professional profiles',
    icon: 'briefcase',
  },
];

export const PHOTOGRAPHY_GENRES: string[] = [
  'Wedding Photography',
  'Candid Photography',
  'Portrait Photography',
  'Fashion Photography',
  'Product Photography',
  'Event Photography',
  'Wildlife Photography',
  'Nature Photography',
  'Food Photography',
  'Travel Photography',
  'Commercial Photography',
  'Other Photography',
];

export const MAX_CAREER_PROFILE_POSTS = 5;
export const ALLOWED_POSTER_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
