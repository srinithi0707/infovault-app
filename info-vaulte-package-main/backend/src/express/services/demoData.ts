import { DEMO_IMAGES } from './demoImages';

export interface DemoProductItem {
  name: string;
  priceInr: number;
  description: string;
  imageUrl: string;
}

export interface DemoServiceItem {
  name: string;
  priceInr: number;
  isStartingPrice?: boolean;
  imageUrl: string;
}

export interface DemoBusinessSpec {
  category: string;
  subCategory: string;
  businessName: string;
  ownerName: string;
  description: string;
  locality: string;
  district: 'Udumalpet' | 'Palani' | 'Pollachi';
  contactNumber: string;
  whatsappNumber: string;
  email: string;
  openingHours: string;
  profileImage: string;
  galleryImages: string[];
  socialLinks: Record<string, string>;
  products?: DemoProductItem[];
  services?: DemoServiceItem[];
}

export interface DemoAchievementSpec {
  title: string;
  description: string;
  achievedDate: string;
  imageUrl: string;
}

export interface DemoPortfolioSpec {
  portfolioType: 'professional' | 'student';
  fullName: string;
  profession: string;
  category: string;
  subCategory: string;
  description: string;
  contactNumber: string;
  email: string;
  district: 'Udumalpet' | 'Palani' | 'Pollachi';
  locality: string;
  profileImage: string;
  bannerImage: string;
  skills: string[];
  experience: string;
  subProfileType?: string;
  socialLinks: Record<string, string>;
  posts: { id: string; imageUrl: string; caption: string; createdAt: string }[];
  extraDetails?: Record<string, unknown>;
  achievements: DemoAchievementSpec[];
}

export interface DemoEsportsTeamSpec {
  teamName: string;
  teamLogo: string;
  gameName: string;
  description: string;
  teamLeader: string;
  district: 'Udumalpet' | 'Palani' | 'Pollachi';
  location: string;
  contactNumber: string;
  email: string;
  socialLinks: Record<string, string>;
  members: Array<{
    slotIndex: number;
    playerName: string;
    playerImage: string;
    gamingUsername: string;
    gameName: string;
    playerRole: string;
    experience: string;
    achievements: string;
    description: string;
  }>;
}

export interface DemoClubSpec {
  clubName: string;
  clubTypeName: string;
  logo: string;
  coverImage: string;
  description: string;
  district: 'Udumalpet' | 'Palani' | 'Pollachi';
  locality: string;
  address: string;
  contactPerson: string;
  phone: string;
  email: string;
  activities: string;
  membershipInfo: string;
  establishedYear: string;
  socialLinks: Record<string, string>;
}

const makeBiz = (
  category: string,
  subCategory: string,
  businessName: string,
  ownerName: string,
  description: string,
  locality: string,
  district: 'Udumalpet' | 'Palani' | 'Pollachi',
  phone: string,
  img: string,
  extra: {
    gallery?: string[];
    hours?: string;
    products?: DemoProductItem[];
    services?: DemoServiceItem[];
  } = {}
): DemoBusinessSpec => {
  const slug = businessName.toLowerCase().replace(/[^a-z0-9]+/g, '');
  return {
    category,
    subCategory,
    businessName,
    ownerName,
    description,
    locality,
    district,
    contactNumber: phone,
    whatsappNumber: phone,
    email: `demo.${slug}@infovault.local`,
    openingHours: extra.hours || '9:00 AM - 9:00 PM (Mon - Sun)',
    profileImage: img,
    galleryImages: extra.gallery || [img],
    socialLinks: {
      instagram: `https://www.instagram.com/${slug}_demo/`,
      facebook: `https://www.facebook.com/${slug}demo/`,
      website: `https://infovaulte.in/demo/${slug}`,
    },
    products: extra.products,
    services: extra.services,
  };
};

