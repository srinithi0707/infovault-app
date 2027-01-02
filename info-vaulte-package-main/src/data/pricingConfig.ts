export interface ResolvedPricingInfo {
  pricingKey: string;
  label: string;
  priceInr: number;
  rankingTotalInr?: number | null;
  rankingUpgradeInr?: number | null;
}

export const SINGLE_POSTER_PRICE_INR = 10;
export const POSTER_PACKAGE_PRICE_INR = 55;

export function resolveBusinessPricing(category?: string | null): ResolvedPricingInfo {
  const c = String(category || '').trim().toLowerCase();
  if (c === 'shops' || c === 'shop' || c.includes('shop') || c.includes('store')) {
    return { pricingKey: 'shops', label: 'Shop Profile Creation', priceInr: 55, rankingTotalInr: 255, rankingUpgradeInr: 200 };
  }
  if (c.includes('club')) {
    return { pricingKey: 'clubs', label: 'Clubs Profile Creation', priceInr: 155, rankingTotalInr: 255, rankingUpgradeInr: 100 };
  }
  if (c.includes('real_estate') || c.includes('real estate') || c.includes('construction')) {
    return { pricingKey: 'real_estate', label: 'Real Estate & Construction Profile', priceInr: 205, rankingTotalInr: 305, rankingUpgradeInr: 100 };
  }
  if (c.includes('room') || c.includes('hotel') || c.includes('accommodation') || c.includes('lodge')) {
    return { pricingKey: 'rooms', label: 'Rooms & Hotels Profile', priceInr: 295, rankingTotalInr: 555, rankingUpgradeInr: 260 };
  }
  if (c.includes('education') || c.includes('school') || c.includes('college')) {
    return { pricingKey: 'education', label: 'Education Profile Creation', priceInr: 195, rankingTotalInr: 255, rankingUpgradeInr: 60 };
  }
  if (c.includes('event')) {
    return { pricingKey: 'events', label: 'Events & Functions Profile', priceInr: 205, rankingTotalInr: 305, rankingUpgradeInr: 100 };
  }
  if (c.includes('two_wheeler') || c.includes('two-wheeler')) {
    return { pricingKey: 'two_wheeler_transport', label: 'Two-Wheeler Transport Profile', priceInr: 195, rankingTotalInr: 255, rankingUpgradeInr: 60 };
  }
  if (c.includes('tourist_bus') || c.includes('transport') || c.includes('travel')) {
    return { pricingKey: 'tourist_bus', label: 'Transport & Travels Profile', priceInr: 155, rankingTotalInr: 255, rankingUpgradeInr: 100 };
  }
  if (c.includes('love gym') || c.includes('gym') || c.includes('fitness')) {
    return { pricingKey: 'gym', label: 'Love Gym Company / Fitness Profile', priceInr: 155, rankingTotalInr: 255, rankingUpgradeInr: 100 };
  }
  return { pricingKey: 'services', label: 'Service Profile Creation', priceInr: 55, rankingTotalInr: 255, rankingUpgradeInr: 200 };
}

