import React from 'react';
import { BusinessProfileDetailView } from '../components/BusinessProfileDetailView';

interface ShopBusinessViewScreenProps {
  shopId: string;
  onBack: () => void;
  onEditShop: (shopId: string) => void;
  onOpenProject: (projectId: string) => void;
  onRequireAuth?: () => void;
}

export const ShopBusinessViewScreen: React.FC<ShopBusinessViewScreenProps> = ({
  shopId,
  onBack,
  onEditShop,
  onOpenProject,
  onRequireAuth,
}) => {
  return (
    <BusinessProfileDetailView
      businessId={shopId}
      onBack={onBack}
      onEditShop={onEditShop}
      onOpenProject={onOpenProject}
      onRequireAuth={onRequireAuth}
    />
  );
};
