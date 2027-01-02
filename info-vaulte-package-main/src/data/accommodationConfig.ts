export type AccommodationGroupKey =
  | 'lodges'
  | 'hotels'
  | 'resorts'
  | 'rooms_rentals'
  | 'special';

export interface AccommodationCategoryItem {
  id: string;
  name: string;
  groupKey: AccommodationGroupKey;
  groupLabel: string;
}

export interface AccommodationFieldDef {
  key: string;
  label: string;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'numeric';
}

export interface RoomTypeConfigItem {
  id: string;
  roomName: string;
  description: string;
  availableRooms: number;
  acType: 'AC' | 'Non-AC' | 'Both';
  occupancyType: 'Single' | 'Double' | 'Family' | 'Other';
  bedType: string;
  maxGuestCapacity: number;
  facilities: string;
  attachedBathroom: boolean;
  wifiAvailable: boolean;
  parkingAvailable: boolean;
  images: string[];
  pricePerNight: number;
  availabilityStatus: 'Available' | 'Limited' | 'Unavailable';
}

export type BookingStatusType =
  | 'Pending'
  | 'Confirmed'
  | 'Rejected'
  | 'Cancelled'
  | 'Completed';

export const ACCOMMODATION_SUPPORTED_LOCATIONS = [
  'Udumalpet',
  'Palani',
  'Pollachi',
  'Madathukulam',
] as const;

/**
 * Target master count specified for Accommodation taxonomy.
 * Existing repository contains 5 `rooms` subcategories + 6 accommodation-related entries
 * across `businessCategoriesData.ts` (11 total). Remaining 78 entries were not present
 * in the existing repository and are NOT fabricated; admins can add them dynamically.
 */
export const ACCOMMODATION_MASTER_TARGET_COUNT = 89;

export const EXISTING_ACCOMMODATION_CATEGORIES: AccommodationCategoryItem[] = [
  // Lodges
  { id: 'acc-lodges', name: 'Lodges', groupKey: 'lodges', groupLabel: 'Lodges' },

  // Hotels
  { id: 'acc-hotels', name: 'Hotels', groupKey: 'hotels', groupLabel: 'Hotels' },

  // Resorts / Holiday Stays
  { id: 'cottages-resorts', name: 'Cottages & Resorts', groupKey: 'resorts', groupLabel: 'Resorts / Holiday Stays' },
  { id: 'acc-resorts', name: 'Resorts', groupKey: 'resorts', groupLabel: 'Resorts / Holiday Stays' },
  { id: 'acc-homestays', name: 'Homestays', groupKey: 'resorts', groupLabel: 'Resorts / Holiday Stays' },

  // Rooms & Rental Accommodation
  { id: 'single-double-rooms', name: 'Single & Double Rooms', groupKey: 'rooms_rentals', groupLabel: 'Rooms & Rental Accommodation' },
  { id: 'pg-hostel', name: 'PG / Hostel', groupKey: 'rooms_rentals', groupLabel: 'Rooms & Rental Accommodation' },
  { id: 'serviced-apartments', name: 'Serviced Apartments', groupKey: 'rooms_rentals', groupLabel: 'Rooms & Rental Accommodation' },
  { id: 'acc-hostels', name: 'Hostels', groupKey: 'rooms_rentals', groupLabel: 'Rooms & Rental Accommodation' },
  { id: 'acc-dormitories', name: 'Dormitories', groupKey: 'rooms_rentals', groupLabel: 'Rooms & Rental Accommodation' },

  // Special Accommodation
  { id: 'guest-houses', name: 'Guest Houses', groupKey: 'special', groupLabel: 'Special Accommodation' },
];

export const ACCOMMODATION_CATEGORY_NAMES: string[] =
  EXISTING_ACCOMMODATION_CATEGORIES.map((c) => c.name);

export const ACCOMMODATION_FIELD_SCHEMAS: Record<
  AccommodationGroupKey,
  AccommodationFieldDef[]
