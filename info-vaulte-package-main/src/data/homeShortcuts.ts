import { MenuIconKey } from './menuCategories';

export interface HomeShortcutItem {
  id: string;
  label: string;
  categoryId: string;
  subcategoryName: string;
  icon: MenuIconKey;
}

export const HOME_HORIZONTAL_SHORTCUTS: HomeShortcutItem[] = [
  // Shops
  { id: 'hs-1', label: 'Supermarket', categoryId: 'shops', subcategoryName: 'Supermarket', icon: 'store' },
  { id: 'hs-2', label: 'Grocery Store', categoryId: 'shops', subcategoryName: 'Grocery Store', icon: 'shopping-cart' },
  { id: 'hs-3', label: 'Organic Store', categoryId: 'shops', subcategoryName: 'Organic Store', icon: 'sprout' },
  { id: 'hs-4', label: 'Rice & Oil Shop', categoryId: 'shops', subcategoryName: 'Rice & Oil Shop', icon: 'droplets' },
  { id: 'hs-5', label: 'Bakery', categoryId: 'shops', subcategoryName: 'Bakery', icon: 'cake' },
  { id: 'hs-6', label: 'Sweets & Ice Cream', categoryId: 'shops', subcategoryName: 'Sweets & Ice Cream Shop', icon: 'cake' },
  { id: 'hs-7', label: "Men's Clothing", categoryId: 'shops', subcategoryName: "Men's Clothing", icon: 'shirt' },
  { id: 'hs-8', label: 'Saree Shop', categoryId: 'shops', subcategoryName: 'Saree Shop', icon: 'sparkles' },
  { id: 'hs-9', label: 'Jewellery Shop', categoryId: 'shops', subcategoryName: 'Jewellery Shop', icon: 'gem' },
  { id: 'hs-10', label: 'Mobile & Accessories', categoryId: 'shops', subcategoryName: 'Mobile & Mobile Accessories Shop', icon: 'smartphone' },
  { id: 'hs-11', label: 'Electrical & Electronics', categoryId: 'shops', subcategoryName: 'Electrical & Electronics Shop', icon: 'zap' },
  { id: 'hs-12', label: 'Home Appliances', categoryId: 'shops', subcategoryName: 'Home Appliances Shop', icon: 'wind' },
  { id: 'hs-13', label: 'Aadhaar Centre', categoryId: 'shops', subcategoryName: 'Aadhaar Service / Aadhaar Centre', icon: 'file-check-2' },

  // Services (including Transport Services)
  { id: 'hs-14', label: 'Taxi Service', categoryId: 'services', subcategoryName: 'Taxi Service', icon: 'car-taxi-front' },
  { id: 'hs-15', label: 'Cab Service', categoryId: 'services', subcategoryName: 'Cab Service', icon: 'car-taxi-front' },
  { id: 'hs-16', label: 'Car Rental / Service', categoryId: 'services', subcategoryName: 'Car Rental / Car Service', icon: 'car' },
  { id: 'hs-17', label: 'Tourist Bus', categoryId: 'services', subcategoryName: 'Tourist Bus Services', icon: 'bus-front' },
  { id: 'hs-18', label: 'Goods Transport', categoryId: 'services', subcategoryName: 'Goods Transport', icon: 'truck' },
  { id: 'hs-19', label: 'Courier Services', categoryId: 'services', subcategoryName: 'Courier Services', icon: 'briefcase' },
  { id: 'hs-20', label: 'Packers & Movers', categoryId: 'services', subcategoryName: 'Packers & Movers', icon: 'truck' },
  { id: 'hs-21', label: 'Electricians', categoryId: 'services', subcategoryName: 'Electricians', icon: 'zap' },
  { id: 'hs-22', label: 'Plumbers', categoryId: 'services', subcategoryName: 'Plumbers', icon: 'droplets' },
  { id: 'hs-23', label: 'Digital Marketing', categoryId: 'services', subcategoryName: 'Digital Marketing', icon: 'compass' },
  { id: 'hs-24', label: 'DJs', categoryId: 'services', subcategoryName: 'DJs', icon: 'party-popper' },
  { id: 'hs-25', label: 'Photography', categoryId: 'services', subcategoryName: 'Photography', icon: 'camera' },

  // Main Categories
  { id: 'hs-26', label: 'Clubs', categoryId: 'clubs', subcategoryName: 'Clubs', icon: 'award' },
  { id: 'hs-27', label: 'Schools', categoryId: 'education', subcategoryName: 'Schools', icon: 'school' },
  { id: 'hs-28', label: 'Colleges', categoryId: 'education', subcategoryName: 'Colleges', icon: 'graduation-cap' },
  { id: 'hs-29', label: 'Real Estate', categoryId: 'real_estate', subcategoryName: 'Residential Properties', icon: 'home' },
  { id: 'hs-30', label: 'Events & Functions', categoryId: 'events', subcategoryName: 'Marriage Halls', icon: 'calendar-check' },
  { id: 'hs-31', label: 'Government Applications', categoryId: 'government', subcategoryName: 'Aadhaar Services', icon: 'building-2' },
];
