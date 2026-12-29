import React, { useEffect } from 'react';
import {
  BusinessFallbackData,
  BusinessProfileDetailView,
} from '../components/BusinessProfileDetailView';
import { SocialPlatform } from '../components/BrandSocialIcons';
import { LISTINGS } from '../data/listings';
import { REGISTERED_PROVIDERS } from '../data/providers';
import { addHistoryEntry } from '../services/historyStorageService';
import { ListingItem } from '../types';

interface ListingDetailScreenProps {
  listingId: string;
  onBack: () => void;
  onOpenProject: (projectId: string) => void;
  onRequireAuth?: () => void;
}

export const ListingDetailScreen: React.FC<ListingDetailScreenProps> = ({
  listingId,
  onBack,
  onOpenProject,
  onRequireAuth,
}) => {
  const insetsOrUnused =
    LISTINGS.find((l) => l.id === listingId) ??
    REGISTERED_PROVIDERS.find((p) => p.id === listingId) ??
    LISTINGS[0];
  const item = insetsOrUnused;
  const extras = item as Partial<ListingItem>;

  useEffect(() => {
    addHistoryEntry({
      targetId: item.id,
      type: 'listing',
      title: item.name,
      subtitle: `${item.categoryLabel} • ${item.district}`,
      imageRef: item.imageUrl,
    }).catch(() => {});
  }, [item.id, item.name, item.categoryLabel, item.district, item.imageUrl]);

  const socialLinks: { platform: SocialPlatform; url: string }[] = [];
  if (item.instagram) {
    socialLinks.push({
      platform: 'instagram',
      url: item.instagram.startsWith('http')
        ? item.instagram
        : `https://instagram.com/${item.instagram}`,
    });
  }
  if (item.facebook) {
    socialLinks.push({
      platform: 'facebook',
      url: item.facebook.startsWith('http')
        ? item.facebook
        : `https://facebook.com/${item.facebook}`,
    });
  }
  if (extras.youtube) {
    socialLinks.push({ platform: 'youtube', url: extras.youtube });
  }
  if (extras.linkedin) {
    socialLinks.push({ platform: 'linkedin', url: extras.linkedin });
  }
  if (extras.x) {
    socialLinks.push({ platform: 'x', url: extras.x });
  }

  const fallback: BusinessFallbackData = {
    id: item.id,
    name: item.name,
    category: item.categoryLabel,
    description: item.fullDescription || item.shortDescription,
    imageUrl: item.imageUrl,
    location: item.area || item.district,
    address: item.address,
    phone: item.phone,
    whatsapp: item.whatsapp,
    isPremium: extras.isPremium ?? extras.isElite ?? false,
    socialLinks,
  };

  return (
    <BusinessProfileDetailView
      businessId={item.id}
      fallback={fallback}
      onBack={onBack}
      onOpenProject={onOpenProject}
      onRequireAuth={onRequireAuth}
    />
  );
};
