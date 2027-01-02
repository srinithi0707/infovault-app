import { MenuIconKey } from './menuCategories';

export interface NearbyCategoryItem {
  id: string;
  name: string;
  icon: MenuIconKey;
  isEmergency?: boolean;
  officialEmergencyNumber?: string;
  officialEmergencyLabel?: string;
  keywords: string[];
}

export const EMERGENCY_NEARBY_CATEGORIES: NearbyCategoryItem[] = [
  {
    id: 'nc-3',
    name: 'Ambulance',
    icon: 'ambulance',
    isEmergency: true,
    officialEmergencyNumber: '108',
    officialEmergencyLabel: 'National Ambulance Helpline (108)',
    keywords: ['ambulance', '108', 'icu', 'patient transport'],
  },
  {
    id: 'nc-4',
    name: 'Hospital',
    icon: 'hospital',
    isEmergency: true,
    officialEmergencyNumber: '108',
    officialEmergencyLabel: 'Emergency Medical Helpline (108)',
    keywords: ['hospital', 'trauma', 'clinic', 'emergency'],
  },
  {
    id: 'nc-7',
    name: 'Police',
    icon: 'shield-alert',
    isEmergency: true,
    officialEmergencyNumber: '100',
    officialEmergencyLabel: 'Police Emergency Helpline (100 / 112)',
    keywords: ['police', 'station', '100', '112'],
  },
  {
    id: 'nc-8',
    name: 'Fire & Rescue',
    icon: 'flame',
    isEmergency: true,
    officialEmergencyNumber: '101',
    officialEmergencyLabel: 'Fire & Rescue Helpline (101)',
    keywords: ['fire', 'rescue', '101'],
  },
  {
    id: 'nc-9',
    name: 'Blood Donors',
    icon: 'heart-pulse',
    isEmergency: true,
    officialEmergencyNumber: '104',
    officialEmergencyLabel: 'Medical & Blood Helpline (104)',
    keywords: ['blood', 'donor', 'bank'],
  },
  {
    id: 'nc-ems',
    name: 'Emergency Medical Services',
    icon: 'stethoscope',
    isEmergency: true,
    officialEmergencyNumber: '108',
    officialEmergencyLabel: 'Emergency Medical Helpline (108)',
    keywords: ['emergency', 'medical', '108', 'first aid'],
  },
];

export const OTHER_NEARBY_CATEGORIES: NearbyCategoryItem[] = [
  { id: 'nc-12', name: 'Mechanics', icon: 'wrench', keywords: ['mechanic', 'garage', 'bike', 'car'] },
  { id: 'nc-10', name: 'Electricians', icon: 'zap', keywords: ['electrician', 'wiring', 'electrical'] },
  { id: 'nc-11', name: 'Plumbers', icon: 'droplets', keywords: ['plumber', 'plumbing', 'pipe'] },
  { id: 'nc-13', name: 'Carpenters', icon: 'axe', keywords: ['carpenter', 'woodcraft', 'furniture'] },
  { id: 'nc-18', name: 'Taxi Services', icon: 'car-taxi-front', keywords: ['taxi', 'cab', 'drop'] },
  { id: 'nc-19', name: 'Auto Services', icon: 'bike', keywords: ['auto', 'rickshaw'] },
  { id: 'nc-6', name: 'Medical Shops', icon: 'pill', keywords: ['medical', 'pharmacy', 'chemist'] },
  { id: 'nc-1', name: 'Shops', icon: 'shopping-bag', keywords: ['shop', 'supermarket', 'textile', 'grocery'] },
  { id: 'nc-repair', name: 'Repair Services', icon: 'wrench', keywords: ['repair', 'ac', 'tv', 'fridge', 'mobile'] },
  { id: 'nc-23', name: 'Home Services', icon: 'home', keywords: ['home', 'cleaning', 'painting'] },
  { id: 'nc-edu', name: 'Education', icon: 'graduation-cap', keywords: ['education', 'tuition', 'academy', 'college'] },
  { id: 'nc-24', name: 'Other Services', icon: 'user-cog', keywords: ['service', 'photography', 'events'] },
];

export const NEARBY_CATEGORIES: NearbyCategoryItem[] = [
  ...EMERGENCY_NEARBY_CATEGORIES,
  ...OTHER_NEARBY_CATEGORIES,
];
