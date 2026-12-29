import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Apple,
  Award,
  BookOpen,
  Briefcase,
  Building,
  Building2,
  Bus,
  Cake,
  CalendarCheck,
  Camera,
  Car,
  Code,
  Coffee,
  Compass,
  Cpu,
  Droplets,
  FileCheck2,
  Flame,
  Gamepad2,
  Gem,
  GraduationCap,
  Hammer,
  HeartHandshake,
  Home,
  Hospital,
  IceCream,
  KeyRound,
  Landmark,
  Laptop,
  Lightbulb,
  MapPin,
  Megaphone,
  Milk,
  Monitor,
  Paintbrush,
  Palmtree,
  PartyPopper,
  Pill,
  School,
  Scissors,
  Shield,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Siren,
  Smartphone,
  Sparkles,
  Sprout,
  Stethoscope,
  Store,
  Trophy,
  Truck,
  Users,
  Utensils,
  Watch,
  Wheat,
  Wrench,
  Zap,
} from 'lucide-react-native';
import { COLORS } from '../theme/theme';

interface CategoryIconBadgeProps {
  name: string;
  categoryKey?: string;
  size?: number;
  boxSize?: number;
}

export const CategoryIconBadge: React.FC<CategoryIconBadgeProps> = ({
  name,
  categoryKey = '',
  size = 19,
  boxSize = 38,
}) => {
  const key = `${categoryKey} ${name}`.toLowerCase();
  const color = COLORS.primary;
  const sw = 2;

  const renderIcon = () => {
    if (key.includes('supermarket') || key.includes('department')) {
      return <ShoppingCart size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('grocery') || key.includes('provision')) {
      return <ShoppingBag size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('organic')) {
      return <Sprout size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('rice') || key.includes('oil') || key.includes('grain')) {
      return <Wheat size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('bakery') || key.includes('cake')) {
      return <Cake size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('sweet') || key.includes('ice cream')) {
      return <IceCream size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('tea') || key.includes('coffee')) {
      return <Coffee size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('fruit') || key.includes('vegetable')) {
      return <Apple size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('meat') || key.includes('chicken') || key.includes('fish') || key.includes('food')) {
      return <Utensils size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('milk') || key.includes('dairy') || key.includes('egg')) {
      return <Milk size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('clothing') || key.includes('fashion') || key.includes('saree') || key.includes('textile') || key.includes('wear')) {
      return <Shirt size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('jewel')) {
      return <Gem size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('watch')) {
      return <Watch size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('beauty') || key.includes('parlour') || key.includes('salon') || key.includes('fancy')) {
      return <Sparkles size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('mobile')) {
      return <Smartphone size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('laptop')) {
      return <Laptop size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('computer')) {
      return <Monitor size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('cctv') || key.includes('security')) {
      return <ShieldCheck size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('electronic') || key.includes('electrical') || key.includes('appliance')) {
      return <Zap size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('hardware') || key.includes('construction') || key.includes('builder')) {
      return <Hammer size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('paint')) {
      return <Paintbrush size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('aadhaar') || key.includes('document') || key.includes('certificate')) {
      return <FileCheck2 size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('medical') || key.includes('pharmacy')) {
      return <Pill size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('hospital') || key.includes('clinic')) {
      return <Hospital size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('blood')) {
      return <Droplets size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('police')) {
      return <Shield size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('fire')) {
      return <Flame size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('ambulance') || key.includes('emergency')) {
      return <Siren size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('school')) {
      return <School size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('college') || key.includes('education')) {
      return <GraduationCap size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('academic') || key.includes('book')) {
      return <BookOpen size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('coaching') || key.includes('tuition')) {
      return <Lightbulb size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('training')) {
      return <Award size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('bus') || key.includes('travel')) {
      return <Bus size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('taxi') || key.includes('car') || key.includes('rental')) {
      return <Car size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('goods') || key.includes('truck') || key.includes('transport')) {
      return <Truck size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('temple') || key.includes('landmark')) {
      return <Landmark size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('tourist') || key.includes('place') || key.includes('dam') || key.includes('hill')) {
      return <Palmtree size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('real estate') || key.includes('property') || key.includes('apartment')) {
      return <Building2 size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('rental') || key.includes('key')) {
      return <KeyRound size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('residential') || key.includes('home')) {
      return <Home size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('event') || key.includes('marriage') || key.includes('decoration')) {
      return <PartyPopper size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('catering')) {
      return <CalendarCheck size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('club') || key.includes('association')) {
      return <Users size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('it') || key.includes('developer') || key.includes('software')) {
      return <Code size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('influencer') || key.includes('marketing')) {
      return <Megaphone size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('e-sports') || key.includes('esports') || key.includes('gaming')) {
      return <Gamepad2 size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('sport')) {
      return <Trophy size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('photo') || key.includes('video')) {
      return <Camera size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('tailor') || key.includes('cut')) {
      return <Scissors size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('plumb') || key.includes('repair') || key.includes('service')) {
      return <Wrench size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('health') || key.includes('doctor')) {
      return <Stethoscope size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('abroad') || key.includes('consult')) {
      return <Compass size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('tech') || key.includes('ai')) {
      return <Cpu size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('volunteer') || key.includes('ngo')) {
      return <HeartHandshake size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('location') || key.includes('map')) {
      return <MapPin size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('business') || key.includes('career')) {
      return <Briefcase size={size} color={color} strokeWidth={sw} />;
    }
    if (key.includes('shop') || key.includes('store')) {
      return <Store size={size} color={color} strokeWidth={sw} />;
    }
    return <Building size={size} color={color} strokeWidth={sw} />;
  };

  return (
    <View
      style={[
        styles.box,
        { width: boxSize, height: boxSize, borderRadius: Math.round(boxSize * 0.28) },
      ]}
    >
      {renderIcon()}
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