export function resolvePortfolioPricing(
  category?: string | null,
  subType?: string | null
): ResolvedPricingInfo {
  const c = String(category || '').trim().toLowerCase();
  const s = String(subType || '').trim().toLowerCase();

  if (
    c.includes('normal portfolio') ||
    c === 'professional / normal' ||
    c === 'professional / normal portfolio' ||
    s === 'normal_portfolio'
  ) {
    return {
      pricingKey: 'career_normal',
      label: 'Professional / Normal Portfolio Profile',
      priceInr: 555,
      rankingTotalInr: 810,
      rankingUpgradeInr: 255,
    };
  }
  if (c.includes('e-sports') || c.includes('esports')) {
    if (s === 'team' || s === 'esports_team' || c.includes('team')) {
      return { pricingKey: 'career_esports_team', label: 'Esports Teams Profile', priceInr: 155, rankingTotalInr: 255, rankingUpgradeInr: 100 };
    }
    return { pricingKey: 'career_esports_player', label: 'Esports Players Profile', priceInr: 35, rankingTotalInr: 255, rankingUpgradeInr: 220 };
  }
  if (c.includes('sport')) {
    if (s === 'team' || s === 'sports_team') {
      return { pricingKey: 'career_sports_team', label: 'Sports – Team Profile', priceInr: 105, rankingTotalInr: 255, rankingUpgradeInr: 150 };
    }
    return { pricingKey: 'career_sports_player', label: 'Sports Players Profile', priceInr: 55, rankingTotalInr: 255, rankingUpgradeInr: 200 };
  }
  if (c.includes('student') || c.includes('college') || c.includes('school')) {
    return {
      pricingKey: c.includes('college') || s === 'college' ? 'career_college' : 'career_student',
      label: c.includes('college') || s === 'college' ? 'College Students Profile' : 'School Students Profile',
      priceInr: 35,
      rankingTotalInr: 255,
      rankingUpgradeInr: 220,
    };
  }
  if (c.includes('influencer') || c.includes('digital marketing') || c.includes('youtuber')) {
    return { pricingKey: 'career_influencer', label: 'Influencers / YouTubers Profile', priceInr: 295, rankingTotalInr: 305, rankingUpgradeInr: 10 };
  }
  if (c === 'it professionals' || c.startsWith('it ') || c === 'it') {
    return { pricingKey: 'career_it', label: 'IT Professionals Profile', priceInr: 55, rankingTotalInr: 255, rankingUpgradeInr: 200 };
  }
  if (c.includes('couple') || c.includes('love')) {
    return { pricingKey: 'career_couples', label: 'Couple Profile', priceInr: 155, rankingTotalInr: 255, rankingUpgradeInr: 100 };
  }
  if (c.includes('family')) {
    return { pricingKey: 'career_family', label: 'Family Profile', priceInr: 155, rankingTotalInr: 255, rankingUpgradeInr: 100 };
  }
  if (c.includes('friend')) {
    return { pricingKey: 'career_friends', label: 'Friends Profile', priceInr: 155, rankingTotalInr: 255, rankingUpgradeInr: 100 };
  }
  if (c === 'teams' || c.includes('team')) {
    return { pricingKey: 'career_teams', label: 'Team Profile', priceInr: 155, rankingTotalInr: 255, rankingUpgradeInr: 100 };
  }
  if (c.includes('fitness')) {
    return { pricingKey: 'career_fitness', label: 'Fitness Persons Profile', priceInr: 155, rankingTotalInr: 255, rankingUpgradeInr: 100 };
  }
  if (c.includes('lawyer') || c.includes('advocate') || c.includes('engineer')) {
    return { pricingKey: 'career_lawyer', label: 'Engineers & Professionals Profile', priceInr: 55, rankingTotalInr: 255, rankingUpgradeInr: 200 };
  }
  return { pricingKey: 'career_other', label: 'Engineers & Other Professionals Profile', priceInr: 55, rankingTotalInr: 255, rankingUpgradeInr: 200 };
}

export function resolveEmergencyPricing(categoryOrKey?: string | null): ResolvedPricingInfo {
  const k = String(categoryOrKey || '').trim().toLowerCase();
  if (k.includes('ambulance')) {
    return { pricingKey: 'emergency_ambulance', label: 'Ambulance Profile', priceInr: 155, rankingTotalInr: 355, rankingUpgradeInr: 200 };
  }
  if (k.includes('hospital')) {
    return { pricingKey: 'emergency_hospital', label: 'Hospitals Profile', priceInr: 105, rankingTotalInr: 225, rankingUpgradeInr: 120 };
  }
  return { pricingKey: 'emergency_general', label: 'Emergency Profile – General', priceInr: 105, rankingTotalInr: 225, rankingUpgradeInr: 120 };
}
