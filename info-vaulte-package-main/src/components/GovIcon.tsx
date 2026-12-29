import React from 'react';
import {
  Award,
  Baby,
  Briefcase,
  Building2,
  Bus,
  Car,
  Clock,
  CreditCard,
  Droplets,
  Factory,
  FileText,
  Flame,
  GraduationCap,
  Hospital,
  IdCard,
  Landmark,
  Mail,
  MapPin,
  Megaphone,
  Plane,
  Scale,
  School,
  ScrollText,
  Shield,
  ShoppingBasket,
  Sprout,
  Stethoscope,
  Ticket,
  TrainFront,
  Vote,
  Wallet,
  Zap,
} from 'lucide-react-native';
import { GovIconKey } from '../data/governmentData';

interface GovIconProps {
  name: GovIconKey;
  size?: number;
  color?: string;
}

export const GovIcon: React.FC<GovIconProps> = ({
  name,
  size = 20,
  color = '#FFFFFF',
}) => {
  switch (name) {
    case 'landmark':
      return <Landmark size={size} color={color} strokeWidth={2.1} />;
    case 'building-2':
      return <Building2 size={size} color={color} strokeWidth={2.1} />;
    case 'file-text':
      return <FileText size={size} color={color} strokeWidth={2.1} />;
    case 'shield':
      return <Shield size={size} color={color} strokeWidth={2.1} />;
    case 'flame':
      return <Flame size={size} color={color} strokeWidth={2.1} />;
    case 'mail':
      return <Mail size={size} color={color} strokeWidth={2.1} />;
    case 'car':
      return <Car size={size} color={color} strokeWidth={2.1} />;
    case 'zap':
      return <Zap size={size} color={color} strokeWidth={2.1} />;
    case 'droplets':
      return <Droplets size={size} color={color} strokeWidth={2.1} />;
    case 'shopping-basket':
      return <ShoppingBasket size={size} color={color} strokeWidth={2.1} />;
    case 'briefcase':
      return <Briefcase size={size} color={color} strokeWidth={2.1} />;
    case 'sprout':
      return <Sprout size={size} color={color} strokeWidth={2.1} />;
    case 'stethoscope':
      return <Stethoscope size={size} color={color} strokeWidth={2.1} />;
    case 'hospital':
      return <Hospital size={size} color={color} strokeWidth={2.1} />;
    case 'school':
      return <School size={size} color={color} strokeWidth={2.1} />;
    case 'graduation-cap':
      return <GraduationCap size={size} color={color} strokeWidth={2.1} />;
    case 'scale':
      return <Scale size={size} color={color} strokeWidth={2.1} />;
    case 'wallet':
      return <Wallet size={size} color={color} strokeWidth={2.1} />;
    case 'id-card':
      return <IdCard size={size} color={color} strokeWidth={2.1} />;
    case 'credit-card':
      return <CreditCard size={size} color={color} strokeWidth={2.1} />;
    case 'vote':
      return <Vote size={size} color={color} strokeWidth={2.1} />;
    case 'plane':
      return <Plane size={size} color={color} strokeWidth={2.1} />;
    case 'baby':
      return <Baby size={size} color={color} strokeWidth={2.1} />;
    case 'scroll-text':
      return <ScrollText size={size} color={color} strokeWidth={2.1} />;
    case 'map-pin':
      return <MapPin size={size} color={color} strokeWidth={2.1} />;
    case 'bus':
      return <Bus size={size} color={color} strokeWidth={2.1} />;
    case 'train-front':
      return <TrainFront size={size} color={color} strokeWidth={2.1} />;
    case 'ticket':
      return <Ticket size={size} color={color} strokeWidth={2.1} />;
    case 'clock':
      return <Clock size={size} color={color} strokeWidth={2.1} />;
    case 'megaphone':
      return <Megaphone size={size} color={color} strokeWidth={2.1} />;
    case 'award':
      return <Award size={size} color={color} strokeWidth={2.1} />;
    case 'factory':
      return <Factory size={size} color={color} strokeWidth={2.1} />;
  }
};
