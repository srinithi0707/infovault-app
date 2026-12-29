import React from 'react';
import {
  Briefcase,
  Calendar,
  Car,
  FileText,
  GraduationCap,
  Home,
  Hospital,
  Landmark,
  Palmtree,
  ShoppingBag,
  Siren,
  TrainFront,
  Users,
  Wrench,
} from 'lucide-react-native';
import { CategoryIconName } from '../types';

interface CategoryIconProps {
  name: CategoryIconName;
  size?: number;
  color?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  name,
  size = 20,
  color = '#FFFFFF',
}) => {
  switch (name) {
    case 'shopping-bag':
      return <ShoppingBag size={size} color={color} strokeWidth={2.1} />;
    case 'wrench':
      return <Wrench size={size} color={color} strokeWidth={2.1} />;
    case 'car':
      return <Car size={size} color={color} strokeWidth={2.1} />;
    case 'train-front':
      return <TrainFront size={size} color={color} strokeWidth={2.1} />;
    case 'palmtree':
      return <Palmtree size={size} color={color} strokeWidth={2.1} />;
    case 'landmark':
      return <Landmark size={size} color={color} strokeWidth={2.1} />;
    case 'siren':
      return <Siren size={size} color={color} strokeWidth={2.1} />;
    case 'hospital':
      return <Hospital size={size} color={color} strokeWidth={2.1} />;
    case 'briefcase':
      return <Briefcase size={size} color={color} strokeWidth={2.1} />;
    case 'home':
      return <Home size={size} color={color} strokeWidth={2.1} />;
    case 'calendar':
      return <Calendar size={size} color={color} strokeWidth={2.1} />;
    case 'graduation-cap':
      return <GraduationCap size={size} color={color} strokeWidth={2.1} />;
    case 'file-text':
      return <FileText size={size} color={color} strokeWidth={2.1} />;
    case 'users':
      return <Users size={size} color={color} strokeWidth={2.1} />;
  }
};