export const DEMO_BUSINESS_SPECS: DemoBusinessSpec[] = [
  // ===================== SHOPS (ALL 28 SUBCATEGORIES) =====================
  makeBiz('shops', 'Supermarket', 'Kovai Fresh Supermarket', 'Senthil Nathan',
    'Complete family supermarket offering fresh produce, staples, dairy, personal care, and household essentials.',
    'Bus Stand Road', 'Udumalpet', '9842010001', DEMO_IMAGES.supermarket, {
      gallery: [DEMO_IMAGES.supermarket, DEMO_IMAGES.grocery, DEMO_IMAGES.fruitsVeg],
      hours: '7:00 AM - 10:00 PM (Daily)',
      products: [
        { name: 'Monthly Family Provision Pack (15 Items)', priceInr: 1850, description: 'Includes Ponni rice 10kg, toor dal, cooking oil, sugar, and spices.', imageUrl: DEMO_IMAGES.grocery },
        { name: 'Farm Fresh Organic Vegetable Basket', priceInr: 299, description: 'Curated 4kg seasonal vegetable combo sourced daily.', imageUrl: DEMO_IMAGES.fruitsVeg },
        { name: 'Cold-Pressed Groundnut Oil (1L)', priceInr: 260, description: 'Unrefined wood-pressed groundnut oil for healthy cooking.', imageUrl: DEMO_IMAGES.riceOil },
      ],
    }),
  makeBiz('shops', 'Grocery Store', 'Sri Murugan Grocery Mart', 'Muruganandam P',
    'Neighbourhood provision store supplying quality pulses, masalas, flours, and daily essentials.',
    'Palani Main Road', 'Palani', '9842010002', DEMO_IMAGES.grocery, {
      gallery: [DEMO_IMAGES.grocery, DEMO_IMAGES.riceOil],
      products: [
        { name: 'Premium Toor Dal (2kg Pack)', priceInr: 340, description: 'Unpolished farm-grade toor dal for daily cooking.', imageUrl: DEMO_IMAGES.grocery },
        { name: 'Whole Wheat Chakki Atta (5kg)', priceInr: 275, description: 'Freshly stone-milled whole wheat flour.', imageUrl: DEMO_IMAGES.riceOil },
        { name: 'Filter Coffee & Masala Combo', priceInr: 220, description: 'South Indian kitchen essentials combo pack.', imageUrl: DEMO_IMAGES.teaCoffee },
      ],
    }),
  makeBiz('shops', 'Organic Store', 'Anamalai Organic Naturals', 'Kavitha Rajendran',
    '100% chemical-free millets, cold-pressed oils, wild honey, and palm jaggery direct from local farmers.',
    'New Scheme Road', 'Pollachi', '9842010003', DEMO_IMAGES.organic, {
      gallery: [DEMO_IMAGES.organic, DEMO_IMAGES.fruitsVeg],
      products: [
        { name: 'Traditional Millet Combo (5 Varieties)', priceInr: 499, description: 'Thinai, Samai, Varagu, Kuthiraivali & Ragi (500g each).', imageUrl: DEMO_IMAGES.organic },
        { name: 'Wild Forest Raw Honey (500g)', priceInr: 420, description: 'Pure unprocessed Anamalai hills honey.', imageUrl: DEMO_IMAGES.sweets },
        { name: 'Organic Karupatti Palm Jaggery (1kg)', priceInr: 310, description: 'Authentic Udangudi-style palm jaggery.', imageUrl: DEMO_IMAGES.riceOil },
      ],
    }),
  makeBiz('shops', 'Rice & Oil Shop', 'Velliangiri Rice & Gingelly Oil', 'Subramani K',
    'Aged Ponni rice, Seeraga Samba biryani rice, and traditional wooden chekku gingelly & coconut oils.',
    'Gandhi Chowk', 'Udumalpet', '9842010004', DEMO_IMAGES.riceOil, {
      gallery: [DEMO_IMAGES.riceOil, DEMO_IMAGES.grocery],
      products: [
        { name: 'Aged Thanjavur Ponni Rice (25kg Bag)', priceInr: 1550, description: '12-month aged slender boiled rice, soft and aromatic.', imageUrl: DEMO_IMAGES.riceOil },
        { name: 'Chekku Pure Gingelly Oil (1L)', priceInr: 380, description: 'Traditional sesame oil extracted with palm jaggery.', imageUrl: DEMO_IMAGES.organic },
        { name: 'Pollachi Virgin Coconut Oil (1L)', priceInr: 320, description: 'Cold-pressed from sun-dried Pollachi coconuts.', imageUrl: DEMO_IMAGES.dairy },
      ],
    }),
  makeBiz('shops', 'Bakery', 'Royal Oven Bakery & Bakes', 'Imran Khan',
    'Artisanal birthday cakes, fresh bread, puffs, plum cakes, and custom celebration desserts.',
    'Raja Street', 'Palani', '9842010005', DEMO_IMAGES.bakery, {
      gallery: [DEMO_IMAGES.bakery, DEMO_IMAGES.sweets],
      hours: '6:30 AM - 10:30 PM (Daily)',
      products: [
        { name: 'Belgian Chocolate Truffle Cake (1kg)', priceInr: 799, description: 'Rich dark chocolate ganache layered sponge cake.', imageUrl: DEMO_IMAGES.bakery },
        { name: 'Butter Croissant & Puff Box (6 Pcs)', priceInr: 240, description: 'Freshly baked flaky butter croissants and veg puffs.', imageUrl: DEMO_IMAGES.sweets },
        { name: 'Red Velvet Celebration Cake (500g)', priceInr: 520, description: 'Cream cheese frosted classic red velvet cake.', imageUrl: DEMO_IMAGES.bakery },
      ],
    }),
  makeBiz('shops', 'Sweets & Ice Cream Shop', 'Lakshmi Ghee Sweets & Creamery', 'Balaji Venkat',
    'Pure cow-ghee Mysore pak, traditional Tirunelveli halwa, festival gift boxes, and natural ice creams.',
    'Kovai Road', 'Pollachi', '9842010006', DEMO_IMAGES.sweets, {
      gallery: [DEMO_IMAGES.sweets, DEMO_IMAGES.bakery],
      products: [
        { name: 'Pure Ghee Mysore Pak (500g)', priceInr: 360, description: 'Melt-in-mouth traditional ghee sweet.', imageUrl: DEMO_IMAGES.sweets },
        { name: 'Dry Fruit Assorted Gift Box (1kg)', priceInr: 890, description: 'Kaju katli, badam halwa, and pista rolls.', imageUrl: DEMO_IMAGES.bakery },
        { name: 'Tender Coconut Artisanal Ice Cream Tub', priceInr: 280, description: 'Made with fresh Pollachi tender coconut pulp.', imageUrl: DEMO_IMAGES.dairy },
      ],
    }),
  makeBiz('shops', 'Tea & Coffee Shop', 'Nilgiri Filter Coffee & Tea Bar', 'Saravanan M',
    'Freshly roasted Chikmagalur filter coffee powder, Nilgiri Orthodox tea, and hot degree coffee.',
    'Dhali Road', 'Udumalpet', '9842010007', DEMO_IMAGES.teaCoffee, {
      gallery: [DEMO_IMAGES.teaCoffee, DEMO_IMAGES.bakery],
      hours: '5:30 AM - 9:30 PM (Daily)',
      products: [
        { name: 'Kumbakonam Degree Coffee Blend (500g)', priceInr: 320, description: '80% Arabica coffee & 20% chicory fresh roast.', imageUrl: DEMO_IMAGES.teaCoffee },
        { name: 'Nilgiri Masala Chai Premix (250g)', priceInr: 195, description: 'Cardamom, ginger, and cinnamon infused Assam-Nilgiri blend.', imageUrl: DEMO_IMAGES.organic },
        { name: 'Brass Davara Tumbler Gift Set', priceInr: 450, description: 'Authentic South Indian coffee serving set.', imageUrl: DEMO_IMAGES.teaCoffee },
      ],
    }),
  makeBiz('shops', 'Fruits & Vegetables Shop', 'Green Valley Farm Fresh', 'Palanisamy G',
    'Direct farm-to-home hill vegetables from Kodaikanal & Ooty along with fresh tropical fruits.',
    'Market Road', 'Palani', '9842010008', DEMO_IMAGES.fruitsVeg, {
      gallery: [DEMO_IMAGES.fruitsVeg, DEMO_IMAGES.organic],
      hours: '6:00 AM - 9:00 PM (Daily)',
      products: [
        { name: 'Seasonal Mixed Fruit Basket (3kg)', priceInr: 390, description: 'Pomegranate, apple, banana, papaya, and guava.', imageUrl: DEMO_IMAGES.fruitsVeg },
        { name: 'Hill Vegetables Weekly Pack (5kg)', priceInr: 340, description: 'Carrot, beans, potato, cauliflower, and tomato.', imageUrl: DEMO_IMAGES.organic },
      ],
    }),
  makeBiz('shops', 'Meat Shop', 'Star Fresh Meats & Poultry', 'Rafi Ahmed',
    'Hygienic cold-chain country chicken, tender broiler cuts, and farm-fresh mutton with home delivery.',
    'Palladam Road', 'Pollachi', '9842010009', DEMO_IMAGES.meat, {
      gallery: [DEMO_IMAGES.meat],
      hours: '6:30 AM - 8:30 PM (Daily)',
      products: [
        { name: 'Fresh Curry Cut Chicken (1kg)', priceInr: 240, description: 'Skinless tender chicken cleaned and packed.', imageUrl: DEMO_IMAGES.meat },
        { name: 'Tender Goat Mutton Curry Cut (1kg)', priceInr: 780, description: 'Hygienically dressed fresh mutton.', imageUrl: DEMO_IMAGES.meat },
      ],
    }),
  makeBiz('shops', 'Egg & Milk & Dairy Shop', 'Kamadhenu A2 Dairy & Eggs', 'Selvamani R',
    'Farm-fresh A2 Gir cow milk, thick curd, homemade paneer, white butter, and country eggs.',
    'Srinivasa Nagar', 'Udumalpet', '9842010010', DEMO_IMAGES.dairy, {
      gallery: [DEMO_IMAGES.dairy, DEMO_IMAGES.sweets],
      hours: '5:30 AM - 8:30 PM (Daily)',
      products: [
        { name: 'A2 Desi Cow Milk (1L Subscription)', priceInr: 85, description: 'Morning glass-bottle chilled delivery.', imageUrl: DEMO_IMAGES.dairy },
        { name: 'Fresh Malai Paneer (500g)', priceInr: 220, description: 'Soft, preservative-free homemade paneer.', imageUrl: DEMO_IMAGES.dairy },
      ],
    }),
  makeBiz('shops', "Men's Clothing", 'Trendz Menswear Studio', 'Karthikeyan V',
    'Premium formal shirts, linen kurtas, slim-fit denim, and groom wedding blazers.',
    'Subramaniapuram', 'Palani', '9842010011', DEMO_IMAGES.mensClothing, {
      gallery: [DEMO_IMAGES.mensClothing, DEMO_IMAGES.watches],
      products: [
        { name: 'Pure Linen Formal Shirt', priceInr: 1499, description: 'Breathable summer linen shirt in 6 classic shades.', imageUrl: DEMO_IMAGES.mensClothing },
        { name: 'Stretch Comfort Slim Denim Jeans', priceInr: 1699, description: 'Durable mid-wash cotton stretch denim.', imageUrl: DEMO_IMAGES.mensClothing },
        { name: 'Festive Silk-Blend Kurta Set', priceInr: 2199, description: 'Mandarin collar kurta with matching churidar.', imageUrl: DEMO_IMAGES.mensClothing },
      ],
    }),
  makeBiz('shops', "Women's Clothing", 'Mayura Boutique & Kurti Hub', 'Priya Dharshini',
    'Designer kurtis, chikankari sets, western tops, and custom boutique tailoring.',
    'Bharathi Nagar', 'Pollachi', '9842010012', DEMO_IMAGES.womensClothing, {
      gallery: [DEMO_IMAGES.womensClothing, DEMO_IMAGES.saree],
      products: [
        { name: 'Embroidered Cotton Anarkali Kurti Set', priceInr: 1599, description: '3-piece kurti, palazzo, and organza dupatta.', imageUrl: DEMO_IMAGES.womensClothing },
        { name: 'Handblock Printed Office Kurti', priceInr: 799, description: 'Soft breathable cotton daily wear kurti.', imageUrl: DEMO_IMAGES.womensClothing },
      ],
    }),
  makeBiz('shops', 'Kids Clothing', 'Little Blossom Kids Wear', 'Meenakshi S',
    'Soft organic cotton newborn sets, party frocks, and kids festive ethnic outfits.',
    'Palani Road', 'Udumalpet', '9842010013', DEMO_IMAGES.kidsClothing, {
      gallery: [DEMO_IMAGES.kidsClothing],
      products: [
        { name: 'Boys Festive Pattu Veshti & Shirt Set', priceInr: 899, description: 'Soft silk-cotton traditional kids combo.', imageUrl: DEMO_IMAGES.kidsClothing },
        { name: 'Girls Floral Birthday Party Frock', priceInr: 1199, description: 'Cotton-lined satin and net party dress.', imageUrl: DEMO_IMAGES.kidsClothing },
      ],
    }),
  makeBiz('shops', 'Saree Shop', 'Kanchipuram Heritage Silks', 'Natarajan T',
    'Authentic pure mulberry Kanchipuram bridal silk sarees, soft silk, and handloom cotton sarees.',
    'Sannathi Street', 'Palani', '9842010014', DEMO_IMAGES.saree, {
      gallery: [DEMO_IMAGES.saree, DEMO_IMAGES.jewellery],
      products: [
        { name: 'Kanchipuram Pure Zari Bridal Silk Saree', priceInr: 14500, description: 'Handwoven mulberry silk with silk mark certification.', imageUrl: DEMO_IMAGES.saree },
        { name: 'Pastel Soft Silk Festive Saree', priceInr: 4990, description: 'Lightweight pure soft silk with contrast border.', imageUrl: DEMO_IMAGES.saree },
        { name: 'Chettinad Handloom Cotton Saree', priceInr: 1450, description: 'Breathable 100% cotton traditional weave.', imageUrl: DEMO_IMAGES.saree },
      ],
    }),
  makeBiz('shops', 'Footwear Shop', 'WalkWell Footwear & Sandals', 'Vigneshwaran M',
    'Running sneakers, leather formal shoes, ortho comfort sandals, and school footwear.',
    'Meenakshipuram', 'Pollachi', '9842010015', DEMO_IMAGES.footwear, {
      gallery: [DEMO_IMAGES.footwear],
      products: [
        { name: 'AirMesh Sports Running Shoes', priceInr: 1599, description: 'Cushioned EVA sole lightweight running shoes.', imageUrl: DEMO_IMAGES.footwear },
        { name: 'Classic Leather Formal Loafers', priceInr: 1899, description: 'Memory foam insole office & party wear.', imageUrl: DEMO_IMAGES.footwear },
      ],
    }),
  makeBiz('shops', 'Bags & Luggage Shop', 'Voyager Bags & Trolleys', 'Harishankar K',
    'Waterproof laptop backpacks, school bags, and polycarbonate hard-shell travel trolleys.',
    'Anusham Nagar', 'Udumalpet', '9842010016', DEMO_IMAGES.bags, {
      gallery: [DEMO_IMAGES.bags],
      products: [
        { name: '24-Inch Polycarbonate Spinner Trolley', priceInr: 3499, description: 'TSA lock, 360-degree silent wheels, 3-year warranty.', imageUrl: DEMO_IMAGES.bags },
        { name: '15.6" Anti-Theft Laptop Backpack', priceInr: 1199, description: 'USB charging port and padded laptop sleeve.', imageUrl: DEMO_IMAGES.bags },
      ],
    }),
  makeBiz('shops', 'Jewellery Shop', 'Swarna Mahal Jewellers', 'Rathinam Chettiar',
    'BIS 916 hallmark gold ornaments, diamond jewellery, silver pooja articles, and custom bridal sets.',
    'Big Bazaar Street', 'Palani', '9842010017', DEMO_IMAGES.jewellery, {
      gallery: [DEMO_IMAGES.jewellery, DEMO_IMAGES.saree],
      products: [
        { name: 'BIS 916 Temple Antique Necklace (24g)', priceInr: 182000, description: 'Handcrafted South Indian bridal Kasu Mala.', imageUrl: DEMO_IMAGES.jewellery },
        { name: '925 Sterling Silver Pooja Vilakku Pair', priceInr: 4800, description: 'Pure hallmark silver traditional oil lamps.', imageUrl: DEMO_IMAGES.jewellery },
      ],
    }),
  makeBiz('shops', 'Fancy Store', 'Sparkle Fancy & Gift Corner', 'Anitha Devi',
    'Bridal bangles, hair accessories, cosmetics, return gifts, and birthday wrapping.',
    'Mahalingapuram', 'Pollachi', '9842010018', DEMO_IMAGES.fancy, {
      gallery: [DEMO_IMAGES.fancy, DEMO_IMAGES.beauty],
      products: [
        { name: 'Bridal Silk Thread Bangle Set (24 Pcs)', priceInr: 450, description: 'Custom colour-matched stone bangles.', imageUrl: DEMO_IMAGES.fancy },
        { name: 'Curated Birthday Gift Hamper', priceInr: 699, description: 'Mug, scented candle, chocolates & greeting card.', imageUrl: DEMO_IMAGES.fancy },
      ],
    }),
  makeBiz('shops', 'Beauty Products & Beauty Parlour', 'Glow & Grace Beauty Studio', 'Nandhini S',
    'HD bridal makeup, hair keratin treatment, herbal facials, and branded skincare retail.',
    'Gandhi Nagar', 'Udumalpet', '9842010019', DEMO_IMAGES.beauty, {
      gallery: [DEMO_IMAGES.beauty, DEMO_IMAGES.salon],
      products: [
        { name: 'Vitamin-C Brightening Skincare Kit', priceInr: 1299, description: 'Cleanser, serum, and SPF50 sunscreen.', imageUrl: DEMO_IMAGES.beauty },
        { name: 'HD Bridal Makeup Trial & Package', priceInr: 8999, description: 'Includes saree draping, hair styling & HD makeup.', imageUrl: DEMO_IMAGES.salon },
      ],
    }),
  makeBiz('shops', 'Watches & Accessories Shop', 'Chrono Timepieces & Watch Care', 'Aravind Raj',
    'Analog, chronograph, AMOLED smartwatches, leather straps, and precision battery service.',
    'Adivaram', 'Palani', '9842010020', DEMO_IMAGES.watches, {
      gallery: [DEMO_IMAGES.watches],
      products: [
        { name: 'Stainless Steel Chronograph Watch', priceInr: 3299, description: 'Water-resistant 50m sapphire crystal dial.', imageUrl: DEMO_IMAGES.watches },
        { name: 'AMOLED Bluetooth Calling Smartwatch', priceInr: 2499, description: '7-day battery, heart rate & SpO2 tracker.', imageUrl: DEMO_IMAGES.watches },
      ],
    }),
  makeBiz('shops', 'Electrical & Electronics Shop', 'PowerLine Electricals & Lights', 'Dhanasekar R',
    'LED chandeliers, BLDC ceiling fans, Havells switches, copper wiring, and inverter batteries.',
    'Udumalpet Road', 'Pollachi', '9842010021', DEMO_IMAGES.electrical, {
      gallery: [DEMO_IMAGES.electrical, DEMO_IMAGES.appliances],
      products: [
        { name: 'Energy-Saver BLDC Ceiling Fan (1200mm)', priceInr: 2890, description: 'Remote controlled 28W brushless motor fan.', imageUrl: DEMO_IMAGES.electrical },
        { name: 'Pure Sine Wave Home Inverter + 150Ah Battery', priceInr: 16500, description: '4-hour full home power backup combo.', imageUrl: DEMO_IMAGES.appliances },
      ],
    }),
  makeBiz('shops', 'Mobile & Mobile Accessories Shop', 'SmartZone Mobiles & Gadgets', 'Prakash K',
    'Latest 5G smartphones, original fast chargers, TWS earbuds, tempered glass, and EMI options.',
    'Central Bus Stand', 'Udumalpet', '9842010022', DEMO_IMAGES.mobileShop, {
      gallery: [DEMO_IMAGES.mobileShop],
      products: [
        { name: 'ANC Wireless Earbuds Pro', priceInr: 1799, description: '40-hour playback with active noise cancellation.', imageUrl: DEMO_IMAGES.mobileShop },
        { name: '65W GaN Fast Charger + Type-C Cable', priceInr: 1299, description: 'Supports PD & SuperVOOC fast charging.', imageUrl: DEMO_IMAGES.mobileShop },
      ],
    }),
  makeBiz('shops', 'Computer Hardware Shop', 'ByteCore Computers & Peripherals', 'Sathish Kumar',
    'Custom gaming & office PCs, business laptops, NVMe SSD upgrades, and laser printers.',
    'Dindigul Road', 'Palani', '9842010023', DEMO_IMAGES.computerShop, {
      gallery: [DEMO_IMAGES.computerShop, DEMO_IMAGES.computerService],
      products: [
        { name: '512GB NVMe M.2 SSD Upgrade', priceInr: 3250, description: 'Includes OS cloning and free installation.', imageUrl: DEMO_IMAGES.computerShop },
        { name: '24-Inch Full HD IPS Office Monitor', priceInr: 8499, description: '75Hz anti-glare display with HDMI & VGA.', imageUrl: DEMO_IMAGES.computerShop },
      ],
    }),
  makeBiz('shops', 'Computer Service', 'TechFix Laptop & PC Clinic', 'Manikandan B',
    'Chip-level laptop motherboard repair, hinge replacement, SSD upgrade, and virus removal.',
    'Vellakovil Road', 'Pollachi', '9842010024', DEMO_IMAGES.computerService, {
      gallery: [DEMO_IMAGES.computerService, DEMO_IMAGES.computerShop],
      products: [
        { name: 'Complete Laptop Servicing & Thermal Paste', priceInr: 799, description: 'Dust cleaning, fan lubrication, and OS optimization.', imageUrl: DEMO_IMAGES.computerService },
        { name: 'Original Laptop Keyboard / Battery Replacement', priceInr: 2200, description: '6-month replacement warranty included.', imageUrl: DEMO_IMAGES.computerShop },
      ],
    }),
  makeBiz('shops', 'CCTV Shop & Service', 'EagleEye Security & CCTV', 'Gokulnath S',
    '2MP/5MP night-vision IP cameras, DVR/NVR kits, biometric locks, and remote phone viewing.',
    'Venkatesa Mills', 'Udumalpet', '9842010025', DEMO_IMAGES.cctv, {
      gallery: [DEMO_IMAGES.cctv],
      products: [
        { name: '4-Camera Full HD Night-Vision CCTV Kit', priceInr: 11999, description: 'Includes 1TB HDD, DVR, cables & free installation.', imageUrl: DEMO_IMAGES.cctv },
        { name: 'Wi-Fi 360 Smart Home Camera', priceInr: 2499, description: 'Two-way audio with motion alert on mobile.', imageUrl: DEMO_IMAGES.cctv },
      ],
    }),
  makeBiz('shops', 'Home Appliances Shop', 'ComfortHome Appliances', 'Ramesh Kannan',
    'Double-door refrigerators, front-load washing machines, mixer grinders, and gas stoves.',
    'RF Road', 'Palani', '9842010026', DEMO_IMAGES.appliances, {
      gallery: [DEMO_IMAGES.appliances, DEMO_IMAGES.electrical],
      products: [
        { name: '750W Heavy-Duty Mixer Grinder (3 Jars)', priceInr: 3499, description: 'Copper motor with 5-year motor warranty.', imageUrl: DEMO_IMAGES.appliances },
        { name: '7kg Fully Automatic Washing Machine', priceInr: 18990, description: 'Inverter motor with quick-wash & child lock.', imageUrl: DEMO_IMAGES.appliances },
      ],
    }),
  makeBiz('shops', 'Aadhaar Service / Aadhaar Centre', 'JanSeva Aadhaar & e-Sevai', 'Balamurugan T',
    'Aadhaar address update, mobile linking guidance, laminated PVC cards, and PAN/e-Sevai forms.',
    'Taluk Office Road', 'Pollachi', '9842010027', DEMO_IMAGES.aadhaar, {
      gallery: [DEMO_IMAGES.aadhaar, DEMO_IMAGES.govtService],
      products: [
        { name: 'PVC Smart Card Printing & Lamination', priceInr: 60, description: 'Waterproof high-resolution PVC card print.', imageUrl: DEMO_IMAGES.aadhaar },
        { name: 'Document Scan & Online Application Filing', priceInr: 150, description: 'Complete digital form submission & acknowledgement.', imageUrl: DEMO_IMAGES.govtService },
      ],
    }),
  makeBiz('shops', 'Other Shops', 'Metro Stationery & Books', 'Lakshmi Narayanan',
    'School & college textbooks, TNPSC/NEET guides, office stationery, and spiral binding.',
    'College Road', 'Udumalpet', '9842010028', DEMO_IMAGES.stationery, {
      gallery: [DEMO_IMAGES.stationery],
      products: [
        { name: 'Complete School Stationery Bundle', priceInr: 450, description: '12 notebooks, pens, geometry box & school bag pouch.', imageUrl: DEMO_IMAGES.stationery },
        { name: 'Office A4 Copier Paper Ream (500 Sheets)', priceInr: 280, description: '75 GSM bright white laser/inkjet paper.', imageUrl: DEMO_IMAGES.stationery },
      ],
    }),

  // ===================== SERVICES (TRANSPORT + ALL KEY SERVICES) =====================
  makeBiz('services', 'Taxi Service', 'Kovai Fast Call Taxi', 'Suresh Babu',
    '24/7 AC sedan & Innova cabs for local drops, Coimbatore Airport transfers, and temple tours.',
    'Bus Stand', 'Udumalpet', '9842020001', DEMO_IMAGES.taxi, {
      gallery: [DEMO_IMAGES.taxi, DEMO_IMAGES.cab],
      hours: '24 Hours Open',
      services: [
        { name: 'Local Drop (Up to 10 km AC Sedan)', priceInr: 350, isStartingPrice: true, imageUrl: DEMO_IMAGES.taxi },
        { name: 'Udumalpet to Coimbatore Airport Drop', priceInr: 1850, imageUrl: DEMO_IMAGES.cab },
        { name: 'Full-Day Outstation Package (8Hr / 200km)', priceInr: 2800, isStartingPrice: true, imageUrl: DEMO_IMAGES.carRental },
      ],
    }),
  makeBiz('services', 'Cab Service', 'HillView Outstation Cabs', 'Dinesh Kumar',
    'Dedicated hill-station cabs to Munnar, Kodaikanal, Valparai, and Palani with experienced drivers.',
    'Adivaram', 'Palani', '9842020002', DEMO_IMAGES.cab, {
      gallery: [DEMO_IMAGES.cab, DEMO_IMAGES.taxi],
      hours: '24 Hours Open',
      services: [
        { name: 'Palani to Kodaikanal Round Trip (Sedan)', priceInr: 2600, isStartingPrice: true, imageUrl: DEMO_IMAGES.cab },
        { name: '7-Seater Ertiga / Innova Outstation', priceInr: 18, isStartingPrice: true, imageUrl: DEMO_IMAGES.carRental },
      ],
    }),
  makeBiz('services', 'Car Rental / Car Service', 'DriveEasy Car Rentals & Spa', 'Ashok Kumar',
    'Well-maintained self-drive & chauffeur cars plus ceramic coating and car spa detailing.',
    'Kovai Main Road', 'Pollachi', '9842020003', DEMO_IMAGES.carRental, {
      gallery: [DEMO_IMAGES.carRental, DEMO_IMAGES.carWash],
      services: [
        { name: '24-Hour Hatchback Self-Drive Rental', priceInr: 1600, isStartingPrice: true, imageUrl: DEMO_IMAGES.carRental },
        { name: 'Full Car Foam Wash & Interior Vacuum', priceInr: 499, imageUrl: DEMO_IMAGES.carWash },
      ],
    }),
  makeBiz('services', 'Tourist Bus Services', 'Surya Tourist & Tempo Traveller', 'Surya Prakash',
    '12-seater, 18-seater pushback tempo travellers and 50-seater luxury AC coaches for group tours.',
    'Palani Bypass', 'Udumalpet', '9842020004', DEMO_IMAGES.touristBus, {
      gallery: [DEMO_IMAGES.touristBus, DEMO_IMAGES.tourPackage],
      services: [
        { name: '14-Seater AC Tempo Traveller (Per Day)', priceInr: 4500, isStartingPrice: true, imageUrl: DEMO_IMAGES.touristBus },
        { name: '35-Seater Luxury Coach Wedding Charter', priceInr: 9500, isStartingPrice: true, imageUrl: DEMO_IMAGES.touristBus },
      ],
    }),
  makeBiz('services', 'Goods Transport', 'Kongu Parcel & Goods Carrier', 'Thangavelu M',
    'Safe intra-district and Tamil Nadu commercial parcel and agricultural goods delivery.',
    'Market Yard', 'Palani', '9842020005', DEMO_IMAGES.goodsTransport, {
      gallery: [DEMO_IMAGES.goodsTransport, DEMO_IMAGES.lorryTruck],
      services: [
        { name: 'Mini Truck / Dost Local Goods Trip', priceInr: 650, isStartingPrice: true, imageUrl: DEMO_IMAGES.goodsTransport },
        { name: 'Coimbatore–Palani Daily Parcel Service', priceInr: 180, isStartingPrice: true, imageUrl: DEMO_IMAGES.courier },
      ],
    }),
  makeBiz('services', 'Lorry / Truck Services', 'Sri Amman Heavy Logistics', 'Velusamy N',
    '14-ft to 32-ft closed container and open trucks for industrial, coconut, and agri cargo.',
    'Kinathukadavu Road', 'Pollachi', '9842020006', DEMO_IMAGES.lorryTruck, {
      gallery: [DEMO_IMAGES.lorryTruck, DEMO_IMAGES.goodsTransport],
      services: [
        { name: '17-Ft Eicher Container Truck Booking', priceInr: 3200, isStartingPrice: true, imageUrl: DEMO_IMAGES.lorryTruck },
        { name: 'Full-Load Intercity Freight Quote', priceInr: 7500, isStartingPrice: true, imageUrl: DEMO_IMAGES.goodsTransport },
      ],
    }),
  makeBiz('services', 'Active Drivers', 'SafeHands Acting Drivers', 'Raju G',
    'Background-verified, uniformed acting drivers for automatic & manual cars available 24/7.',
    'Raghavendra Nagar', 'Udumalpet', '9842020007', DEMO_IMAGES.driver, {
      gallery: [DEMO_IMAGES.driver],
      hours: '24 Hours Open',
      services: [
        { name: '4-Hour Local Acting Driver', priceInr: 450, isStartingPrice: true, imageUrl: DEMO_IMAGES.driver },
        { name: 'Outstation Full-Day Driver Allowance', priceInr: 1200, isStartingPrice: true, imageUrl: DEMO_IMAGES.taxi },
      ],
    }),
  makeBiz('services', 'Courier Services', 'SwiftTrack Express Courier', 'Nagaraj P',
    'Same-day local pickup, next-day Tamil Nadu delivery, and tracked national parcel shipping.',
    'Anna Nagar', 'Palani', '9842020008', DEMO_IMAGES.courier, {
      gallery: [DEMO_IMAGES.courier],
      services: [
        { name: 'Document Express Envelope (Tamil Nadu)', priceInr: 60, isStartingPrice: true, imageUrl: DEMO_IMAGES.courier },
        { name: 'E-Commerce Parcel Pickup (Up to 5kg)', priceInr: 190, isStartingPrice: true, imageUrl: DEMO_IMAGES.goodsTransport },
      ],
    }),
  makeBiz('services', 'Packers & Movers', 'CareShift Packers & Movers', 'Maheshwaran S',
    'Zero-damage home & office relocation with 3-layer bubble wrap, carton boxes, and insured transport.',
    'Mahalingapuram', 'Pollachi', '9842020009', DEMO_IMAGES.packers, {
      gallery: [DEMO_IMAGES.packers, DEMO_IMAGES.goodsTransport],
      services: [
        { name: '1BHK Local Shifting Package', priceInr: 3999, isStartingPrice: true, imageUrl: DEMO_IMAGES.packers },
        { name: '2BHK Complete Packing & Moving', priceInr: 6499, isStartingPrice: true, imageUrl: DEMO_IMAGES.packers },
      ],
    }),
  makeBiz('services', 'Electricians', 'VoltCare Home Electricians', 'Senthil Kumar',
    'Licensed electricians for house wiring, inverter installation, MCB repair, and earthing.',
    'Suleeswaranpatti', 'Pollachi', '9842020010', DEMO_IMAGES.electrician, {
      gallery: [DEMO_IMAGES.electrician, DEMO_IMAGES.electrical],
      services: [
        { name: 'Electrical Inspection & Fault Fix', priceInr: 250, isStartingPrice: true, imageUrl: DEMO_IMAGES.electrician },
        { name: 'Ceiling Fan / Inverter Installation', priceInr: 450, isStartingPrice: true, imageUrl: DEMO_IMAGES.electrical },
      ],
    }),
  makeBiz('services', 'Plumbers', 'AquaFlow Plumbing Works', 'Kannan R',
    '24-hour leak repair, bathroom fitting, borewell motor pump setup, and overhead tank cleaning.',
    'Dhali Road', 'Udumalpet', '9842020011', DEMO_IMAGES.plumber, {
      gallery: [DEMO_IMAGES.plumber],
      services: [
        { name: 'Tap / Pipe Leak Repair Visit', priceInr: 250, isStartingPrice: true, imageUrl: DEMO_IMAGES.plumber },
        { name: 'Overhead Water Tank Deep Cleaning', priceInr: 799, isStartingPrice: true, imageUrl: DEMO_IMAGES.cleaning },
      ],
    }),
  makeBiz('services', 'Carpenters', 'WoodCraft Bespoke Carpentry', 'Murugan S',
    'Modular kitchen cabinets, teakwood door fitting, wardrobe repairs, and custom furniture.',
    'Subramaniapuram', 'Palani', '9842020012', DEMO_IMAGES.carpenter, {
      gallery: [DEMO_IMAGES.carpenter, DEMO_IMAGES.interior],
      services: [
        { name: 'Door Hinge / Lock Repair', priceInr: 300, isStartingPrice: true, imageUrl: DEMO_IMAGES.carpenter },
        { name: 'Custom Wardrobe & Kitchen Estimate', priceInr: 999, isStartingPrice: true, imageUrl: DEMO_IMAGES.interior },
      ],
    }),
  makeBiz('services', 'Painters', 'ColorAura Home Painters', 'Sivakumar M',
    'Interior & exterior Asian Paints texture finish, waterproofing, and damp-proof wall coating.',
    'Kovai Road', 'Pollachi', '9842020013', DEMO_IMAGES.painter, {
      gallery: [DEMO_IMAGES.painter, DEMO_IMAGES.interior],
      services: [
        { name: '1BHK Interior Fresh Paint Package', priceInr: 6999, isStartingPrice: true, imageUrl: DEMO_IMAGES.painter },
        { name: 'Terrace Waterproofing Treatment', priceInr: 2500, isStartingPrice: true, imageUrl: DEMO_IMAGES.painter },
      ],
    }),
  makeBiz('services', 'Car Mechanics', 'AutoCare Multi-Brand Garage', 'Prabhu D',
    'Periodic car servicing, brake & clutch overhaul, OBD diagnostics, and AC gas refill.',
    'Palani Bypass', 'Udumalpet', '9842020014', DEMO_IMAGES.mechanic, {
      gallery: [DEMO_IMAGES.mechanic, DEMO_IMAGES.carWash],
      services: [
        { name: 'Periodic Engine Oil & Filter Service', priceInr: 2499, isStartingPrice: true, imageUrl: DEMO_IMAGES.mechanic },
        { name: '24x7 Breakdown Jump-Start & Rescue', priceInr: 499, isStartingPrice: true, imageUrl: DEMO_IMAGES.taxi },
      ],
    }),
  makeBiz('services', 'AC Installation & Repair', 'CoolBreeze AC & Fridge Care', 'Jeganathan V',
    'Split & window AC foam-jet cleaning, R32/R410 gas charging, uninstallation, and fridge repair.',
    'Gandhi Nagar', 'Udumalpet', '9842020015', DEMO_IMAGES.acRepair, {
      gallery: [DEMO_IMAGES.acRepair],
      services: [
        { name: 'Split AC Foam-Jet Deep Service', priceInr: 599, imageUrl: DEMO_IMAGES.acRepair },
        { name: 'AC Gas Refill & Leak Testing', priceInr: 1999, isStartingPrice: true, imageUrl: DEMO_IMAGES.acRepair },
      ],
    }),
  makeBiz('services', 'House Cleaning', 'CleanPro Deep Cleaning & Pest Control', 'Vasanth K',
    'Full home deep cleaning, sofa shampooing, kitchen degreasing, and herbal pest control.',
    'Mahalingapuram', 'Pollachi', '9842020016', DEMO_IMAGES.cleaning, {
      gallery: [DEMO_IMAGES.cleaning, DEMO_IMAGES.pestControl],
      services: [
        { name: '2BHK Complete Home Deep Cleaning', priceInr: 2999, isStartingPrice: true, imageUrl: DEMO_IMAGES.cleaning },
        { name: 'Termite & Cockroach Herbal Control', priceInr: 1199, isStartingPrice: true, imageUrl: DEMO_IMAGES.pestControl },
      ],
    }),
  makeBiz('services', 'Beauty Parlours', 'Elegance Unisex Salon & Spa', 'Deepika R',
    'Haircuts, keratin smoothing, facials, bridal makeover, and grooming packages.',
    'Raja Street', 'Palani', '9842020017', DEMO_IMAGES.salon, {
      gallery: [DEMO_IMAGES.salon, DEMO_IMAGES.beauty],
      services: [
        { name: 'Haircut, Spa & Grooming Combo', priceInr: 799, imageUrl: DEMO_IMAGES.salon },
        { name: 'Gold Glow Facial & Cleanup', priceInr: 1199, imageUrl: DEMO_IMAGES.beauty },
      ],
    }),
  makeBiz('services', 'Photography', 'ShutterCraft Candid Studio', 'Harish K',
    'Candid wedding photography, maternity shoots, baby portraits, and commercial product photography.',
    'Palani Town', 'Palani', '9842020018', DEMO_IMAGES.photography, {
      gallery: [DEMO_IMAGES.photography, DEMO_IMAGES.videography],
      services: [
        { name: 'Candid Wedding Photography (1 Day)', priceInr: 18000, isStartingPrice: true, imageUrl: DEMO_IMAGES.photography },
        { name: 'Product & Portfolio Studio Shoot', priceInr: 3500, isStartingPrice: true, imageUrl: DEMO_IMAGES.photography },
      ],
    }),
  makeBiz('services', 'Web Development', 'NextWave Web & App Studio', 'Arjun Dev',
    'Modern business websites, e-commerce stores, SEO, and Android/iOS mobile applications.',
    'Srinivasa Nagar', 'Udumalpet', '9842020019', DEMO_IMAGES.webDev, {
      gallery: [DEMO_IMAGES.webDev, DEMO_IMAGES.digitalMarketing],
      services: [
        { name: 'Business Website Design (5 Pages + SEO)', priceInr: 7999, isStartingPrice: true, imageUrl: DEMO_IMAGES.webDev },
        { name: 'Monthly Digital Marketing & Reels Pack', priceInr: 5999, isStartingPrice: true, imageUrl: DEMO_IMAGES.digitalMarketing },
      ],
    }),
  makeBiz('services', 'Chartered Accountants', 'Sundaram & Co. Tax & GST Advisory', 'CA Sundaram',
    'GST monthly filing, income tax returns, company incorporation, and MSME project reports.',
    'New Scheme Road', 'Pollachi', '9842020020', DEMO_IMAGES.accounting, {
      gallery: [DEMO_IMAGES.accounting, DEMO_IMAGES.legal],
      services: [
        { name: 'New GST Registration + 1st Month Filing', priceInr: 1499, imageUrl: DEMO_IMAGES.accounting },
        { name: 'Income Tax Return (ITR) Filing', priceInr: 999, isStartingPrice: true, imageUrl: DEMO_IMAGES.legal },
      ],
    }),

  // ===================== EDUCATION (ALL 14 SUBCATEGORIES) =====================
  makeBiz('education', 'Schools', 'Vidya Vikas Matriculation School', 'Dr. Shanmugam R',
    'K-12 holistic education with smart classrooms, robotics lab, sports academy, and safe bus transport.',
    'Bodipatti', 'Udumalpet', '9842040001', DEMO_IMAGES.school, {
      gallery: [DEMO_IMAGES.school, DEMO_IMAGES.academics],
      hours: '8:30 AM - 4:00 PM (Mon - Sat)',
      services: [
        { name: 'KG to Class V Admission & Prospectus', priceInr: 500, isStartingPrice: true, imageUrl: DEMO_IMAGES.school },
        { name: 'Higher Secondary Science & CS Stream', priceInr: 18000, isStartingPrice: true, imageUrl: DEMO_IMAGES.academics },
      ],
    }),
  makeBiz('education', 'Colleges', 'Sri GVG Arts & Science College', 'Prof. Kalaiselvi',
    'NAAC accredited UG & PG degrees in Computer Science, AI & Data Science, Commerce, and Biotechnology.',
    'Palani Road', 'Udumalpet', '9842040002', DEMO_IMAGES.college, {
      gallery: [DEMO_IMAGES.college, DEMO_IMAGES.computerTraining],
      services: [
        { name: 'B.Sc Computer Science / BCA (Per Sem)', priceInr: 14500, isStartingPrice: true, imageUrl: DEMO_IMAGES.college },
        { name: 'B.Com Accounting & Finance (Per Sem)', priceInr: 12000, isStartingPrice: true, imageUrl: DEMO_IMAGES.accounting },
      ],
    }),
  makeBiz('education', 'Academics', 'Apex Academic Foundation', 'Raghavan V',
    'Strong conceptual foundation for Class 6-12 CBSE & State Board with weekly tests and doubt clearing.',
    'Subramaniapuram', 'Palani', '9842040003', DEMO_IMAGES.academics, {
      gallery: [DEMO_IMAGES.academics, DEMO_IMAGES.tuition],
      services: [
        { name: 'Class 10 Board Excellence Batch (Monthly)', priceInr: 1500, imageUrl: DEMO_IMAGES.academics },
      ],
    }),
  makeBiz('education', 'NEET Coaching Centres', 'MedAchievers NEET Academy', 'Dr. Anand Kumar',
    'Intensive NEET & JEE coaching with NCERT line-by-line mastery, OMR mock tests, and medical mentorship.',
    'New Scheme Road', 'Pollachi', '9842040004', DEMO_IMAGES.neet, {
      gallery: [DEMO_IMAGES.neet, DEMO_IMAGES.academics],
      services: [
        { name: '1-Year NEET Repeater / Long-Term Batch', priceInr: 38000, isStartingPrice: true, imageUrl: DEMO_IMAGES.neet },
        { name: 'Weekend Class 11 & 12 Integrated NEET', priceInr: 18500, isStartingPrice: true, imageUrl: DEMO_IMAGES.competitive },
      ],
    }),
  makeBiz('education', 'Competitive Exam Coaching Centres', 'Sankalp TNPSC & Banking Academy', 'Ilangovan M',
    'Focused coaching for TNPSC Group I, II, IV, SSC, IBPS PO/Clerk, and Railway exams with library access.',
    'Bus Stand Road', 'Udumalpet', '9842040005', DEMO_IMAGES.competitive, {
      gallery: [DEMO_IMAGES.competitive],
      services: [
        { name: 'TNPSC Group II & IV Full Course', priceInr: 8500, isStartingPrice: true, imageUrl: DEMO_IMAGES.competitive },
        { name: 'All-India Mock Test Series (50 Tests)', priceInr: 999, imageUrl: DEMO_IMAGES.academics },
      ],
    }),
  makeBiz('education', 'Coaching Centres', 'BrightFuture Coaching Institute', 'Geetha Lakshmi',
    'Spoken English, IELTS foundation, aptitude training, and Class 10-12 board revision.',
    'RF Road', 'Palani', '9842040006', DEMO_IMAGES.tuition, {
      gallery: [DEMO_IMAGES.tuition],
      services: [
        { name: 'Spoken English & Interview Skills (60 Days)', priceInr: 2500, imageUrl: DEMO_IMAGES.tuition },
      ],
    }),
  makeBiz('education', 'Tuition Centres', 'Wisdom Maths & Science Tuition', 'Sundarraj P',
    'Small-batch evening tuition (max 12 students) for Class 9-12 Maths, Physics, Chemistry & Accounts.',
    'Mahalingapuram', 'Pollachi', '9842040007', DEMO_IMAGES.tuition, {
      gallery: [DEMO_IMAGES.tuition, DEMO_IMAGES.academics],
      services: [
        { name: 'Class 12 Maths & Physics Monthly Batch', priceInr: 1200, imageUrl: DEMO_IMAGES.tuition },
      ],
    }),
  makeBiz('education', 'Training Centres', 'SkillEdge Vocational Training', 'Praveena K',
    'Job-oriented Tally Prime with GST, MS Office, and Typewriting certification courses.',
    'Gandhi Nagar', 'Udumalpet', '9842040008', DEMO_IMAGES.computerTraining, {
      gallery: [DEMO_IMAGES.computerTraining],
      services: [
        { name: 'Tally Prime + GST Practical Course', priceInr: 3500, imageUrl: DEMO_IMAGES.accounting },
      ],
    }),
  makeBiz('education', 'Home Tuition', 'OneOnOne Home Tutors Network', 'Sathya Narayanan',
    'Verified male & female home tutors for CBSE, ICSE, Matriculation, and NEET foundation.',
    'Adivaram', 'Palani', '9842040009', DEMO_IMAGES.tuition, {
      gallery: [DEMO_IMAGES.tuition],
      services: [
        { name: '1-on-1 Home Tuition (Monthly Package)', priceInr: 3000, isStartingPrice: true, imageUrl: DEMO_IMAGES.tuition },
      ],
    }),
  makeBiz('education', 'Online Classes', 'EduStream Live Online Academy', 'Nivetha S',
    'Interactive live Zoom classes for school academics, coding for kids, and spoken English.',
    'Kovai Road', 'Pollachi', '9842040010', DEMO_IMAGES.onlineClass, {
      gallery: [DEMO_IMAGES.onlineClass],
      services: [
        { name: 'Live Coding & Python for Kids (Monthly)', priceInr: 1499, imageUrl: DEMO_IMAGES.onlineClass },
      ],
    }),
  makeBiz('education', 'Computer Training Institutes', 'CodeCraft Computer Academy', 'Karthik Raja',
    'Full-stack React & Node.js, Python Data Science, AutoCAD, UI/UX Figma, and placement support.',
    'Dhali Road', 'Udumalpet', '9842040011', DEMO_IMAGES.computerTraining, {
      gallery: [DEMO_IMAGES.computerTraining, DEMO_IMAGES.webDev],
      services: [
        { name: 'Full-Stack Web Development (3 Months)', priceInr: 9500, imageUrl: DEMO_IMAGES.webDev },
        { name: 'DCA / PGDCA Certification', priceInr: 4500, imageUrl: DEMO_IMAGES.computerTraining },
      ],
    }),
  makeBiz('education', 'Skill Development & Training Institutes', 'Nirmaan Technical Skill Hub', 'Murugesan T',
    'Practical hands-on training in CNC operation, solar installation, mobile repair, and tailoring.',
    'Dindigul Road', 'Palani', '9842040012', DEMO_IMAGES.computerTraining, {
      gallery: [DEMO_IMAGES.computerTraining, DEMO_IMAGES.solar],
      services: [
        { name: 'Smartphone Chip-Level Repair Course', priceInr: 6500, imageUrl: DEMO_IMAGES.mobileShop },
      ],
    }),
  makeBiz('education', 'Study Abroad & Educational Consultants', 'GlobalPath Overseas Education', 'Aishwarya R',
    'Free university shortlisting, IELTS/TOEFL prep, education loan guidance, and student visas for UK, Germany & Canada.',
    'Pollachi Town', 'Pollachi', '9842040013', DEMO_IMAGES.studyAbroad, {
      gallery: [DEMO_IMAGES.studyAbroad, DEMO_IMAGES.college],
      services: [
        { name: 'IELTS Intensive Training (8 Weeks)', priceInr: 6500, imageUrl: DEMO_IMAGES.studyAbroad },
      ],
    }),
  makeBiz('education', 'Other Educational Services', 'Abacus & Vedic Maths Genius Lab', 'Latha Devi',
    'Mental arithmetic, Vedic maths, calligraphy, and memory enhancement workshops for ages 5–14.',
    'Srinivasa Nagar', 'Udumalpet', '9842040014', DEMO_IMAGES.academics, {
      gallery: [DEMO_IMAGES.academics],
      services: [
        { name: 'Abacus Level 1 (3 Months + Kit)', priceInr: 2200, imageUrl: DEMO_IMAGES.academics },
      ],
    }),

  // ===================== REAL ESTATE & CONSTRUCTION =====================
  makeBiz('real_estate', 'Residential Properties', 'GreenAcres DTCP Plots & Villas', 'Ramasamy G',
    'DTCP & RERA approved residential plots and 2BHK/3BHK independent villas with bank loan facility.',
    'Pollachi Road', 'Udumalpet', '9842050001', DEMO_IMAGES.residential, {
      gallery: [DEMO_IMAGES.residential, DEMO_IMAGES.builder],
      services: [
        { name: 'DTCP Residential Plot (Per Cent Starting)', priceInr: 350000, isStartingPrice: true, imageUrl: DEMO_IMAGES.residential },
        { name: '2BHK Ready-to-Move Independent Villa', priceInr: 3800000, isStartingPrice: true, imageUrl: DEMO_IMAGES.residential },
      ],
    }),
  makeBiz('real_estate', 'Commercial Properties', 'PrimeSquare Commercial Spaces', 'Senthilkumar P',
    'Main-road retail showrooms, office floors, and industrial godowns on lease and sale.',
    'Dindigul Main Road', 'Palani', '9842050002', DEMO_IMAGES.commercial, {
      gallery: [DEMO_IMAGES.commercial],
      services: [
        { name: '1200 Sq.ft Main Road Shop Lease (Monthly)', priceInr: 22000, isStartingPrice: true, imageUrl: DEMO_IMAGES.commercial },
      ],
    }),
  makeBiz('real_estate', 'Rental Houses', 'HomeFind Rentals & PG', 'Valliappan M',
    'Verified zero-brokerage 1BHK, 2BHK family rental homes, and bachelors flats.',
    'Mahalingapuram', 'Pollachi', '9842050003', DEMO_IMAGES.rental, {
      gallery: [DEMO_IMAGES.rental, DEMO_IMAGES.hotelRoom],
      services: [
        { name: '2BHK Family Rental Home (Monthly)', priceInr: 9500, isStartingPrice: true, imageUrl: DEMO_IMAGES.rental },
      ],
    }),
  makeBiz('real_estate', 'Builders', 'VastuBuild Constructions', 'Er. Gowtham Raj',
    'Turnkey residential & commercial construction, 3D elevation, structural design, and renovation.',
    'Anusham Nagar', 'Udumalpet', '9842050004', DEMO_IMAGES.builder, {
      gallery: [DEMO_IMAGES.builder, DEMO_IMAGES.interior],
      services: [
        { name: 'Turnkey House Construction (Per Sq.ft)', priceInr: 2150, isStartingPrice: true, imageUrl: DEMO_IMAGES.builder },
        { name: '2D Vastu Floor Plan + 3D Elevation', priceInr: 9500, imageUrl: DEMO_IMAGES.interior },
      ],
    }),

  // ===================== EVENTS & FUNCTIONS =====================
  makeBiz('events', 'Marriage Halls', 'Sri Andal AC Thirumana Mandapam', 'Nataraj M',
    '800-seat centralized AC wedding hall, 350-seat dining hall, 12 AC guest rooms, and 100-car parking.',
    'Palani Bypass', 'Palani', '9842060001', DEMO_IMAGES.marriageHall, {
      gallery: [DEMO_IMAGES.marriageHall, DEMO_IMAGES.decoration],
      services: [
        { name: 'Full-Day AC Marriage Hall Booking', priceInr: 65000, isStartingPrice: true, imageUrl: DEMO_IMAGES.marriageHall },
        { name: 'Reception Evening Package', priceInr: 35000, isStartingPrice: true, imageUrl: DEMO_IMAGES.decoration },
      ],
    }),
  makeBiz('events', 'Function Halls', 'Lotus Convention & Party Hall', 'Kalyani S',
    'Modern 300-seat AC mini hall ideal for engagements, baby showers, birthdays, and corporate meets.',
    'New Scheme Road', 'Pollachi', '9842060002', DEMO_IMAGES.eventMgmt, {
      gallery: [DEMO_IMAGES.eventMgmt, DEMO_IMAGES.decoration],
      services: [
        { name: 'Half-Day AC Party Hall Booking', priceInr: 18000, isStartingPrice: true, imageUrl: DEMO_IMAGES.eventMgmt },
      ],
    }),
  makeBiz('events', 'Event Organisers', 'RoyalKnot Wedding Planners', 'Shruti & Vikram',
    'End-to-end destination & traditional wedding planning, floral mandap, DJ, and hospitality.',
    'Gandhi Nagar', 'Udumalpet', '9842060003', DEMO_IMAGES.decoration, {
      gallery: [DEMO_IMAGES.decoration, DEMO_IMAGES.djSound],
      services: [
        { name: 'Complete Wedding Decor + Planning', priceInr: 45000, isStartingPrice: true, imageUrl: DEMO_IMAGES.decoration },
      ],
    }),
  makeBiz('events', 'Catering Services', 'Madurai Virundhu Event Catering', 'Chef Mani',
    'Authentic South Indian banana-leaf kalyana virundhu, live chaat counters, and hygienic buffet.',
    'Raja Street', 'Palani', '9842060004', DEMO_IMAGES.catering, {
      gallery: [DEMO_IMAGES.catering],
      services: [
        { name: 'Traditional Banana-Leaf Feast (Per Plate)', priceInr: 320, isStartingPrice: true, imageUrl: DEMO_IMAGES.catering },
      ],
    }),

  // ===================== GOVERNMENT APPLICATIONS (ALL 7) =====================
  makeBiz('government', 'Aadhaar Services', 'Common Service Aadhaar Desk', 'Suresh K',
    'Aadhaar demographic update, PVC card print, mobile link slot booking, and e-KYC support.',
    'Taluk Office Road', 'Udumalpet', '9842070001', DEMO_IMAGES.aadhaar, {
      gallery: [DEMO_IMAGES.aadhaar],
      services: [{ name: 'Aadhaar PVC Print & Update Assistance', priceInr: 100, imageUrl: DEMO_IMAGES.aadhaar }],
    }),
  makeBiz('government', 'PAN Card Services', 'QuickPAN & Tax e-Sevai', 'Prabakaran M',
    'New PAN card application, name/DOB correction, and PAN-Aadhaar linking.',
    'Bus Stand', 'Palani', '9842070002', DEMO_IMAGES.govtService, {
      gallery: [DEMO_IMAGES.govtService],
      services: [{ name: 'New PAN Card / Correction Filing', priceInr: 250, imageUrl: DEMO_IMAGES.govtService }],
    }),
  makeBiz('government', 'Voter ID Services', 'Citizen e-Governance Centre', 'Ramesh V',
    'New Voter ID (Form 6), constituency transfer, and digital EPIC card download.',
    'Kovai Road', 'Pollachi', '9842070003', DEMO_IMAGES.govtService, {
      gallery: [DEMO_IMAGES.govtService],
      services: [{ name: 'Voter ID Enrollment & Card Print', priceInr: 80, imageUrl: DEMO_IMAGES.govtService }],
    }),
  makeBiz('government', 'Passport Applications', 'GlobalDoc Passport Seva Desk', 'Immanuel J',
    'Fresh passport & renewal online filing, Tatkal appointment booking, and police verification checklist.',
    'Court Road', 'Udumalpet', '9842070004', DEMO_IMAGES.studyAbroad, {
      gallery: [DEMO_IMAGES.studyAbroad, DEMO_IMAGES.govtService],
      services: [{ name: 'Passport Online Application & Slot Booking', priceInr: 300, imageUrl: DEMO_IMAGES.govtService }],
    }),
  makeBiz('government', 'Driving Licence Applications', 'Vahan & Sarathi RTO Desk', 'Bala S',
    'LLR, new Driving Licence, renewal, RC address change, and road tax online services.',
    'RTO Road', 'Palani', '9842070005', DEMO_IMAGES.carRental, {
      gallery: [DEMO_IMAGES.carRental, DEMO_IMAGES.govtService],
      services: [{ name: 'LLR / Driving Licence Online Filing', priceInr: 250, imageUrl: DEMO_IMAGES.govtService }],
    }),
  makeBiz('government', 'Ration Card Services', 'TN e-Sevai Smart Ration Kendra', 'Malarvizhi K',
    'New Smart Ration Card, member addition/deletion, and address update.',
    'Taluk Road', 'Pollachi', '9842070006', DEMO_IMAGES.aadhaar, {
      gallery: [DEMO_IMAGES.aadhaar],
      services: [{ name: 'Ration Card Member Update Filing', priceInr: 120, imageUrl: DEMO_IMAGES.aadhaar }],
    }),
  makeBiz('government', 'Government Certificate Applications', 'TN e-Sevai Digital Kendra', 'Karthikayan S',
    'Income, Community, Nativity, First Graduate, Patta/Chitta, and Birth/Death certificates.',
    'Court Road', 'Udumalpet', '9842070007', DEMO_IMAGES.govtService, {
      gallery: [DEMO_IMAGES.govtService],
      services: [{ name: 'Revenue / Community Certificate Filing', priceInr: 100, imageUrl: DEMO_IMAGES.govtService }],
    }),

  // ===================== ROOMS / ACCOMMODATION (ALL 5) =====================
  makeBiz('rooms', 'Single & Double Rooms', 'Sri Residency AC Rooms', 'Mohanraj K',
    'Clean AC & Non-AC single and double rooms near bus stand with Wi-Fi and 24-hr hot water.',
    'Bus Stand Road', 'Palani', '9842080001', DEMO_IMAGES.hotelRoom, {
      gallery: [DEMO_IMAGES.hotelRoom, DEMO_IMAGES.resort],
      hours: '24 Hours Check-in',
      services: [
        { name: 'Deluxe AC Double Room (Per Night)', priceInr: 1499, imageUrl: DEMO_IMAGES.hotelRoom },
        { name: 'Standard Non-AC Single Room (Per Night)', priceInr: 799, imageUrl: DEMO_IMAGES.hotelRoom },
      ],
    }),
  makeBiz('rooms', 'PG / Hostel', 'GreenNest Men & Women PG Hostel', 'Sudha Rani',
    'Safe furnished PG rooms with 3-time homely meals, Wi-Fi, laundry, and CCTV security.',
    'College Road', 'Udumalpet', '9842080002', DEMO_IMAGES.hostel, {
      gallery: [DEMO_IMAGES.hostel],
      services: [{ name: '2-Sharing Room with Food (Monthly)', priceInr: 6500, imageUrl: DEMO_IMAGES.hostel }],
    }),
  makeBiz('rooms', 'Cottages & Resorts', 'Anamalai Mist Eco Cottages', 'Vikramaditya R',
    'Nature-immersed coconut-grove cottages near Aliyar & Topslip with campfire and pool.',
    'Aliyar Road', 'Pollachi', '9842080003', DEMO_IMAGES.resort, {
      gallery: [DEMO_IMAGES.resort, DEMO_IMAGES.hotelRoom],
      services: [{ name: 'Luxury Wooden Cottage + Breakfast', priceInr: 3499, isStartingPrice: true, imageUrl: DEMO_IMAGES.resort }],
    }),
  makeBiz('rooms', 'Serviced Apartments', 'PalmView Serviced Suites', 'Nithish K',
    '2BHK furnished serviced apartments with kitchen for families and corporate stays.',
    'Mahalingapuram', 'Pollachi', '9842080004', DEMO_IMAGES.rental, {
      gallery: [DEMO_IMAGES.rental, DEMO_IMAGES.hotelRoom],
      services: [{ name: '2BHK Daily Serviced Suite', priceInr: 2800, imageUrl: DEMO_IMAGES.rental }],
    }),
  makeBiz('rooms', 'Guest Houses', 'Thirumoorthy Hill Guest House', 'Selvaraj N',
    'Peaceful family guest house for pilgrims and weekend nature visitors.',
    'Thirumoorthy Nagar', 'Udumalpet', '9842080005', DEMO_IMAGES.residential, {
      gallery: [DEMO_IMAGES.residential, DEMO_IMAGES.resort],
      services: [{ name: 'Family 4-Bed Suite (Per Night)', priceInr: 1999, imageUrl: DEMO_IMAGES.hotelRoom }],
    }),

  // ===================== PACKAGES (ALL 4) =====================
  makeBiz('packages', 'Tour & Travel Packages', 'Western Ghats Holiday Planners', 'Gopinath V',
    'Curated Valparai, Munnar, Kodaikanal, and Ooty family & honeymoon tour packages.',
    'New Scheme Road', 'Pollachi', '9842090001', DEMO_IMAGES.tourPackage, {
      gallery: [DEMO_IMAGES.tourPackage, DEMO_IMAGES.resort],
      services: [
        { name: '2N/3D Valparai & Aliyar Family Package', priceInr: 7999, isStartingPrice: true, imageUrl: DEMO_IMAGES.tourPackage },
        { name: '3N/4D Munnar Hill Escape (Per Couple)', priceInr: 12999, isStartingPrice: true, imageUrl: DEMO_IMAGES.resort },
      ],
    }),
  makeBiz('packages', 'Wedding & Event Packages', 'Subhamastu Complete Wedding Combo', 'Raghuraman S',
    'All-inclusive decor, candid photo/video, DJ, and catering packages for stress-free weddings.',
    'Adivaram', 'Palani', '9842090002', DEMO_IMAGES.decoration, {
      gallery: [DEMO_IMAGES.decoration, DEMO_IMAGES.marriageHall],
      services: [{ name: 'Silver Wedding Combo (Decor + Photo + DJ)', priceInr: 55000, isStartingPrice: true, imageUrl: DEMO_IMAGES.decoration }],
    }),
  makeBiz('packages', 'Holiday & Weekend Packages', 'Topslip Jungle & Waterfall Weekend', 'Senthil Raja',
    'Weekend adventure packages covering Monkey Falls, Aliyar Dam, and Anamalai forest safari.',
    'Udumalpet Road', 'Pollachi', '9842090003', DEMO_IMAGES.resort, {
      gallery: [DEMO_IMAGES.resort, DEMO_IMAGES.tourPackage],
      services: [{ name: '1-Day Pollachi Nature & Falls Tour', priceInr: 1499, isStartingPrice: true, imageUrl: DEMO_IMAGES.tourPackage }],
    }),
  makeBiz('packages', 'Business & Service Packages', 'Startup Launch Growth Bundle', 'Karthik M',
    'Complete logo, 5-page website, Google Business setup, and 1-month social media launch pack.',
    'Gandhi Chowk', 'Udumalpet', '9842090004', DEMO_IMAGES.digitalMarketing, {
      gallery: [DEMO_IMAGES.digitalMarketing, DEMO_IMAGES.webDev],
      services: [{ name: 'Local Business Digital Launch Pack', priceInr: 9999, imageUrl: DEMO_IMAGES.digitalMarketing }],
    }),

  // ===================== GYM / FITNESS CENTRE (ALL 4) =====================
  makeBiz('gym', 'Unisex Gym', 'IronCore Unisex Fitness & Gym', 'Coach Vignesh',
    'Imported strength machines, cardio zone, InBody composition scan, and certified trainers.',
    'Bus Stand Road', 'Udumalpet', '9842100001', DEMO_IMAGES.gym, {
      gallery: [DEMO_IMAGES.gym],
      hours: '5:30 AM - 9:30 PM (Mon - Sat)',
      services: [
        { name: 'Monthly Gym Membership', priceInr: 999, imageUrl: DEMO_IMAGES.gym },
        { name: 'Quarterly Transformation Pack', priceInr: 2499, imageUrl: DEMO_IMAGES.gym },
      ],
    }),
  makeBiz('gym', 'Fitness & CrossFit Studio', 'BeastMode CrossFit & Functional Box', 'Arunachalam P',
    'High-intensity functional training, kettlebells, battle ropes, and fat-loss bootcamps.',
    'New Scheme Road', 'Pollachi', '9842100002', DEMO_IMAGES.gym, {
      gallery: [DEMO_IMAGES.gym],
      services: [{ name: 'Monthly CrossFit Group Coaching', priceInr: 1499, imageUrl: DEMO_IMAGES.gym }],
    }),
  makeBiz('gym', 'Yoga & Zumba Centre', 'Prana Yoga & Zumba Wellness', 'Yogacharya Meera',
    'Morning Hatha & Ashtanga yoga, prenatal yoga, and high-energy ladies Zumba fitness.',
    'Subramaniapuram', 'Palani', '9842100003', DEMO_IMAGES.yoga, {
      gallery: [DEMO_IMAGES.yoga],
      services: [{ name: 'Monthly Morning Yoga / Zumba Batch', priceInr: 899, imageUrl: DEMO_IMAGES.yoga }],
    }),
  makeBiz('gym', 'Personal Training & Martial Arts', 'DragonKick Karate & MMA Academy', 'Master Surya',
    'Self-defense, kickboxing, Silambam, and 1-on-1 personal fitness transformation.',
    'Gandhi Nagar', 'Udumalpet', '9842100004', DEMO_IMAGES.martialArts, {
      gallery: [DEMO_IMAGES.martialArts, DEMO_IMAGES.gym],
      services: [{ name: 'Monthly Karate / MMA Training', priceInr: 1000, imageUrl: DEMO_IMAGES.martialArts }],
    }),

  // ===================== OTHER BUSINESS (ALL 4) =====================
  makeBiz('other-business', 'All Other Businesses', 'Kongu Solar & Water Solutions', 'Prakash R',
    'Rooftop solar power plants, solar water heaters, and RO industrial water purifiers.',
    'Dhali Road', 'Udumalpet', '9842110001', DEMO_IMAGES.solar, {
      gallery: [DEMO_IMAGES.solar],
      products: [
        { name: '3kW On-Grid Rooftop Solar System', priceInr: 165000, description: 'Includes MNRE subsidy assistance & 25-yr panel warranty.', imageUrl: DEMO_IMAGES.solar },
      ],
    }),
  makeBiz('other-business', 'Consulting & Agencies', 'Apex Business & MSME Consultancy', 'Ramesh Babu',
    'Udyam MSME registration, FSSAI food license, trademark filing, and bank loan DPR.',
    'Gandhi Chowk', 'Udumalpet', '9842110002', DEMO_IMAGES.consulting, {
      gallery: [DEMO_IMAGES.consulting],
      services: [{ name: 'MSME + FSSAI License Registration', priceInr: 1999, imageUrl: DEMO_IMAGES.consulting }],
    }),
  makeBiz('other-business', 'Agriculture & Allied', 'Anamalai Coco & Agri Supplies', 'Kandasamy P',
    'Drip irrigation kits, organic bio-fertilizers, sprayers, and coconut farm inputs.',
    'Anaimalai Road', 'Pollachi', '9842110003', DEMO_IMAGES.agriculture, {
      gallery: [DEMO_IMAGES.agriculture],
      products: [
        { name: '1-Acre Drip Irrigation Complete Kit', priceInr: 14500, description: 'UV-stabilized lateral pipes, filters, and fittings.', imageUrl: DEMO_IMAGES.agriculture },
      ],
    }),
  makeBiz('other-business', 'Manufacturing & Wholesale', 'Kongu Coir & Packaging Works', 'Sivanesan T',
    'Export-grade coco peat 5kg blocks, corrugated shipping boxes, and wholesale eco-packaging.',
    'Industrial Estate', 'Palani', '9842110004', DEMO_IMAGES.manufacturing, {
      gallery: [DEMO_IMAGES.manufacturing],
      products: [
        { name: 'Low-EC Coco Peat 5kg Block (Pack of 10)', priceInr: 1350, description: 'Washed coir pith blocks for nurseries and hydroponics.', imageUrl: DEMO_IMAGES.agriculture },
      ],
    }),
];

