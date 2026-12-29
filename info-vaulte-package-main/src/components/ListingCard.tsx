import React from 'react';
import { ListingItem } from '../types';
import { PremiumBusinessCard } from './PremiumBusinessCard';

interface ListingCardProps {
  item: ListingItem;
  isNew?: boolean;
  onPressView: (listingId: string) => void;
  onPressShare?: (listingId: string) => void;
}

export const ListingCard: React.FC<ListingCardProps> = React.memo(function ListingCard({
  item,
  isNew = false,
  onPressView,
  onPressShare,
}) {
  const locationLabel = item.area || item.district || 'Udumalpet';

  return (
    <PremiumBusinessCard
      id={item.id}
      name={item.name}
      description={item.shortDescription}
      imageUrl={item.imageUrl}
      location={locationLabel}
      mapQuery={`${item.area ? `${item.area}, ` : ''}${item.district}`}
      phone={item.phone}
      averageRating={item.averageRating}
      reviewCount={item.reviewCount}
      isPremium={item.isPremium ?? item.isElite ?? true}
      isNew={isNew}
      youtubeUrl={item.youtube}
      instagramUrl={item.instagram}
      facebookUrl={item.facebook}
      linkedinUrl={item.linkedin}
      xUrl={item.x}
      telegramUrl={item.telegram}
      whatsappUrl={item.whatsapp}
      websiteUrl={item.website}
      onPressView={onPressView}
      onPressShare={onPressShare}
    />
  );
});
