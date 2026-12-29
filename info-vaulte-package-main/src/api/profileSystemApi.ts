export type ProfileSystemType = 'business' | 'portfolio';

export interface SubmittedProfileDTO {
  id: string;
  ownerUserId: string;
  profileType: ProfileSystemType;
  category: string;
  portfolioCategory?: string;
  title: string;
  coverImage: string | null;
  logoImage: string | null;
  district: string;
  locality: string;
  phone: string;
  email: string;
  planName: string;
  amountInr: number;
  paymentStatus: 'Free';
  approvalStatus: 'Approved';
  validityDays: number;
  expiresAt: string | null;
  details: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface DynamicSubcategoryDTO {
  id: string;
  categoryId: string;
  name: string;
  icon?: string;
  approvalStatus?: string;
}

export interface DynamicCategoryDTO {
  id: string;
  name: string;
  nameTamil?: string;
  description?: string;
  profileType: string;
  iconKey: string;
  icon?: string;
  approvalStatus?: string;
  subcategories: DynamicSubcategoryDTO[];
}

export async function fetchDynamicCategories(
  _params?: string | { profileType?: string; includePending?: boolean },
  _token?: string | null
): Promise<{
  categories: DynamicCategoryDTO[];
}> {
  return { categories: [] };
}

export async function createDynamicCategory(
  payload: {
    name: string;
    nameTamil?: string;
    description?: string;
    profileType?: string;
    iconKey?: string;
    icon?: string;
  },
  _token?: string | null
): Promise<{ category: DynamicCategoryDTO }> {
  return {
    category: {
      id: `cat_${Date.now()}`,
      name: payload.name,
      nameTamil: payload.nameTamil,
      description: payload.description,
      profileType: payload.profileType || 'services',
      iconKey: payload.iconKey || 'store',
      icon: payload.icon || payload.iconKey || 'store',
      approvalStatus: 'APPROVED',
      subcategories: [],
    },
  };
}

export async function createDynamicSubcategory(
  categoryId: string,
  name: string,
  _token?: string | null
): Promise<{ subcategory: DynamicSubcategoryDTO }> {
  return {
    subcategory: {
      id: `sub_${Date.now()}`,
      categoryId,
      name,
      approvalStatus: 'APPROVED',
    },
  };
}

export async function fetchPublicListings(_params?: {
  category?: string;
  subcategory?: string;
  district?: string;
  search?: string;
  eliteOnly?: boolean;
}): Promise<{
  listings: SubmittedProfileDTO[];
  profiles: SubmittedProfileDTO[];
}> {
  return { listings: [], profiles: [] };
}