> = {
  hotels: [
    { key: 'hotelCategory', label: 'Hotel Category', placeholder: 'e.g., Business Hotel / Boutique / Budget', },
    { key: 'starRating', label: 'Official Star Rating (if applicable)', placeholder: 'e.g., 3 Star (leave blank if unrated)' },
    { key: 'checkInTime', label: 'Check-in Time', placeholder: 'e.g., 12:00 PM' },
    { key: 'checkOutTime', label: 'Check-out Time', placeholder: 'e.g., 11:00 AM' },
    { key: 'restaurantAvailability', label: 'Restaurant Availability', placeholder: 'In-house Veg/Non-Veg restaurant, breakfast' },
    { key: 'parking', label: 'Parking', placeholder: 'Covered car & two-wheeler parking' },
    { key: 'receptionAvailability', label: 'Reception Availability', placeholder: 'e.g., 24x7 Front Desk' },
    { key: 'roomService', label: 'Room Service', placeholder: 'e.g., 24 Hours / 7 AM - 10 PM' },
  ],
  lodges: [
    { key: 'lodgeType', label: 'Lodge Type', placeholder: 'e.g., Family Lodge / Pilgrim Lodge / Transit Lodge' },
    { key: 'rentalBasis', label: 'Daily / Monthly Rental', placeholder: 'Daily / Weekly / Monthly' },
    { key: 'acOptions', label: 'AC / Non-AC Options', placeholder: 'Both AC & Non-AC available' },
    { key: 'checkInTime', label: 'Check-in Time', placeholder: 'e.g., 24 Hours / 12:00 PM' },
    { key: 'checkOutTime', label: 'Check-out Time', placeholder: 'e.g., 24 Hours / 11:00 AM' },
    { key: 'parking', label: 'Parking', placeholder: 'Two-wheeler & car parking details' },
  ],
  resorts: [
    { key: 'resortType', label: 'Resort / Stay Type', placeholder: 'e.g., Hill Resort / Eco Resort / Farm Stay' },
    { key: 'swimmingPool', label: 'Swimming Pool', placeholder: 'Yes / No / Kids Pool' },
    { key: 'restaurant', label: 'Restaurant & Dining', placeholder: 'Multi-cuisine, campfire dinner, breakfast included' },
    { key: 'activities', label: 'Activities', placeholder: 'Trekking, indoor games, bonfire, cycling', multiline: true },
    { key: 'conferenceFacilities', label: 'Conference / Function Facilities', placeholder: 'Banquet hall, corporate meeting space' },
    { key: 'checkInTime', label: 'Check-in Time', placeholder: 'e.g., 1:00 PM' },
    { key: 'checkOutTime', label: 'Check-out Time', placeholder: 'e.g., 11:00 AM' },
    { key: 'availablePackages', label: 'Available Packages', placeholder: 'Family weekend package, group stay...', multiline: true },
    { key: 'guestCapacity', label: 'Guest Capacity (if Villa / Homestay)', placeholder: 'e.g., Up to 12 guests' },
    { key: 'numberOfBedrooms', label: 'Number of Bedrooms (if applicable)', placeholder: 'e.g., 4 Bedrooms', keyboardType: 'numeric' },
  ],
  rooms_rentals: [
    { key: 'monthlyRent', label: 'Monthly Rent (₹)', placeholder: 'e.g., ₹4,500 - ₹8,000', keyboardType: 'numeric' },
    { key: 'depositAmount', label: 'Deposit Amount (optional)', placeholder: 'e.g., ₹10,000', keyboardType: 'numeric' },
    { key: 'sharingType', label: 'Sharing Type', placeholder: 'Single / 2-Sharing / 3-Sharing / 4-Sharing' },
    { key: 'genderEligibility', label: 'Gender Eligibility', placeholder: 'Men / Women / Co-living / Family' },
    { key: 'foodAvailability', label: 'Food Availability', placeholder: '3 times homely meals / Kitchen access / No food' },
    { key: 'furnishing', label: 'Furnishing', placeholder: 'Fully Furnished / Semi-Furnished / Unfurnished' },
    { key: 'availableFacilities', label: 'Available Facilities', placeholder: 'Wi-Fi, Washing Machine, RO Water, CCTV, Power Backup', multiline: true },
    { key: 'rentalTerms', label: 'Rental Terms', placeholder: 'Notice period, gate timings, ID proof required', multiline: true },
  ],
  special: [
    { key: 'propertyType', label: 'Property Type', placeholder: 'e.g., Guest House / Executive Stay / Villa' },
    { key: 'guestCapacity', label: 'Guest Capacity', placeholder: 'e.g., Up to 16 guests' },
    { key: 'numberOfBedrooms', label: 'Number of Bedrooms', placeholder: 'e.g., 5', keyboardType: 'numeric' },
    { key: 'foodAvailability', label: 'Food Availability', placeholder: 'On-demand meals / Kitchen available' },
    { key: 'checkInTime', label: 'Check-in Time', placeholder: 'e.g., 12:00 PM' },
    { key: 'checkOutTime', label: 'Check-out Time', placeholder: 'e.g., 11:00 AM' },
    { key: 'facilities', label: 'Facilities', placeholder: 'AC, Wi-Fi, Parking, Caretaker...', multiline: true },
    { key: 'bookingRules', label: 'Booking Rules', placeholder: 'ID proof, family/corporate stay guidelines', multiline: true },
  ],
};

export function resolveAccommodationGroup(
  subcategory?: string | null
): AccommodationCategoryItem {
  const norm = String(subcategory || '').trim().toLowerCase();
  const exact = EXISTING_ACCOMMODATION_CATEGORIES.find(
    (c) => c.name.toLowerCase() === norm
  );
  if (exact) return exact;

  if (norm.includes('hotel')) {
    return EXISTING_ACCOMMODATION_CATEGORIES.find((c) => c.groupKey === 'hotels')!;
  }
  if (norm.includes('lodge')) {
    return EXISTING_ACCOMMODATION_CATEGORIES.find((c) => c.groupKey === 'lodges')!;
  }
  if (norm.includes('resort') || norm.includes('cottage') || norm.includes('homestay') || norm.includes('villa')) {
    return EXISTING_ACCOMMODATION_CATEGORIES.find((c) => c.groupKey === 'resorts')!;
  }
  if (norm.includes('guest')) {
    return EXISTING_ACCOMMODATION_CATEGORIES.find((c) => c.groupKey === 'special')!;
  }
  return EXISTING_ACCOMMODATION_CATEGORIES.find(
    (c) => c.groupKey === 'rooms_rentals'
  )!;
}

export function getAccommodationFieldsForSubcategory(
  subcategory?: string | null
): AccommodationFieldDef[] {
  const item = resolveAccommodationGroup(subcategory);
  return (
    ACCOMMODATION_FIELD_SCHEMAS[item.groupKey] ||
    ACCOMMODATION_FIELD_SCHEMAS.rooms_rentals
  );
}
