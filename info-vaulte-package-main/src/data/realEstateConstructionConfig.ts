export type RealEstateMainSection = 'real_estate' | 'construction';

export type ConstructionGroupKey =
  | 'construction'
  | 'architecture_design'
  | 'building_materials';

export type RealEstateSubGroupKey = 'real_estate' | ConstructionGroupKey;

export interface REFieldDef {
  key: string;
  label: string;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'numeric';
}

export interface PropertyListingItem {
  id: string;
  propertyTitle: string;
  propertyType: string;
  listingCategory: 'Sale' | 'Rent' | 'Lease';
  description: string;
  priceInr: number;
  priceNegotiable: boolean;
  landArea: string;
  builtUpArea: string;
  measurementUnit: string;
  bedrooms: string;
  bathrooms: string;
  floors: string;
  facingDirection: string;
  roadWidth: string;
  waterFacility: string;
  electricityFacility: string;
  parkingFacility: string;
  approvalDetails: string;
  dtcpInfo: string;
  reraInfo: string;
  pattaInfo: string;
  documentInfo: string;
  images: string[];
  videoUrl: string;
  googleMapsLocation: string;
  address: string;
  town: string;
  district: string;
}

export const REAL_ESTATE_SUPPORTED_LOCATIONS = [
  'Udumalpet',
  'Palani',
  'Pollachi',
  'Madathukulam',
] as const;

// A. REAL ESTATE – 25 CATEGORIES
export const REAL_ESTATE_CATEGORIES_25: string[] = [
  'Real Estate Agencies',
  'Property Dealers',
  'Land Brokers',
  'Plot Sales Agencies',
  'Residential Property Agencies',
  'Commercial Property Agencies',
  'Agricultural Land Agencies',
  'Farm Land Agencies',
  'Rental Property Agencies',
  'House Rental Agencies',
  'Apartment Rental Agencies',
  'Commercial Rental Agencies',
  'Industrial Property Agencies',
  'Property Consultants',
  'Property Investment Consultants',
  'Property Management Agencies',
  'Property Valuation Services',
  'Real Estate Developers',
  'Land Promoters',
  'Layout Developers',
  'DTCP Approved Plot Agencies',
  'RERA Registered Real Estate Agencies',
  'Property Documentation Centres',
  'Property Legal Consultancy',
  'Housing Project Promoters',
];

// 18 Property Listing Types
export const PROPERTY_LISTING_TYPES_18: string[] = [
  'Residential Land',
  'Residential Plots',
  'Agricultural Land',
  'Farm Land',
  'Individual Houses',
  'Villas',
  'Apartments',
  'Flats',
  'Commercial Buildings',
  'Commercial Plots',
  'Shops',
  'Office Spaces',
  'Industrial Land',
  'Warehouses',
  'Rental Houses',
  'Rental Apartments',
  'Rental Shops',
  'Rental Office Spaces',
];

// B. CONSTRUCTION – 25 CATEGORIES
export const CONSTRUCTION_CATEGORIES_25: string[] = [
  'Construction Companies',
  'Building Contractors',
  'Residential Building Contractors',
  'Commercial Building Contractors',
  'Industrial Construction Companies',
  'Civil Contractors',
  'Government Construction Contractors',
  'Road Construction Contractors',
  'Bridge Construction Contractors',
  'Apartment Builders',
  'Villa Builders',
  'Individual House Builders',
  'Turnkey Construction Companies',
  'Renovation Contractors',
  'Demolition Contractors',
  'Roofing Contractors',
  'Compound Wall Contractors',
  'Swimming Pool Construction',
  'Farmhouse Construction',
  'Warehouse Construction',
  'Structural Construction Companies',
  'Foundation Contractors',
  'Interior Construction Companies',
  'Exterior Design & Construction',
  'Waterproofing Contractors',
];

// C. ARCHITECTURE & DESIGN – 18 CATEGORIES
export const ARCHITECTURE_CATEGORIES_18: string[] = [
  'Architecture Firms',
  'Building Architects',
  'Civil Engineering Consultants',
  'Structural Engineering Consultants',
  'House Plan Designers',
  '2D / 3D Building Designers',
  'Elevation Designers',
  'Interior Design Agencies',
  'Exterior Design Agencies',
  'Landscape Design Agencies',
  'Vastu Consultants',
  'Building Approval Consultants',
  'Surveying Agencies',
  'Land Surveyors',
  'Quantity Surveyors',
  'Construction Project Management',
  'Building Estimation Consultants',
  'Structural Audit Services',
];

