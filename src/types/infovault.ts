export interface WebsiteSettings {
  app_name: string;
  tagline: string;
  app_description: string;
  compatibility_info: string;
  support_email: string;
  support_phone: string;
  app_store_url: string;
  website_url: string;
  social_instagram: string;
  social_youtube: string;
  social_facebook: string;
  social_x: string;
  social_linkedin: string;
  categories_count: string;
  footer_copyright: string;
}

export interface PublishedAppVersion {
  id: number;
  version: string;
  releaseNotes: string;
  compatibility: string;
  originalFilename: string;
  fileSize: number;
  sha256Hash: string;
  publishedAt: string;
  downloadCount: number;
}

export interface PublicStats {
  totalDownloads: number;
  currentVersion: string | null;
  approvedReviewsCount: number;
  averageRating: number | null;
  categoriesCount: number;
}

export interface PublicOverviewResponse {
  latestVersion: PublishedAppVersion | null;
  stats: PublicStats;
  settings: WebsiteSettings;
}

export interface PublicReview {
  id: number;
  userName: string;
  rating: number;
  description: string;
  createdAt: string;
}

export interface PublicReviewsResponse {
  reviews: PublicReview[];
  averageRating: number | null;
  totalReviews: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export interface AdminAuthStatus {
  needsSetup: boolean;
  envManaged: boolean;
  authenticated: boolean;
  username: string | null;
  setupRequiresToken?: boolean;
  setupDisabled?: boolean;
}

export interface AdminDashboardResponse {
  totalDownloads: number;
  downloadsLast30Days: number;
  currentVersion: string | null;
  currentFileSize: number | null;
  currentPublishedAt: string | null;
  totalReviews: number;
  pendingReviews: number;
  approvedReviews: number;
  rejectedReviews: number;
  averageRating: number | null;
  totalMessages: number;
  unreadMessages: number;
  totalVersions: number;
  recentVersions: Array<{
    id: number;
    version: string;
    isPublished: boolean;
    isLatest: boolean;
    downloadCount: number;
    fileSize: number;
    createdAt: string;
  }>;
}

export interface AdminAppVersion {
  id: number;
  version: string;
  releaseNotes: string;
  compatibility: string;
  isPublished: boolean;
  isLatest: boolean;
  apkFileId: number;
  originalFilename: string;
  fileSize: number;
  sha256Hash: string;
  uploadedAt: string;
  uploadedBy: string;
  createdAt: string;
  publishedAt: string | null;
  downloadCount: number;
}

export interface AdminReview {
  id: number;
  userName: string;
  rating: number;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  moderatedAt: string | null;
}

export interface AdminContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