// ===================== PORTFOLIO / CAREER HUB (ALL 14 CATEGORIES + SPORTS & ESPORTS) =====================
export const DEMO_PORTFOLIO_SPECS: DemoPortfolioSpec[] = [
  {
    portfolioType: 'professional',
    fullName: 'Karthik Subramanian',
    profession: 'Full-Stack React Native & Node.js Developer',
    category: 'IT Professionals',
    subCategory: 'Web & App Development',
    description: '5+ years building production mobile apps with Expo React Native, TypeScript, PostgreSQL, and AWS.',
    contactNumber: '9843010001',
    email: 'demo.karthik.it@infovault.local',
    district: 'Udumalpet',
    locality: 'Srinivasa Nagar',
    profileImage: DEMO_IMAGES.itPortrait,
    bannerImage: DEMO_IMAGES.webDev,
    skills: ['React Native', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker'],
    experience: '5 Years',
    socialLinks: {
      linkedin: 'https://www.linkedin.com/in/karthik-dev-demo/',
      github: 'https://github.com/karthik-demo',
      website: 'https://infovaulte.in/demo/karthik',
    },
    posts: [
      { id: 'demo-post-it-1', imageUrl: DEMO_IMAGES.webDev, caption: 'E-Commerce Mobile App UI & Payment Architecture', createdAt: '2026-12-01T10:00:00Z' },
      { id: 'demo-post-it-2', imageUrl: DEMO_IMAGES.computerShop, caption: 'Real-time Inventory Dashboard in React + PostgreSQL', createdAt: '2026-12-05T10:00:00Z' },
    ],
    extraDetails: { experienceYears: 5, technologies: ['React Native', 'Expo', 'Prisma', 'Express'] },
    achievements: [
      { title: '15+ Production Mobile Apps Shipped', description: 'Delivered Android & iOS apps for retail and healthcare clients.', achievedDate: '2025', imageUrl: DEMO_IMAGES.webDev },
      { title: 'AWS Certified Developer Associate', description: 'Cloud architecture & serverless API certification.', achievedDate: '2024', imageUrl: DEMO_IMAGES.computerTraining },
    ],
  },
  {
    portfolioType: 'professional',
    fullName: 'Divya Krishnan',
    profession: 'Digital Marketing Strategist & Brand Creator',
    category: 'Influencers & Digital Marketing',
    subCategory: 'Social Media Marketer',
    description: 'Helping local brands scale via Meta Ads, Google Business SEO, and high-converting regional video campaigns.',
    contactNumber: '9843010002',
    email: 'demo.divya.mkt@infovault.local',
    district: 'Pollachi',
    locality: 'New Scheme Road',
    profileImage: DEMO_IMAGES.influencerPortrait,
    bannerImage: DEMO_IMAGES.digitalMarketing,
    skills: ['Meta Ads', 'Google SEO', 'Brand Strategy', 'Reels Marketing'],
    experience: '4 Years',
    socialLinks: {
      instagram: 'https://www.instagram.com/divya_digital_demo/',
      youtube: 'https://www.youtube.com/@divyadigitaldemo',
      linkedin: 'https://www.linkedin.com/in/divya-demo/',
    },
    posts: [
      { id: 'demo-post-inf-1', imageUrl: DEMO_IMAGES.digitalMarketing, caption: '3.8x ROAS Campaign for Coimbatore Retail Brand', createdAt: '2026-12-02T10:00:00Z' },
    ],
    extraDetails: { followersCount: '92K+', platforms: ['Instagram', 'YouTube'] },
    achievements: [
      { title: '50+ Local Brand Launches', description: 'Managed ₹25L+ in regional ad spend with positive ROI.', achievedDate: '2025', imageUrl: DEMO_IMAGES.digitalMarketing },
    ],
  },
  {
    portfolioType: 'professional',
    fullName: 'Aravind Tech & Vlogs',
    profession: 'Tech Reviewer & Tamil Lifestyle YouTuber',
    category: 'YouTubers',
    subCategory: 'Tech & Lifestyle YouTuber',
    description: 'Unbiased Tamil smartphone reviews, budget gadget unboxings, and Western Ghats travel vlogs.',
    contactNumber: '9843010003',
    email: 'demo.aravind.yt@infovault.local',
    district: 'Udumalpet',
    locality: 'Gandhi Nagar',
    profileImage: DEMO_IMAGES.youtuber,
    bannerImage: DEMO_IMAGES.videography,
    skills: ['4K Video Production', 'Tech Reviews', 'Scriptwriting', 'YouTube SEO'],
    experience: '4 Years',
    socialLinks: {
      youtube: 'https://www.youtube.com/@aravindtechdemo',
      instagram: 'https://www.instagram.com/aravind_yt_demo/',
    },
    posts: [
      { id: 'demo-post-yt-1', imageUrl: DEMO_IMAGES.youtuber, caption: 'Studio Setup Tour 2026 — 4K Camera & Lighting Rig', createdAt: '2026-12-03T10:00:00Z' },
      { id: 'demo-post-yt-2', imageUrl: DEMO_IMAGES.mobileShop, caption: 'Best 5G Phones Under ₹20,000 — Full Camera Test', createdAt: '2026-12-10T10:00:00Z' },
    ],
    extraDetails: {
      channelName: 'Aravind Tech & Vlogs',
      subscribers: '145,000',
      totalVideos: '310',
      contentNiche: 'Tech & Travel Vlogs',
    },
    achievements: [
      { title: 'YouTube Silver Play Button (100K+)', description: 'Crossed 145K subscribers and 18M+ total channel views.', achievedDate: '2025', imageUrl: DEMO_IMAGES.youtuber },
    ],
  },
  {
    portfolioType: 'professional',
    fullName: 'Sneha Mohan (@sneha_reels)',
    profession: 'Instagram Fashion & Food Influencer',
    category: 'Instagram Influencers',
    subCategory: 'Reels & Lifestyle Creator',
    description: 'Curating ethnic fashion lookbooks, Pollachi cafe reviews, and boutique brand collaborations.',
    contactNumber: '9843010004',
    email: 'demo.sneha.ig@infovault.local',
    district: 'Pollachi',
    locality: 'Mahalingapuram',
    profileImage: DEMO_IMAGES.instagrammer,
    bannerImage: DEMO_IMAGES.womensClothing,
    skills: ['Reels Choreography', 'Fashion Styling', 'Brand Collabs', 'UGC Video'],
    experience: '3 Years',
    socialLinks: {
      instagram: 'https://www.instagram.com/sneha_reels_demo/',
      youtube: 'https://www.youtube.com/@snehareelsdemo',
    },
    posts: [
      { id: 'demo-post-ig-1', imageUrl: DEMO_IMAGES.saree, caption: 'Festive Kanchipuram Silk Draping Lookbook', createdAt: '2026-12-04T10:00:00Z' },
    ],
    extraDetails: {
      instagramUsername: '@sneha_reels_demo',
      followers: '118K',
      engagementRate: '6.4%',
    },
    achievements: [
      { title: 'Best Regional Fashion Creator', description: 'Featured across 30+ Tamil Nadu boutique campaigns.', achievedDate: '2025', imageUrl: DEMO_IMAGES.saree },
    ],
  },
  {
    portfolioType: 'professional',
    fullName: 'Vishnu & Keerthi',
    profession: 'Travel & Couple Storytellers',
    category: 'Couples',
    subCategory: 'Couple Creators',
    description: 'Documenting weekend road trips, eco-resorts, and couple photography across South India.',
    contactNumber: '9843010005',
    email: 'demo.couple@infovault.local',
    district: 'Pollachi',
    locality: 'Aliyar Road',
    profileImage: DEMO_IMAGES.couple,
    bannerImage: DEMO_IMAGES.resort,
    skills: ['Couple Travel Vlogs', 'Resort Reviews', 'Drone Cinematics'],
    experience: '2 Years',
    socialLinks: {
      instagram: 'https://www.instagram.com/vishnukeerthi_demo/',
      youtube: 'https://www.youtube.com/@vishnukeerthidemo',
    },
    posts: [
      { id: 'demo-post-cp-1', imageUrl: DEMO_IMAGES.couple, caption: 'Sunset Trails at Valparai & Aliyar', createdAt: '2026-12-06T10:00:00Z' },
    ],
    extraDetails: { partnerOne: 'Vishnu', partnerTwo: 'Keerthi' },
    achievements: [
      { title: '25+ Resort & Stay Collaborations', description: 'Created visual stories across Western Ghats eco-resorts.', achievedDate: '2025', imageUrl: DEMO_IMAGES.resort },
    ],
  },
  {
    portfolioType: 'professional',
    fullName: 'Kongu Riders & Friends Squad',
    profession: '4-Member Travel & Photography Squad',
    category: 'Friends',
    subCategory: 'Friends Group',
    description: 'Four college friends exploring hill stations, street food, and weekend charity rides.',
    contactNumber: '9843010006',
    email: 'demo.friends@infovault.local',
    district: 'Palani',
    locality: 'Adivaram',
    profileImage: DEMO_IMAGES.friends,
    bannerImage: DEMO_IMAGES.tourPackage,
    skills: ['Group Travel', 'Moto Vlogging', 'Community Drives'],
    experience: '3 Years',
    socialLinks: {
      instagram: 'https://www.instagram.com/konguriders_demo/',
    },
    posts: [
      { id: 'demo-post-fr-1', imageUrl: DEMO_IMAGES.friends, caption: 'Sunday Morning Ride to Thirumoorthy Hills', createdAt: '2026-12-07T10:00:00Z' },
    ],
    extraDetails: {
      members: [
        { name: 'Akash V', role: 'Lead Rider' },
        { name: 'Bala S', role: 'Drone Pilot' },
        { name: 'Charan R', role: 'Editor' },
        { name: 'Deepak K', role: 'Route Planner' },
      ],
    },
    achievements: [
      { title: '5,000+ KM Charity Ride Completed', description: 'Raised school kits for 120 rural students.', achievedDate: '2025', imageUrl: DEMO_IMAGES.friends },
    ],
  },
  {
    portfolioType: 'professional',
    fullName: 'PixelPulse Creative Team',
    profession: '6-Member Branding, Photo & Motion Team',
    category: 'Teams',
    subCategory: 'Creative Team',
    description: 'Collaborative media crew delivering wedding films, commercial ads, and brand identities.',
    contactNumber: '9843010007',
    email: 'demo.team@infovault.local',
    district: 'Udumalpet',
    locality: 'Bus Stand Road',
    profileImage: DEMO_IMAGES.teamWork,
    bannerImage: DEMO_IMAGES.graphicDesign,
    skills: ['Commercial Ads', 'Motion Graphics', 'Brand Identity', '4K Editing'],
    experience: '5 Years',
    subProfileType: 'team',
    socialLinks: {
      instagram: 'https://www.instagram.com/pixelpulse_demo/',
      website: 'https://infovaulte.in/demo/pixelpulse',
    },
    posts: [
      { id: 'demo-post-tm-1', imageUrl: DEMO_IMAGES.teamWork, caption: 'Behind the Scenes — Commercial Ad Shoot', createdAt: '2026-12-08T10:00:00Z' },
    ],
    extraDetails: {
      subProfileType: 'team',
      members: [
        { name: 'Surya M', role: 'Creative Director' },
        { name: 'Nithya S', role: 'Motion Designer' },
        { name: 'Gokul R', role: 'DOP' },
        { name: 'Kiran P', role: 'Sound Designer' },
      ],
    },
    achievements: [
      { title: '40+ Commercial Brand Films', description: 'Produced TV & social campaigns across Tamil Nadu.', achievedDate: '2025', imageUrl: DEMO_IMAGES.videography },
    ],
  },
  {
    portfolioType: 'professional',
    fullName: 'Adv. Meenakshi Sundaram',
    profession: 'Civil & Property Legal Consultant',
    category: 'Professionals',
    subCategory: 'Legal & Property Specialist',
    description: '12+ years in property title verification, registration documentation, and corporate advisory.',
    contactNumber: '9843010008',
    email: 'demo.legal@infovault.local',
    district: 'Udumalpet',
    locality: 'Court Road',
    profileImage: DEMO_IMAGES.legal,
    bannerImage: DEMO_IMAGES.consulting,
    skills: ['Title Verification', 'Property Registration', 'Contract Drafting'],
    experience: '12 Years',
    socialLinks: {
      linkedin: 'https://www.linkedin.com/in/meenakshi-legal-demo/',
    },
    posts: [
      { id: 'demo-post-pro-1', imageUrl: DEMO_IMAGES.legal, caption: 'DTCP & Patta Legal Checklist for Home Buyers', createdAt: '2026-12-09T10:00:00Z' },
    ],
    achievements: [
      { title: '1,200+ Clear Property Title Audits', description: 'Trusted legal advisor for banks and developers.', achievedDate: '2025', imageUrl: DEMO_IMAGES.legal },
    ],
  },
  {
    portfolioType: 'professional',
    fullName: 'KovaiCloud Tech Pvt Ltd',
    profession: 'Software & Cloud Solutions Company',
    category: 'Companies',
    subCategory: 'IT & Software Company',
    description: 'B2B ERP, mobile app engineering, and cloud DevOps company serving SMEs across South India.',
    contactNumber: '9843010009',
    email: 'demo.company@infovault.local',
    district: 'Pollachi',
    locality: 'Kovai Main Road',
    profileImage: DEMO_IMAGES.companyOffice,
    bannerImage: DEMO_IMAGES.commercial,
    skills: ['Enterprise ERP', 'Mobile Apps', 'Cloud DevOps', 'AI Automation'],
    experience: '7 Years',
    socialLinks: {
      linkedin: 'https://www.linkedin.com/company/kovaicloud-demo/',
      website: 'https://infovaulte.in/demo/kovaicloud',
    },
    posts: [
      { id: 'demo-post-co-1', imageUrl: DEMO_IMAGES.companyOffice, caption: 'Our Pollachi Engineering & Support Hub', createdAt: '2026-12-10T10:00:00Z' },
    ],
    achievements: [
      { title: 'ISO 27001 Certified Delivery', description: '25-member engineering team serving 80+ SME clients.', achievedDate: '2025', imageUrl: DEMO_IMAGES.companyOffice },
    ],
  },
  // SPORTS PLAYERS & SPORTS TEAMS
  {
    portfolioType: 'professional',
    fullName: 'Praveen Kumar R',
    profession: 'District Cricket All-Rounder & Batting Coach',
    category: 'Sports Players',
    subCategory: 'Cricket Player',
    description: 'TNCA district league all-rounder and certified youth cricket batting & fielding coach.',
    contactNumber: '9843010010',
    email: 'demo.praveen.cricket@infovault.local',
    district: 'Palani',
    locality: 'Stadium Road',
    profileImage: DEMO_IMAGES.cricket,
    bannerImage: DEMO_IMAGES.cricket,
    skills: ['Right-Hand Batsman', 'Off-Spin Bowling', 'Youth Coaching'],
    experience: '6 Years',
    subProfileType: 'sports_player',
    socialLinks: {
      instagram: 'https://www.instagram.com/praveen_cricket_demo/',
    },
    posts: [
      { id: 'demo-post-sp-1', imageUrl: DEMO_IMAGES.cricket, caption: 'District League Final — 78* (46 balls)', createdAt: '2026-12-11T10:00:00Z' },
    ],
    extraDetails: { sport: 'Cricket', subProfileType: 'sports_player' },
    achievements: [
      { title: 'District League MVP 2025', description: '540 runs & 18 wickets in 12 tournament matches.', achievedDate: '2025', imageUrl: DEMO_IMAGES.cricket },
    ],
  },
  {
    portfolioType: 'professional',
    fullName: 'Udumalpet Strikers Cricket XI',
    profession: 'Division-A Leather & Tennis Ball Cricket Team',
    category: 'Sports Players',
    subCategory: 'Cricket Team',
    description: '15-member competitive cricket club participating in Tiruppur & Coimbatore district tournaments.',
    contactNumber: '9843010011',
    email: 'demo.strikers.cricket@infovault.local',
    district: 'Udumalpet',
    locality: 'Stadium Road',
    profileImage: DEMO_IMAGES.cricket,
    bannerImage: DEMO_IMAGES.cricket,
    skills: ['Leather Ball T20', 'District League', 'Weekend Practice'],
    experience: '5 Years',
    subProfileType: 'team',
    socialLinks: {
      instagram: 'https://www.instagram.com/udumalpet_strikers_demo/',
    },
    posts: [
      { id: 'demo-post-st-1', imageUrl: DEMO_IMAGES.cricket, caption: 'Champions — Kongu Premier Trophy 2026', createdAt: '2026-12-12T10:00:00Z' },
    ],
    extraDetails: {
      sport: 'Cricket',
      subProfileType: 'team',
      members: [
        { name: 'Praveen R', role: 'Captain / All-Rounder' },
        { name: 'Vignesh M', role: 'Wicketkeeper' },
        { name: 'Karthik S', role: 'Fast Bowler' },
      ],
    },
    achievements: [
      { title: 'Kongu Premier Trophy Winners', description: 'Undefeated across 6 knockout matches.', achievedDate: '2026', imageUrl: DEMO_IMAGES.cricket },
    ],
  },
  {
    portfolioType: 'professional',
    fullName: 'Pollachi United FC',
    profession: 'District 7s & 11s Football Team',
    category: 'Sports Players',
    subCategory: 'Football Team',
    description: 'Competitive youth football squad competing in state-level 7s floodlight & district 11s leagues.',
    contactNumber: '9843010012',
    email: 'demo.pollachi.fc@infovault.local',
    district: 'Pollachi',
    locality: 'College Ground',
    profileImage: DEMO_IMAGES.football,
    bannerImage: DEMO_IMAGES.football,
    skills: ['11-a-side Football', '7s Floodlight', 'Youth Trials'],
    experience: '4 Years',
    subProfileType: 'team',
    socialLinks: {
      instagram: 'https://www.instagram.com/pollachi_united_fc_demo/',
    },
    posts: [
      { id: 'demo-post-fb-1', imageUrl: DEMO_IMAGES.football, caption: 'Floodlight 7s Semi-Final Victory', createdAt: '2026-12-13T10:00:00Z' },
    ],
    extraDetails: { sport: 'Football', subProfileType: 'team' },
    achievements: [
      { title: 'Coimbatore District Runners-Up', description: 'Top-scoring attack with 24 goals in season.', achievedDate: '2025', imageUrl: DEMO_IMAGES.football },
    ],
  },
  {
    portfolioType: 'professional',
    fullName: 'Palani Hoopers Basketball Club',
    profession: '3x3 & Full-Court Basketball Team',
    category: 'Sports Players',
    subCategory: 'Basketball Team',
    description: 'Energetic college & open-category basketball team training daily at Palani Sports Complex.',
    contactNumber: '9843010013',
    email: 'demo.palani.hoopers@infovault.local',
    district: 'Palani',
    locality: 'Sports Complex',
    profileImage: DEMO_IMAGES.basketball,
    bannerImage: DEMO_IMAGES.basketball,
    skills: ['5v5 Basketball', '3x3 Streetball', 'Conditioning'],
    experience: '3 Years',
    subProfileType: 'team',
    socialLinks: {
      instagram: 'https://www.instagram.com/palani_hoopers_demo/',
    },
    posts: [
      { id: 'demo-post-bb-1', imageUrl: DEMO_IMAGES.basketball, caption: 'Dindigul Inter-District 3x3 Gold', createdAt: '2026-12-14T10:00:00Z' },
    ],
    extraDetails: { sport: 'Basketball', subProfileType: 'team' },
    achievements: [
      { title: 'Dindigul 3x3 Champions', description: 'First place in open men division.', achievedDate: '2025', imageUrl: DEMO_IMAGES.basketball },
    ],
  },
  {
    portfolioType: 'professional',
    fullName: 'Sathish Raj',
    profession: 'Candid Wedding Photographer & 4K Cinematographer',
    category: 'Photography & Video Editing',
    subCategory: 'Wedding Photography',
    description: 'Capturing timeless South Indian weddings, pre-wedding reels, and DaVinci Resolve color grading.',
    contactNumber: '9843010014',
    email: 'demo.sathish.photo@infovault.local',
    district: 'Udumalpet',
    locality: 'Gandhi Nagar',
    profileImage: DEMO_IMAGES.photography,
    bannerImage: DEMO_IMAGES.videography,
    skills: ['Candid Photography', '4K Gimbal', 'DaVinci Resolve', 'Drone Aerial'],
    experience: '6 Years',
    socialLinks: {
      instagram: 'https://www.instagram.com/sathishraj_films_demo/',
      youtube: 'https://www.youtube.com/@sathishrajfilmsdemo',
    },
    posts: [
      { id: 'demo-post-ph-1', imageUrl: DEMO_IMAGES.photography, caption: 'Traditional Muhurtham Candid Frames', createdAt: '2026-12-15T10:00:00Z' },
    ],
    achievements: [
      { title: '120+ Weddings Covered', description: 'Featured wedding storyteller across Coimbatore & Madurai.', achievedDate: '2025', imageUrl: DEMO_IMAGES.photography },
    ],
  },
  // E-SPORTS INDIVIDUAL PLAYERS (WITH MANDATORY GAME ID / UID & SYNCED TO SPORTS)
  {
    portfolioType: 'professional',
    fullName: 'Vikram "REX" Anand',
    profession: 'BGMI IGL & Competitive Esports Athlete',
    category: 'E-sports Players',
    subCategory: 'BGMI / PUBG Player',
    description: 'Competitive BGMI In-Game Leader with 3+ years of tier-1 scrims and LAN podium finishes.',
    contactNumber: '9843010015',
    email: 'demo.rex.esports@infovault.local',
    district: 'Pollachi',
    locality: 'Mahalingapuram',
    profileImage: DEMO_IMAGES.esports,
    bannerImage: DEMO_IMAGES.gamingSetup,
    skills: ['IGL Shotcalling', 'Close-Range M4/UMP', 'Zone Rotation'],
    experience: '3 Years',
    subProfileType: 'esports_player',
    socialLinks: {
      youtube: 'https://www.youtube.com/@rexbgmiesportsdemo',
      instagram: 'https://www.instagram.com/rex_bgmi_demo/',
    },
    posts: [
      { id: 'demo-post-es-1', imageUrl: DEMO_IMAGES.esports, caption: 'Coimbatore LAN Tournament MVP — 19 Finishes', createdAt: '2026-12-16T10:00:00Z' },
    ],
    extraDetails: {
      gameId: '5148293041',
      uid: '5148293041',
      gameName: 'BGMI',
      playerRole: 'IGL / Assaulter',
      subProfileType: 'esports_player',
    },
    achievements: [
      { title: 'Tamil Nadu Esports Cup Top 4', description: 'Led squad to finals among 128 registered teams.', achievedDate: '2025', imageUrl: DEMO_IMAGES.esports },
    ],
  },
  {
    portfolioType: 'professional',
    fullName: 'Santhosh "BLAZE" Kumar',
    profession: 'Free Fire Rusher & Tournament Player',
    category: 'E-sports Players',
    subCategory: 'Free Fire Player',
    description: 'Aggressive Free Fire rusher & headshot specialist competing in daily Clash Squad & BR cups.',
    contactNumber: '9843010016',
    email: 'demo.blaze.ff@infovault.local',
    district: 'Udumalpet',
    locality: 'Dhali Road',
    profileImage: DEMO_IMAGES.gamingSetup,
    bannerImage: DEMO_IMAGES.esports,
    skills: ['Primary Rusher', 'One-Tap Shotguns', 'Clash Squad'],
    experience: '2 Years',
    subProfileType: 'esports_player',
    socialLinks: {
      instagram: 'https://www.instagram.com/blaze_ff_demo/',
    },
    posts: [
      { id: 'demo-post-ff-1', imageUrl: DEMO_IMAGES.gamingSetup, caption: 'Grandmaster Rank Push & Custom Room Highlights', createdAt: '2026-12-17T10:00:00Z' },
    ],
    extraDetails: {
      gameId: '2849103756',
      uid: '2849103756',
      gameName: 'Free Fire MAX',
      playerRole: 'Rusher',
      subProfileType: 'esports_player',
    },
    achievements: [
      { title: '5x Grandmaster Seasonal Badge', description: 'Top 0.5% Clash Squad ranked leaderboard.', achievedDate: '2025', imageUrl: DEMO_IMAGES.gamingSetup },
    ],
  },
  {
    portfolioType: 'student',
    fullName: 'Arjun Kumar S',
    profession: 'B.E. Computer Science Student (Final Year)',
    category: 'Students & College',
    subCategory: 'Engineering & IT (B.E / B.Tech)',
    description: 'Final-year CSE student building React Native apps, Python ML mini-projects, and Figma UI systems.',
    contactNumber: '9843010017',
    email: 'demo.arjun.student@infovault.local',
    district: 'Udumalpet',
    locality: 'College Road',
    profileImage: DEMO_IMAGES.student,
    bannerImage: DEMO_IMAGES.college,
    skills: ['Python', 'React Native', 'Figma', 'SQL'],
    experience: 'Fresher (2 Internships)',
    socialLinks: {
      linkedin: 'https://www.linkedin.com/in/arjun-student-demo/',
      github: 'https://github.com/arjun-student-demo',
    },
    posts: [
      { id: 'demo-post-stu-1', imageUrl: DEMO_IMAGES.student, caption: 'Smart Campus Attendance App — Final Year Project', createdAt: '2026-12-18T10:00:00Z' },
    ],
    extraDetails: {
      collegeName: 'Government College of Engineering',
      course: 'B.E. Computer Science',
      educationYear: '2027',
    },
    achievements: [
      { title: 'Smart India Hackathon Finalist', description: 'Built civic issue reporting prototype in 36 hours.', achievedDate: '2025', imageUrl: DEMO_IMAGES.college },
    ],
  },
  {
    portfolioType: 'professional',
    fullName: 'Manoj Prabhakar',
    profession: 'MSME & Small Business Growth Advisor',
    category: 'Other Business Profiles',
    subCategory: 'Business Consultant',
    description: 'Helping retail shops and startups with GST compliance, inventory digitization, and Udyam loans.',
    contactNumber: '9843010018',
    email: 'demo.manoj.biz@infovault.local',
    district: 'Palani',
    locality: 'Subramaniapuram',
    profileImage: DEMO_IMAGES.consulting,
    bannerImage: DEMO_IMAGES.accounting,
    skills: ['MSME Advisory', 'GST Setup', 'Financial Planning'],
    experience: '7 Years',
    socialLinks: {
      linkedin: 'https://www.linkedin.com/in/manoj-advisory-demo/',
    },
    posts: [
      { id: 'demo-post-ob-1', imageUrl: DEMO_IMAGES.consulting, caption: '100+ Small Businesses Digitized in 2025', createdAt: '2026-12-19T10:00:00Z' },
    ],
    achievements: [
      { title: '100+ MSME Loan Approvals Assisted', description: 'Prepared bankable project reports for local entrepreneurs.', achievedDate: '2025', imageUrl: DEMO_IMAGES.consulting },
    ],
  },
];

// ===================== E-SPORTS TEAMS (5 PLAYERS PER TEAM) =====================
export const DEMO_ESPORTS_TEAMS: DemoEsportsTeamSpec[] = [
  {
    teamName: 'Kongu Falcons BGMI',
    teamLogo: DEMO_IMAGES.esports,
    gameName: 'BGMI',
    description: 'Premier Tiruppur-Pollachi competitive BGMI roster competing in regional LANs and national qualifiers.',
    teamLeader: 'Vikram "REX" Anand',
    district: 'Pollachi',
    location: 'Mahalingapuram, Pollachi',
    contactNumber: '9843020001',
    email: 'demo.falcons@infovault.local',
    socialLinks: {
      instagram: 'https://www.instagram.com/kongufalcons_demo/',
      youtube: 'https://www.youtube.com/@kongufalconsdemo',
    },
    members: [
      { slotIndex: 1, playerName: 'Vikram Anand', playerImage: DEMO_IMAGES.esports, gamingUsername: 'KF_REX', gameName: 'BGMI', playerRole: 'IGL', experience: '3 Years', achievements: 'TN Cup Top 4', description: 'Zone caller and mid-range M416 anchor.' },
      { slotIndex: 2, playerName: 'Arun Prakash', playerImage: DEMO_IMAGES.gamingSetup, gamingUsername: 'KF_VENOM', gameName: 'BGMI', playerRole: 'Entry Fragger', experience: '3 Years', achievements: '140+ Scrim Wins', description: 'Aggressive CQC entry specialist.' },
      { slotIndex: 3, playerName: 'Dinesh Raj', playerImage: DEMO_IMAGES.itPortrait, gamingUsername: 'KF_SNIPER', gameName: 'BGMI', playerRole: 'DMR / Sniper', experience: '2.5 Years', achievements: 'Best Sniper Award', description: 'Long-range AWM & Mini14 cover.' },
      { slotIndex: 4, playerName: 'Karthik V', playerImage: DEMO_IMAGES.student, gamingUsername: 'KF_CLUTCH', gameName: 'BGMI', playerRole: 'Support / Assaulter', experience: '2 Years', achievements: 'Coimbatore LAN Winner', description: 'Utility & 1v3 clutch specialist.' },
      { slotIndex: 5, playerName: 'Naveen S', playerImage: DEMO_IMAGES.friends, gamingUsername: 'KF_NOVA', gameName: 'BGMI', playerRole: 'Flex / Substitute', experience: '2 Years', achievements: 'Conqueror S18-22', description: 'Flexible scout and flanker.' },
    ],
  },
  {
    teamName: 'Palani Phoenix Valorant',
    teamLogo: DEMO_IMAGES.gamingSetup,
    gameName: 'Valorant',
    description: 'PC tactical shooter squad competing in South India collegiate & open Valorant tournaments.',
    teamLeader: 'Rohith "PHX" M',
    district: 'Palani',
    location: 'Subramaniapuram, Palani',
    contactNumber: '9843020002',
    email: 'demo.phoenix@infovault.local',
    socialLinks: {
      instagram: 'https://www.instagram.com/palaniphoenix_demo/',
    },
    members: [
      { slotIndex: 1, playerName: 'Rohith M', playerImage: DEMO_IMAGES.gamingSetup, gamingUsername: 'PHX_Viper', gameName: 'Valorant', playerRole: 'IGL / Controller', experience: '3 Years', achievements: 'Immortal 2 Peak', description: 'Omen & Viper map control.' },
      { slotIndex: 2, playerName: 'Ajay K', playerImage: DEMO_IMAGES.esports, gamingUsername: 'PHX_Jett', gameName: 'Valorant', playerRole: 'Duelist', experience: '2.5 Years', achievements: 'Ascendant 3', description: 'Jett / Raze entry fragger.' },
      { slotIndex: 3, playerName: 'Harish P', playerImage: DEMO_IMAGES.itPortrait, gamingUsername: 'PHX_Sova', gameName: 'Valorant', playerRole: 'Initiator', experience: '2 Years', achievements: 'College Cup MVP', description: 'Lineup & info initiator.' },
      { slotIndex: 4, playerName: 'Surya T', playerImage: DEMO_IMAGES.student, gamingUsername: 'PHX_KJ', gameName: 'Valorant', playerRole: 'Sentinel', experience: '2 Years', achievements: 'Diamond 3', description: 'Site anchor & post-plant setups.' },
      { slotIndex: 5, playerName: 'Manoj R', playerImage: DEMO_IMAGES.friends, gamingUsername: 'PHX_Flex', gameName: 'Valorant', playerRole: 'Flex', experience: '1.5 Years', achievements: 'Regional Semi-Finalist', description: 'Skye / Kayo flex player.' },
    ],
  },
];

// ===================== CLUBS (ALL CATEGORIES) =====================
export const DEMO_CLUB_SPECS: DemoClubSpec[] = [
  {
    clubName: 'HeartStrings Couples & Love Circle',
    clubTypeName: 'Love',
    logo: DEMO_IMAGES.couple,
    coverImage: DEMO_IMAGES.couple,
    description: 'Community for married & engaged couples hosting anniversary dinners, family picnics, and relationship workshops.',
    district: 'Pollachi',
    locality: 'New Scheme Road',
    address: 'New Scheme Road, Pollachi',
    contactPerson: 'Vishnu & Keerthi',
    phone: '9843030001',
    email: 'demo.loveclub@infovault.local',
    activities: 'Monthly sunset picnics, couple games, charity family drives',
    membershipInfo: '120+ Active Members',
    establishedYear: '2024',
    socialLinks: { instagram: 'https://www.instagram.com/heartstrings_demo/' },
  },
  {
    clubName: 'Udumalpet Weekend Friends Collective',
    clubTypeName: 'Friends',
    logo: DEMO_IMAGES.friends,
    coverImage: DEMO_IMAGES.friends,
    description: 'Open friendship & social hangout club organizing Sunday treks, board game nights, and tea meetups.',
    district: 'Udumalpet',
    locality: 'Gandhi Nagar',
    address: 'Gandhi Nagar, Udumalpet',
    contactPerson: 'Akash V',
    phone: '9843030002',
    email: 'demo.friendsclub@infovault.local',
    activities: 'Sunday treks, turf cricket, cafe meetups, blood donation camps',
    membershipInfo: '240+ Active Members',
    establishedYear: '2023',
    socialLinks: { instagram: 'https://www.instagram.com/udumalpet_friends_demo/' },
  },
  {
    clubName: 'Kongu Creators & Tech Teams Guild',
    clubTypeName: 'Teams',
    logo: DEMO_IMAGES.teamWork,
    coverImage: DEMO_IMAGES.teamWork,
    description: 'Collaborative guild bringing local dev, design, and video teams together for hackathons and client projects.',
    district: 'Pollachi',
    locality: 'Kovai Road',
    address: 'Kovai Main Road, Pollachi',
    contactPerson: 'Surya M',
    phone: '9843030003',
    email: 'demo.teamsclub@infovault.local',
    activities: 'Monthly hackathons, portfolio reviews, team networking',
    membershipInfo: '85+ Active Members',
    establishedYear: '2024',
    socialLinks: { linkedin: 'https://www.linkedin.com/company/konguteams-demo/' },
  },
  {
    clubName: 'Palani Console & PC Gaming Hub',
    clubTypeName: 'Gaming',
    logo: DEMO_IMAGES.gamingSetup,
    coverImage: DEMO_IMAGES.gamingSetup,
    description: 'Local gaming community for FIFA, Tekken, GTA, and weekend LAN gaming nights.',
    district: 'Palani',
    locality: 'Subramaniapuram',
    address: 'Subramaniapuram, Palani',
    contactPerson: 'Rohith M',
    phone: '9843030004',
    email: 'demo.gamingclub@infovault.local',
    activities: 'Friday FIFA nights, Tekken knockouts, gaming hardware swaps',
    membershipInfo: '190+ Active Members',
    establishedYear: '2024',
    socialLinks: { instagram: 'https://www.instagram.com/palanigaming_demo/' },
  },
  {
    clubName: 'Tiruppur District Athletics & Sports Club',
    clubTypeName: 'Sports',
    logo: DEMO_IMAGES.cricket,
    coverImage: DEMO_IMAGES.football,
    description: 'Multi-sport community promoting morning running, cricket nets, football, and badminton.',
    district: 'Udumalpet',
    locality: 'Stadium Road',
    address: 'Municipal Stadium Road, Udumalpet',
    contactPerson: 'Praveen Kumar',
    phone: '9843030005',
    email: 'demo.sportsclub@infovault.local',
    activities: '5K Sunday runs, district cricket trials, badminton leagues',
    membershipInfo: '320+ Active Members',
    establishedYear: '2021',
    socialLinks: { instagram: 'https://www.instagram.com/udumalpetaffiliates_demo/' },
  },
  {
    clubName: 'Anamalai Esports Arena & Scrims',
    clubTypeName: 'Esports',
    logo: DEMO_IMAGES.esports,
    coverImage: DEMO_IMAGES.esports,
    description: 'Organized BGMI, Free Fire, and Valorant custom scrims with weekly prize-pool tournaments.',
    district: 'Pollachi',
    locality: 'Mahalingapuram',
    address: 'Mahalingapuram, Pollachi',
    contactPerson: 'Vikram REX',
    phone: '9843030006',
    email: 'demo.esportsclub@infovault.local',
    activities: 'Daily 8 PM BGMI T2 scrims, weekend Valorant cups',
    membershipInfo: '410+ Active Members',
    establishedYear: '2023',
    socialLinks: { youtube: 'https://www.youtube.com/@anamaiaiesportsdemo' },
  },
  {
    clubName: 'Udumalpet Lions Youth Sports Club',
    clubTypeName: 'Sports Club',
    logo: DEMO_IMAGES.badminton,
    coverImage: DEMO_IMAGES.cricket,
    description: 'Registered sports club hosting annual floodlight volleyball, kabaddi, and badminton championships.',
    district: 'Udumalpet',
    locality: 'Dhali Road',
    address: 'Dhali Road, Udumalpet',
    contactPerson: 'Senthil Raja',
    phone: '9843030007',
    email: 'demo.lionssports@infovault.local',
    activities: 'Annual floodlight tournaments, youth fitness camps',
    membershipInfo: '175+ Active Members',
    establishedYear: '2019',
    socialLinks: { facebook: 'https://www.facebook.com/udumalpetlionsdemo/' },
  },
  {
    clubName: 'Palani Young Achievers Youth Club',
    clubTypeName: 'Youth Club',
    logo: DEMO_IMAGES.student,
    coverImage: DEMO_IMAGES.friends,
    description: 'Empowering college youth through leadership talks, tree plantation, and career guidance.',
    district: 'Palani',
    locality: 'Adivaram',
    address: 'Adivaram Main Road, Palani',
    contactPerson: 'Arjun S',
    phone: '9843030008',
    email: 'demo.youthclub@infovault.local',
    activities: 'Tree plantation, career seminars, marathon volunteering',
    membershipInfo: '210+ Active Members',
    establishedYear: '2022',
    socialLinks: { instagram: 'https://www.instagram.com/palaniyouth_demo/' },
  },
  {
    clubName: 'Kongu Folk & Cultural Heritage Club',
    clubTypeName: 'Cultural Club',
    logo: DEMO_IMAGES.cultural,
    coverImage: DEMO_IMAGES.cultural,
    description: 'Preserving Oyilattam, Silambam, classical dance, and Pongal cultural festivals.',
    district: 'Pollachi',
    locality: 'Bharathi Nagar',
    address: 'Bharathi Nagar, Pollachi',
    contactPerson: 'Kalaiselvi M',
    phone: '9843030009',
    email: 'demo.culturalclub@infovault.local',
    activities: 'Weekend Silambam, folk dance workshops, annual Pongal fest',
    membershipInfo: '140+ Active Members',
    establishedYear: '2020',
    socialLinks: { instagram: 'https://www.instagram.com/konguculture_demo/' },
  },
  {
    clubName: 'Helping Hands Social Service Club',
    clubTypeName: 'Social Service Club',
    logo: DEMO_IMAGES.socialService,
    coverImage: DEMO_IMAGES.socialService,
    description: 'Volunteer network running weekly food distribution, emergency blood donor drives, and lake cleanups.',
    district: 'Udumalpet',
    locality: 'Bus Stand Road',
    address: 'Bus Stand Road, Udumalpet',
    contactPerson: 'Balamurugan R',
    phone: '9843030010',
    email: 'demo.socialclub@infovault.local',
    activities: 'Blood donor helpline, lake cleanups, school notebook drives',
    membershipInfo: '290+ Active Members',
    establishedYear: '2018',
    socialLinks: { instagram: 'https://www.instagram.com/helpinghands_demo/' },
  },
  {
    clubName: 'Rhythm & Strings Music Club',
    clubTypeName: 'Music Club',
    logo: DEMO_IMAGES.music,
    coverImage: DEMO_IMAGES.music,
    description: 'Acoustic jam sessions, Carnatic & indie vocalists, guitarists, and weekend open-mic nights.',
    district: 'Pollachi',
    locality: 'Kovai Road',
    address: 'Kovai Road, Pollachi',
    contactPerson: 'Pranav K',
    phone: '9843030011',
    email: 'demo.musicclub@infovault.local',
    activities: 'Saturday acoustic jam, open-mic evenings, songwriting',
    membershipInfo: '95+ Active Members',
    establishedYear: '2023',
    socialLinks: { youtube: 'https://www.youtube.com/@rhythmmusicdemo' },
  },
  {
    clubName: 'Rotaract Club of Udumalpet Rising',
    clubTypeName: 'Rotaract Club',
    logo: DEMO_IMAGES.socialService,
    coverImage: DEMO_IMAGES.teamWork,
    description: 'Young professionals and students driving literacy, health camps, and entrepreneurship projects.',
    district: 'Udumalpet',
    locality: 'Srinivasa Nagar',
    address: 'Srinivasa Nagar, Udumalpet',
    contactPerson: 'Rtr. Divya K',
    phone: '9843030012',
    email: 'demo.rotaract@infovault.local',
    activities: 'Free eye camps, rural school libraries, leadership summits',
    membershipInfo: '110+ Active Members',
    establishedYear: '2020',
    socialLinks: { instagram: 'https://www.instagram.com/rotaract_udt_demo/' },
  },
  {
    clubName: 'Readers & Civil Services Study Club',
    clubTypeName: 'Educational Club',
    logo: DEMO_IMAGES.academics,
    coverImage: DEMO_IMAGES.competitive,
    description: 'Peer study circle for UPSC, TNPSC, and book lovers hosting weekly current-affairs discussions.',
    district: 'Palani',
    locality: 'RF Road',
    address: 'RF Road, Palani',
    contactPerson: 'Ilangovan M',
    phone: '9843030013',
    email: 'demo.study@infovault.local',
    activities: 'Sunday newspaper review, mock interviews, book exchange',
    membershipInfo: '160+ Active Members',
    establishedYear: '2022',
    socialLinks: { instagram: 'https://www.instagram.com/palanireaders_demo/' },
  },
  {
    clubName: 'Pollachi Entrepreneurs & MSME Forum',
    clubTypeName: 'Professional Association',
    logo: DEMO_IMAGES.consulting,
    coverImage: DEMO_IMAGES.companyOffice,
    description: 'Local business owners, founders, and Chartered Accountants sharing B2B referrals and growth insights.',
    district: 'Pollachi',
    locality: 'New Scheme Road',
    address: 'New Scheme Road, Pollachi',
    contactPerson: 'CA Sundaram',
    phone: '9843030014',
    email: 'demo.msme@infovault.local',
    activities: 'Bi-weekly B2B breakfast meets, GST & export workshops',
    membershipInfo: '135+ Active Members',
    establishedYear: '2021',
    socialLinks: { linkedin: 'https://www.linkedin.com/company/pollachimsme-demo/' },
  },
];

// ===================== EMERGENCY SERVICES (ALL 12 CATEGORIES) =====================
export const DEMO_EMERGENCY_SPECS = [
  { categoryName: 'Ambulance Services', name: '24x7 LifeLine ICU Ambulance', description: 'Ventilator & oxygen-equipped emergency ambulance service across Udumalpet & Pollachi.', phone: '108', address: 'Near Government Hospital Road, Udumalpet', districtName: 'Tiruppur', townName: 'Udumalpet', operatingHours: '24 Hours' },
  { categoryName: 'Hospitals', name: 'Sri Murugan Emergency Hospital', description: '24-hour emergency trauma care, casualty ward, and inpatient facilities.', phone: '9844010002', address: 'Palani Main Road, Palani', districtName: 'Dindigul', townName: 'Palani', operatingHours: '24 Hours' },
  { categoryName: 'Eye Hospitals', name: 'Lotus Vision Eye Care Hospital', description: 'Emergency eye injury care, cataract surgery, and optical diagnostics.', phone: '9844010003', address: 'New Scheme Road, Pollachi', districtName: 'Coimbatore', townName: 'Pollachi', operatingHours: '8:30 AM - 8:30 PM' },
  { categoryName: 'Dental Hospitals & Clinics', name: 'PearlSmile Dental & Trauma Clinic', description: 'Emergency toothache relief, root canal, and maxillofacial dental care.', phone: '9844010004', address: 'Gandhi Nagar, Udumalpet', districtName: 'Tiruppur', townName: 'Udumalpet', operatingHours: '9:00 AM - 9:00 PM' },
  { categoryName: 'General Clinics', name: 'Arogya Family & Fever Clinic', description: 'General physician consultation, ECG, nebulizer, and urgent primary care.', phone: '9844010005', address: 'Adivaram Road, Palani', districtName: 'Dindigul', townName: 'Palani', operatingHours: '7:30 AM - 10:00 PM' },
  { categoryName: 'Multi-Speciality Hospitals', name: 'Kongu Multi-Speciality & Trauma Centre', description: 'Cardiology, orthopaedics, ICU, and 24/7 emergency surgical team.', phone: '9844010006', address: 'Kovai Main Road, Pollachi', districtName: 'Coimbatore', townName: 'Pollachi', operatingHours: '24 Hours' },
  { categoryName: 'Blood Banks', name: 'RedCross Voluntary Blood Bank', description: '24/7 blood component availability (A+, B+, O+, AB+, negative groups).', phone: '9844010007', address: 'Hospital Campus, Udumalpet', districtName: 'Tiruppur', townName: 'Udumalpet', operatingHours: '24 Hours' },
  { categoryName: 'Medical Services', name: 'MedCare Home Nursing & Oxygen Support', description: 'Oxygen cylinder delivery, home ICU nursing, and patient transport.', phone: '9844010008', address: 'Subramaniapuram, Palani', districtName: 'Dindigul', townName: 'Palani', operatingHours: '24 Hours' },
  { categoryName: 'Pharmacy / Medical Shops', name: 'Apollo 24x7 Emergency Pharmacy', description: 'Round-the-clock prescription medicines, insulin, and first-aid supplies.', phone: '9844010009', address: 'Bus Stand Road, Pollachi', districtName: 'Coimbatore', townName: 'Pollachi', operatingHours: '24 Hours' },
  { categoryName: 'Police Stations', name: 'Udumalpet Town Police Station', description: '24/7 police emergency response, patrol, and citizen helpline.', phone: '100', address: 'Police Station Road, Udumalpet', districtName: 'Tiruppur', townName: 'Udumalpet', operatingHours: '24 Hours' },
  { categoryName: 'Fire Stations', name: 'Palani Fire & Rescue Station', description: 'Firefighting, road accident rescue, and flood emergency response.', phone: '101', address: 'Bypass Road, Palani', districtName: 'Dindigul', townName: 'Palani', operatingHours: '24 Hours' },
  { categoryName: 'Other Emergency Services', name: 'Highway Breakdown & Towing Rescue', description: '24/7 vehicle towing, tyre rescue, and highway breakdown assistance.', phone: '9844010012', address: 'Pollachi-Coimbatore Highway, Pollachi', districtName: 'Coimbatore', townName: 'Pollachi', operatingHours: '24 Hours' },
];