// D. BUILDING MATERIALS & EQUIPMENT – 22 CATEGORIES
export const MATERIALS_CATEGORIES_22: string[] = [
  'Cement Distributors',
  'Steel Dealers',
  'Sand Suppliers',
  'Blue Metal Suppliers',
  'M-Sand Suppliers',
  'Bricks Suppliers',
  'Hollow Block Suppliers',
  'Paver Block Manufacturers',
  'Tiles & Granite Dealers',
  'Marble Dealers',
  'Roofing Sheet Suppliers',
  'Roofing Contractors',
  'Aluminium Fabrication Agencies',
  'UPVC Window Dealers',
  'Doors & Windows Manufacturers',
  'Plumbing Material Suppliers',
  'Electrical Material Suppliers',
  'Construction Equipment Rentals',
  'JCB Rental Services',
  'Earthmover Rental Services',
  'Concrete Mixer Rentals',
  'Ready Mix Concrete Suppliers',
];

export const ALL_CONSTRUCTION_SUBCATEGORIES: string[] = Array.from(
  new Set([
    ...CONSTRUCTION_CATEGORIES_25,
    ...ARCHITECTURE_CATEGORIES_18,
    ...MATERIALS_CATEGORIES_22,
  ])
);

export const CONSTRUCTION_FIELD_SCHEMAS: Record<
  ConstructionGroupKey,
  REFieldDef[]
> = {
  construction: [
    { key: 'constructionServices', label: 'Construction Services', placeholder: 'Turnkey, labour contract, renovation, structural work', multiline: true },
    { key: 'projectFocus', label: 'Residential / Commercial / Industrial', placeholder: 'Residential, Commercial, Industrial' },
    { key: 'yearsOfExperience', label: 'Years of Experience', placeholder: 'e.g., 12 years' },
    { key: 'completedProjects', label: 'Completed Projects', placeholder: 'Key completed projects & sq.ft delivered', multiline: true },
    { key: 'ongoingProjects', label: 'Ongoing Projects', placeholder: 'Current active project sites', multiline: true },
    { key: 'projectLocations', label: 'Project Locations', placeholder: 'Udumalpet, Palani, Pollachi, Madathukulam' },
    { key: 'teamInformation', label: 'Team & Engineer Information', placeholder: 'Civil engineers, site supervisors, skilled masons', multiline: true },
    { key: 'specialization', label: 'Specialization', placeholder: 'Villas, apartments, industrial sheds, waterproofing' },
    { key: 'quotationAvailability', label: 'Quotation Availability', placeholder: 'Free site visit & BOQ quotation available' },
  ],
  architecture_design: [
    { key: 'architectureServices', label: 'Architecture & Design Services', placeholder: 'Complete architectural planning & consultancy', multiline: true },
    { key: 'housePlanDesign', label: 'House Plan & 2D / 3D Design', placeholder: 'Vastu floor plans, 3D elevation, walkthroughs' },
    { key: 'interiorExteriorDesign', label: 'Interior & Exterior Design', placeholder: 'Modular interiors, landscape & facade design' },
    { key: 'structuralEstimation', label: 'Structural Design & Estimation', placeholder: 'Structural drawings, BOQ & approval drawings' },
    { key: 'designSoftware', label: 'Design Software / Capabilities', placeholder: 'AutoCAD, Revit, SketchUp, Lumion, 3ds Max' },
    { key: 'projectPortfolio', label: 'Project Portfolio Summary', placeholder: 'Notable residential & commercial designs', multiline: true },
    { key: 'consultationAvailability', label: 'Consultation Availability', placeholder: 'In-office & site consultation available' },
  ],
  building_materials: [
    { key: 'materialOrEquipmentName', label: 'Material / Equipment Name', placeholder: 'Cement, TMT Steel, M-Sand, JCB, RMC, Tiles...', multiline: true },
    { key: 'productDescription', label: 'Product / Equipment Description', placeholder: 'Grades, sizes, machine specs', multiline: true },
    { key: 'brandInformation', label: 'Brand Information', placeholder: 'Authorized dealer brands' },
    { key: 'availableQuantity', label: 'Available Quantity (optional)', placeholder: 'Bulk & retail stock available' },
    { key: 'priceOrRentalRate', label: 'Price / Rental Price (optional)', placeholder: 'Rate per unit / hour / load' },
    { key: 'deliveryAvailability', label: 'Delivery Availability', placeholder: 'Same-day tipper / lorry delivery' },
    { key: 'serviceCoverage', label: 'Service Coverage', placeholder: 'Udumalpet, Palani, Pollachi, Madathukulam' },
  ],
};

export function resolveConstructionGroupKey(
  subcat?: string | null
): ConstructionGroupKey {
  const s = String(subcat || '').trim().toLowerCase();
  if (ARCHITECTURE_CATEGORIES_18.some((x) => x.toLowerCase() === s)) {
    return 'architecture_design';
  }
  if (MATERIALS_CATEGORIES_22.some((x) => x.toLowerCase() === s)) {
    return 'building_materials';
  }
  return 'construction';
}
