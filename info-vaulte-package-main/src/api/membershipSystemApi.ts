export interface EPagePostDTO {
  id: string;
  title: string;
  content: string;
  caption?: string;
  mediaUrl?: string | null;
  imageUrl?: string | null;
  createdAt: string;
}

export interface EPageReviewDTO {
  id: string;
  authorName: string;
  reviewerName?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface BusinessProfileDTO {
  id: string;
  businessName: string;
  businessProfileCode?: string;
  category: string;
  subcategory?: string;
  description?: string;
  productsServices?: string;
  contactPersonName?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  district?: string;
  locality?: string;
  logoImage?: string | null;
  coverImage?: string | null;
  ePageSlug?: string | null;
  isPublished?: boolean;
  socialLinks?: Record<string, string>;
}

export interface EPageDTO {
  slug: string;
  title: string;
  tier?: string;
  category?: string;
  locality?: string;
  district?: string;
  avgRating?: number;
  phone?: string;
  whatsapp?: string;
  email?: string;
  description?: string;
  about?: string;
  entityType?: string;
  items?: {
    id?: string;
    name?: string;
    title?: string;
    price?: string;
    priceText?: string;
    projectLink?: string;
    description?: string;
  }[];
  allowsReviews?: boolean;
  coverImage?: string | null;
  logoImage?: string | null;
  business?: BusinessProfileDTO;
  posts: EPagePostDTO[];
  reviews: EPageReviewDTO[];
}

export async function fetchEPageBySlug(_slug: string): Promise<{
  ePage: EPageDTO | null;
}> {
  return { ePage: null };
}

export async function submitEPageReview(
  _slug: string,
  _payload: { rating: number; comment: string },
  _token?: string | null
): Promise<{ review: EPageReviewDTO }> {
  return {
    review: {
      id: `rev_${Date.now()}`,
      authorName: 'StoreMate User',
      reviewerName: 'StoreMate User',
      rating: _payload.rating,
      comment: _payload.comment,
      createdAt: new Date().toISOString(),
    },
  };
}
