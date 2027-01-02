import React from 'react';
import {
  Ambulance,
  Armchair,
  Award,
  Axe,
  BadgeIndianRupee,
  BedDouble,
  Bike,
  BookOpen,
  Briefcase,
  BriefcaseBusiness,
  Building,
  Building2,
  Bus,
  BusFront,
  Cake,
  CalendarCheck,
  CalendarHeart,
  Camera,
  Car,
  CarTaxiFront,
  Castle,
  ChefHat,
  Church,
  Clock,
  Compass,
  Cross,
  Droplets,
  FileCheck2,
  Flame,
  Flower2,
  Gem,
  GraduationCap,
  Hammer,
  Handshake,
  Headphones,
  HeartHandshake,
  HeartPulse,
  Home,
  Hospital,
  KeyRound,
  Landmark,
  Laptop,
  Lightbulb,
  Luggage,
  Map,
  Microscope,
  Monitor,
  MoonStar,
  Music,
  Package,
  Paintbrush,
  Palmtree,
  PartyPopper,
  PawPrint,
  Pill,
  Plane,
  School,
  Scissors,
  SearchCheck,
  ShieldAlert,
  Shirt,
  ShoppingBag,
  ShoppingBasket,
  ShoppingCart,
  Siren,
  Smartphone,
  Snowflake,
  Sparkles,
  Sprout,
  Stethoscope,
  Store,
  TrainFront,
  Trees,
  Trophy,
  Truck,
  UserCog,
  Users,
  Utensils,
  Waves,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react-native';
import { MenuIconKey } from '../data/menuCategories';

interface MenuCategoryIconProps {
  name: MenuIconKey;
  size?: number;
  color?: string;
}

export const MenuCategoryIcon: React.FC<MenuCategoryIconProps> = ({
  name,
  size = 20,
  color = '#FFFFFF',
}) => {
  switch (name) {
    case 'shopping-bag':
      return <ShoppingBag size={size} color={color} strokeWidth={2.1} />;
    case 'shopping-cart':
      return <ShoppingCart size={size} color={color} strokeWidth={2.1} />;
    case 'shopping-basket':
      return <ShoppingBasket size={size} color={color} strokeWidth={2.1} />;
    case 'paw-print':
      return <PawPrint size={size} color={color} strokeWidth={2.1} />;
    case 'armchair':
      return <Armchair size={size} color={color} strokeWidth={2.1} />;
    case 'snowflake':
      return <Snowflake size={size} color={color} strokeWidth={2.1} />;
    case 'music':
      return <Music size={size} color={color} strokeWidth={2.1} />;
    case 'headphones':
      return <Headphones size={size} color={color} strokeWidth={2.1} />;
    case 'plane':
      return <Plane size={size} color={color} strokeWidth={2.1} />;
    case 'package':
      return <Package size={size} color={color} strokeWidth={2.1} />;
    case 'luggage':
      return <Luggage size={size} color={color} strokeWidth={2.1} />;
    case 'cross':
      return <Cross size={size} color={color} strokeWidth={2.1} />;
    case 'store':
      return <Store size={size} color={color} strokeWidth={2.1} />;
    case 'shirt':
      return <Shirt size={size} color={color} strokeWidth={2.1} />;
    case 'smartphone':
      return <Smartphone size={size} color={color} strokeWidth={2.1} />;
    case 'pill':
      return <Pill size={size} color={color} strokeWidth={2.1} />;
    case 'utensils':
      return <Utensils size={size} color={color} strokeWidth={2.1} />;
    case 'cake':
      return <Cake size={size} color={color} strokeWidth={2.1} />;
    case 'gem':
      return <Gem size={size} color={color} strokeWidth={2.1} />;
    case 'hammer':
      return <Hammer size={size} color={color} strokeWidth={2.1} />;
    case 'sprout':
      return <Sprout size={size} color={color} strokeWidth={2.1} />;
    case 'briefcase-business':
      return <BriefcaseBusiness size={size} color={color} strokeWidth={2.1} />;
    case 'zap':
      return <Zap size={size} color={color} strokeWidth={2.1} />;
    case 'droplets':
      return <Droplets size={size} color={color} strokeWidth={2.1} />;
    case 'axe':
      return <Axe size={size} color={color} strokeWidth={2.1} />;
    case 'paintbrush':
      return <Paintbrush size={size} color={color} strokeWidth={2.1} />;
    case 'wrench':
      return <Wrench size={size} color={color} strokeWidth={2.1} />;
    case 'wind':
      return <Wind size={size} color={color} strokeWidth={2.1} />;
    case 'sparkles':
      return <Sparkles size={size} color={color} strokeWidth={2.1} />;
    case 'scissors':
      return <Scissors size={size} color={color} strokeWidth={2.1} />;
    case 'camera':
      return <Camera size={size} color={color} strokeWidth={2.1} />;
    case 'party-popper':
      return <PartyPopper size={size} color={color} strokeWidth={2.1} />;
    case 'laptop':
      return <Laptop size={size} color={color} strokeWidth={2.1} />;
    case 'user-cog':
      return <UserCog size={size} color={color} strokeWidth={2.1} />;
    case 'bus':
      return <Bus size={size} color={color} strokeWidth={2.1} />;
    case 'bus-front':
      return <BusFront size={size} color={color} strokeWidth={2.1} />;
    case 'train-front':
      return <TrainFront size={size} color={color} strokeWidth={2.1} />;
    case 'compass':
      return <Compass size={size} color={color} strokeWidth={2.1} />;
    case 'car-taxi-front':
      return <CarTaxiFront size={size} color={color} strokeWidth={2.1} />;
    case 'bike':
      return <Bike size={size} color={color} strokeWidth={2.1} />;
    case 'car':
      return <Car size={size} color={color} strokeWidth={2.1} />;
    case 'truck':
      return <Truck size={size} color={color} strokeWidth={2.1} />;
    case 'siren':
      return <Siren size={size} color={color} strokeWidth={2.1} />;
    case 'ambulance':
      return <Ambulance size={size} color={color} strokeWidth={2.1} />;
    case 'hospital':
      return <Hospital size={size} color={color} strokeWidth={2.1} />;
    case 'stethoscope':
      return <Stethoscope size={size} color={color} strokeWidth={2.1} />;
    case 'microscope':
      return <Microscope size={size} color={color} strokeWidth={2.1} />;
    case 'shield-alert':
      return <ShieldAlert size={size} color={color} strokeWidth={2.1} />;
    case 'flame':
      return <Flame size={size} color={color} strokeWidth={2.1} />;
    case 'heart-pulse':
      return <HeartPulse size={size} color={color} strokeWidth={2.1} />;
    case 'palmtree':
      return <Palmtree size={size} color={color} strokeWidth={2.1} />;
    case 'landmark':
      return <Landmark size={size} color={color} strokeWidth={2.1} />;
    case 'church':
      return <Church size={size} color={color} strokeWidth={2.1} />;
    case 'moon-star':
      return <MoonStar size={size} color={color} strokeWidth={2.1} />;
    case 'waves':
      return <Waves size={size} color={color} strokeWidth={2.1} />;
    case 'trees':
      return <Trees size={size} color={color} strokeWidth={2.1} />;
    case 'castle':
      return <Castle size={size} color={color} strokeWidth={2.1} />;
    case 'bed-double':
      return <BedDouble size={size} color={color} strokeWidth={2.1} />;
    case 'building-2':
      return <Building2 size={size} color={color} strokeWidth={2.1} />;
    case 'file-check-2':
      return <FileCheck2 size={size} color={color} strokeWidth={2.1} />;
    case 'badge-indian-rupee':
      return <BadgeIndianRupee size={size} color={color} strokeWidth={2.1} />;
    case 'clock':
      return <Clock size={size} color={color} strokeWidth={2.1} />;
    case 'lightbulb':
      return <Lightbulb size={size} color={color} strokeWidth={2.1} />;
    case 'building':
      return <Building size={size} color={color} strokeWidth={2.1} />;
    case 'briefcase':
      return <Briefcase size={size} color={color} strokeWidth={2.1} />;
    case 'search-check':
      return <SearchCheck size={size} color={color} strokeWidth={2.1} />;
    case 'award':
      return <Award size={size} color={color} strokeWidth={2.1} />;
    case 'graduation-cap':
      return <GraduationCap size={size} color={color} strokeWidth={2.1} />;
    case 'school':
      return <School size={size} color={color} strokeWidth={2.1} />;
    case 'book-open':
      return <BookOpen size={size} color={color} strokeWidth={2.1} />;
    case 'monitor':
      return <Monitor size={size} color={color} strokeWidth={2.1} />;
    case 'home':
      return <Home size={size} color={color} strokeWidth={2.1} />;
    case 'key-round':
      return <KeyRound size={size} color={color} strokeWidth={2.1} />;
    case 'map':
      return <Map size={size} color={color} strokeWidth={2.1} />;
    case 'calendar-heart':
      return <CalendarHeart size={size} color={color} strokeWidth={2.1} />;
    case 'calendar-check':
      return <CalendarCheck size={size} color={color} strokeWidth={2.1} />;
    case 'chef-hat':
      return <ChefHat size={size} color={color} strokeWidth={2.1} />;
    case 'flower-2':
      return <Flower2 size={size} color={color} strokeWidth={2.1} />;
    case 'trophy':
      return <Trophy size={size} color={color} strokeWidth={2.1} />;
    case 'heart-handshake':
      return <HeartHandshake size={size} color={color} strokeWidth={2.1} />;
    case 'users':
      return <Users size={size} color={color} strokeWidth={2.1} />;
    case 'handshake':
      return <Handshake size={size} color={color} strokeWidth={2.1} />;
  }
};
