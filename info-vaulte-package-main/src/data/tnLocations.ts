import { ALL_DISTRICTS_OPTION, TAMIL_NADU_DISTRICTS } from './districts';

export interface CityLocalities {
  city: string;
  localities: string[];
}

export const TN_DISTRICT_LOCATIONS: Record<string, CityLocalities[]> = {
  Tiruppur: [
    { city: 'Udumalpet', localities: ['Udumalpet Town', 'Palani Road', 'Gandhi Nagar', 'Dhali Road', 'Bodipatti'] },
    { city: 'Madathukulam', localities: ['Madathukulam Town', 'Palani Road', 'Udumalpet Road', 'Kaniyur', 'Sankaramanallur'] },
    { city: 'Tiruppur', localities: ['Avinashi Road', 'Kumaran Road', 'PN Road', 'Palladam Road', 'Veerapandi'] },
    { city: 'Palladam', localities: ['Palladam Town', 'Mangalam Road', 'Trichy Road'] },
    { city: 'Dharapuram', localities: ['Dharapuram Town', 'Pollachi Road', 'Bypass'] },
    { city: 'Kangeyam', localities: ['Kangeyam Town', 'Coimbatore Road'] },
  ],
  Coimbatore: [
    { city: 'Coimbatore', localities: ['RS Puram', 'Gandhipuram', 'Peelamedu', 'Saibaba Colony', 'Singanallur', 'Ukkadam', 'Race Course'] },
    { city: 'Pollachi', localities: ['Pollachi Town', 'Mahalingapuram', 'Udumalpet Road', 'Meenakshipuram'] },
    { city: 'Mettupalayam', localities: ['Mettupalayam Town', 'Ooty Main Road', 'Karamadai'] },
    { city: 'Sulur', localities: ['Sulur Town', 'Trichy Road', 'Neelambur'] },
  ],
  Chennai: [
    { city: 'Chennai', localities: ['T. Nagar', 'Anna Nagar', 'Adyar', 'Velachery', 'Tambaram', 'Guindy', 'Mylapore'] },
  ],
  Madurai: [
    { city: 'Madurai', localities: ['Anna Nagar', 'KK Nagar', 'Periyar', 'Simmakkal', 'Mattuthavani'] },
    { city: 'Melur', localities: ['Melur Town', 'Trichy Road'] },
  ],
  Salem: [
    { city: 'Salem', localities: ['Five Roads', 'Fairlands', 'Hasthampatti', 'Ammapet', 'Gugai'] },
    { city: 'Attur', localities: ['Attur Town', 'Bazaar Street'] },
  ],
  Tiruchirappalli: [
    { city: 'Tiruchirappalli', localities: ['Thillai Nagar', 'Srirangam', 'Cantonment', 'Woraiyur', 'KK Nagar'] },
  ],
  Erode: [
    { city: 'Erode', localities: ['Perundurai Road', 'Brough Road', 'Sathy Road', 'Surampatti'] },
    { city: 'Gobichettipalayam', localities: ['Gobi Town', 'Modachur'] },
  ],
  Vellore: [
    { city: 'Vellore', localities: ['Katpadi', 'Sathuvachari', 'Gandhi Nagar', 'Bagayam'] },
  ],
  Thanjavur: [
    { city: 'Thanjavur', localities: ['Medical College Road', 'New Bus Stand', 'Old Bus Stand'] },
    { city: 'Kumbakonam', localities: ['Kumbakonam Town', 'Darasuram'] },
  ],
  Tirunelveli: [
    { city: 'Tirunelveli', localities: ['Palayamkottai', 'Vannarpettai', 'Town', 'Junction'] },
  ],
  Thoothukudi: [
    { city: 'Thoothukudi', localities: ['Bryant Nagar', 'Millerpuram', 'New Port'] },
  ],
  Kanniyakumari: [
    { city: 'Nagercoil', localities: ['Vadasery', 'Kottar', 'Meenakshipuram'] },
    { city: 'Marthandam', localities: ['Marthandam Town', 'Main Road'] },
  ],
  Dindigul: [
    { city: 'Dindigul', localities: ['Anna Nagar', 'Begambur', 'Palani Road'] },
    { city: 'Palani', localities: ['Palani Town', 'Adivaram', 'Udumalpet Road'] },
  ],
  Karur: [
    { city: 'Karur', localities: ['Jawahar Bazaar', 'Vengamedu', 'Thanthonimalai'] },
  ],
  Namakkal: [
    { city: 'Namakkal', localities: ['Salem Road', 'Tiruchengode Road', 'Paramathi Road'] },
  ],
};

export const ALL_TN_DISTRICTS_LIST = TAMIL_NADU_DISTRICTS.filter(
  (d) => d !== ALL_DISTRICTS_OPTION
);

export function getCitiesForDistrict(district: string): CityLocalities[] {
  return (
    TN_DISTRICT_LOCATIONS[district] ?? [
      { city: `${district} Town`, localities: [`${district} Central`, 'Main Bazaar', 'Bus Stand'] },
    ]
  );
}
