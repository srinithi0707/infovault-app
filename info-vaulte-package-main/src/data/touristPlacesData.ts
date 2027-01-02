import type { ImageSourcePropType } from 'react-native';

export interface TouristLocationDef {
  id: string;
  name: string;
  coverImage: string;
  localCoverImage?: ImageSourcePropType;
  shortDescription: string;
}

export const LOCAL_LOCATION_IMAGES: Record<string, ImageSourcePropType> = {
  udumalpet: require('../../assets/locations/udumalpet.jpg'),
  palani: require('../../assets/locations/palani.jpg'),
  pollachi: require('../../assets/locations/pollachi.jpg'),
};

export function getLocationLocalImage(
  nameOrId?: string | null
): ImageSourcePropType | undefined {
  if (!nameOrId) return undefined;
  const key = nameOrId.toLowerCase().replace(/^loc-/, '').trim();
  return LOCAL_LOCATION_IMAGES[key];
}

export interface TouristPlaceItem {
  id: string;
  name: string;
  district: string;
  imageUrl: string;
  profileImage?: string | null;
  galleryImages?: string[];
  shortDescription: string;
  fullDescription?: string;
  address: string;
  latitude: number;
  longitude: number;
  timings?: string;
  entryFee?: string;
  visitorInfo?: string;
  nearbyAttractions: string[];
}

export const TOURIST_LOCATION_IMAGE_MAP: Record<string, string> = {
  'loc-udumalpet':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Thirumoorthy_Hills%2C_Udumalaipettai%2C_Tamil_Nadu%2C_India.jpg/960px-Thirumoorthy_Hills%2C_Udumalaipettai%2C_Tamil_Nadu%2C_India.jpg',
  'loc-palani':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/India_Tamil_Nadu_Palani_Murugan_Hill_Temple_evening.JPG/960px-India_Tamil_Nadu_Palani_Murugan_Hill_Temple_evening.JPG',
  'loc-pollachi':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Lush_Green_Pollachi.jpg/960px-Lush_Green_Pollachi.jpg',
};

export const TOURIST_PLACE_IMAGE_MAP: Record<string, string> = {
  'tp-thirumoorthy-hills':
    'https://upload.wikimedia.org/wikipedia/commons/d/d3/Thirumurthi_hill-2.jpg',
  'tp-thirumoorthy-dam':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Thirumoorthi_reservoir_01.jpg/960px-Thirumoorthi_reservoir_01.jpg',
  'tp-panchalinga-falls':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Thirumoorthy_water_falls.jpg/960px-Thirumoorthy_water_falls.jpg',
  'tp-thirumoorthy-temple':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udumalpet.jpg/960px-Udumalpet.jpg',
  'tp-amaravathi-dam':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Amaravathi_Dam.jpg/960px-Amaravathi_Dam.jpg',
  'tp-amaravathi-crocodile':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Crocodiles_in_Amaravathi_Crocodile_Farm.jpg/960px-Crocodiles_in_Amaravathi_Crocodile_Farm.jpg',
  'tp-palani-temple':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Arulmigu_Dhandayuthapani_Swamy_Temple_in_Palany_hill.jpg/960px-Arulmigu_Dhandayuthapani_Swamy_Temple_in_Palany_hill.jpg',
  'tp-palani-hills':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Palani_Hills.jpg/960px-Palani_Hills.jpg',
  'tp-palani-rope-car':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Palani_hills_cable_car.jpg/960px-Palani_hills_cable_car.jpg',
  'tp-idumban-hill':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Palani_Hills_slopes.JPG/960px-Palani_Hills_slopes.JPG',
  'tp-varathamanathi-dam':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Kothaimangalam_Wetland.jpg/960px-Kothaimangalam_Wetland.jpg',
  'tp-aliyar-dam':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Aliyar_dam_reservoir.jpg/960px-Aliyar_dam_reservoir.jpg',
  'tp-monkey-falls':
    'https://upload.wikimedia.org/wikipedia/commons/4/4e/Aliyar_Monkey_Falls.jpg',
  'tp-topslip':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Elephants_returning_at_dusk_at_the_Elephant_Camp_at_Topslip%2C_Tamil_Nadu%2C_India.JPG/960px-Elephants_returning_at_dusk_at_the_Elephant_Camp_at_Topslip%2C_Tamil_Nadu%2C_India.JPG',
  'tp-anamalai-reserve':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Nilgiritragus_hylocrius_-_Anamalai_Tiger_Reserve.jpg/960px-Nilgiritragus_hylocrius_-_Anamalai_Tiger_Reserve.jpg',
  'tp-masani-amman':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Entrance_to_Masani_Amman_temple.jpg/960px-Entrance_to_Masani_Amman_temple.jpg',
  'tp-pollachi-coconut':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Coconut_groove.jpg/960px-Coconut_groove.jpg',
};

export const TOURIST_LAUNCH_LOCATIONS: TouristLocationDef[] = [
  {
    id: 'loc-udumalpet',
    name: 'Udumalpet',
    coverImage: TOURIST_LOCATION_IMAGE_MAP['loc-udumalpet'],
    localCoverImage: LOCAL_LOCATION_IMAGES.udumalpet,
    shortDescription:
      'Western Ghats foothills, dams, waterfalls & wildlife reserves.',
  },
  {
    id: 'loc-palani',
    name: 'Palani',
    coverImage: TOURIST_LOCATION_IMAGE_MAP['loc-palani'],
    localCoverImage: LOCAL_LOCATION_IMAGES.palani,
    shortDescription:
      'Sacred hilltop Murugan temple, misty hills & scenic reservoirs.',
  },
  {
    id: 'loc-pollachi',
    name: 'Pollachi',
    coverImage: TOURIST_LOCATION_IMAGE_MAP['loc-pollachi'],
    localCoverImage: LOCAL_LOCATION_IMAGES.pollachi,
    shortDescription:
      'Lush coconut groves, Anamalai Tiger Reserve, dams & waterfalls.',
  },
];

export const VERIFIED_TOURIST_PLACES: TouristPlaceItem[] = [
  // UDUMALPET
  {
    id: 'tp-thirumoorthy-hills',
    name: 'Thirumoorthy Hills',
    district: 'Udumalpet',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-thirumoorthy-hills'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-thirumoorthy-hills'],
      TOURIST_LOCATION_IMAGE_MAP['loc-udumalpet'],
    ],
    shortDescription:
      'Scenic Anamalai foothills home to Amanalingeswarar Temple and Panchalinga Falls.',
    fullDescription:
      'Thirumoorthy Hills sits at the foot of the Anamalai hill range near Udumalpet. Visitors come for the ancient Sri Amanalingeswarar Temple, trekking trails, and the refreshing Panchalinga Falls.',
    address: 'Thirumoorthy Nagar, Udumalpet, Tiruppur District, Tamil Nadu',
    latitude: 10.4658,
    longitude: 77.1636,
    visitorInfo: 'Footwear must be removed near the temple stream; carry drinking water for the falls trail.',
    nearbyAttractions: ['Panchalinga Waterfalls', 'Thirumoorthy Temple', 'Thirumoorthy Dam'],
  },
  {
    id: 'tp-thirumoorthy-dam',
    name: 'Thirumoorthy Dam',
    district: 'Udumalpet',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-thirumoorthy-dam'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-thirumoorthy-dam'],
      TOURIST_PLACE_IMAGE_MAP['tp-thirumoorthy-hills'],
    ],
    shortDescription:
      'Picturesque reservoir with landscaped gardens overlooking the Western Ghats.',
    fullDescription:
      'Built across the Palar river as part of the Parambikulam-Aliyar Project, Thirumoorthy Dam offers panoramic views of the surrounding hills, a well-kept park, and boating facilities.',
    address: 'Thirumoorthy Dam Road, Udumalpet, Tiruppur District, Tamil Nadu',
    latitude: 10.4675,
    longitude: 77.1528,
    visitorInfo: 'Ideal to visit during morning or late afternoon for clear mountain views.',
    nearbyAttractions: ['Thirumoorthy Hills', 'Panchalinga Waterfalls'],
  },
  {
    id: 'tp-panchalinga-falls',
    name: 'Panchalinga Waterfalls',
    district: 'Udumalpet',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-panchalinga-falls'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-panchalinga-falls'],
      TOURIST_PLACE_IMAGE_MAP['tp-thirumoorthy-hills'],
    ],
    shortDescription:
      'Sacred cascading mountain waterfall nestled in the Thirumoorthy Hills.',
    fullDescription:
      'Located roughly 1 km uphill from the Sri Amanalingeswarar Temple in Thirumoorthy Hills, Panchalinga Waterfalls is surrounded by dense Western Ghats forest and cool natural pools.',
    address: 'Thirumoorthy Hills, Udumalpet, Tiruppur District, Tamil Nadu',
    latitude: 10.4612,
    longitude: 77.1684,
    visitorInfo: 'Accessible via a short stone-step trek from Thirumoorthy Temple.',
    nearbyAttractions: ['Thirumoorthy Temple', 'Thirumoorthy Dam', 'Thirumoorthy Hills'],
  },
  {
    id: 'tp-thirumoorthy-temple',
    name: 'Thirumoorthy Temple',
    district: 'Udumalpet',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-thirumoorthy-temple'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-thirumoorthy-temple'],
      TOURIST_LOCATION_IMAGE_MAP['loc-udumalpet'],
    ],
    shortDescription:
      'Ancient Sri Amanalingeswarar Temple dedicated to Brahma, Vishnu & Shiva.',
    fullDescription:
      'Situated beside a perennial mountain stream at the base of Thirumoorthy Hills near Udumalpet, the Sri Amanalingeswarar Temple is a revered spiritual site surrounded by lush greenery.',
    address: 'Thirumoorthy Nagar, Udumalpet, Tiruppur District, Tamil Nadu',
    latitude: 10.4651,
    longitude: 77.1628,
    visitorInfo: 'Open daily; popular during Amavasai and festival days.',
    nearbyAttractions: ['Panchalinga Waterfalls', 'Thirumoorthy Dam', 'Thirumoorthy Hills'],
  },
  {
    id: 'tp-amaravathi-dam',
    name: 'Amaravathi Dam',
    district: 'Udumalpet',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-amaravathi-dam'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-amaravathi-dam'],
      'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Amaravathi_Reservoir_%26_Dam.jpg/960px-Amaravathi_Reservoir_%26_Dam.jpg',
    ],
    shortDescription:
      'Major reservoir on the Amaravathi River surrounded by forested hills.',
    fullDescription:
      'Located inside the Anamalai Tiger Reserve buffer zone near Udumalpet, Amaravathi Dam features a scenic reservoir, children’s park, and views of the Anaimalai hills.',
    address: 'Amaravathinagar, Udumalpet, Tiruppur District, Tamil Nadu',
    latitude: 10.4150,
    longitude: 77.2602,
    visitorInfo: 'Family-friendly picnic spot with park seating near the reservoir.',
    nearbyAttractions: ['Amaravathi Crocodile Farm', 'Chinnar Wildlife Sanctuary'],
  },
  {
    id: 'tp-amaravathi-crocodile',
    name: 'Amaravathi Crocodile Farm',
    district: 'Udumalpet',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-amaravathi-crocodile'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-amaravathi-crocodile'],
    ],
    shortDescription:
      'Renowned mugger crocodile breeding and conservation sanctuary beside Amaravathi Dam.',
    fullDescription:
      'Managed by the Tamil Nadu Forest Department right next to Amaravathi Dam, this conservation centre houses mugger crocodiles across all age groups and educates visitors on riverine wildlife.',
    address: 'Amaravathinagar, Udumalpet, Tiruppur District, Tamil Nadu',
    latitude: 10.4163,
    longitude: 77.2618,
    visitorInfo: 'Follow Forest Department guidelines inside the sanctuary premises.',
    nearbyAttractions: ['Amaravathi Dam', 'Thirumoorthy Hills'],
  },

  // PALANI
  {
    id: 'tp-palani-temple',
    name: 'Arulmigu Dhandayuthapani Swamy Temple',
    district: 'Palani',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-palani-temple'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-palani-temple'],
      TOURIST_LOCATION_IMAGE_MAP['loc-palani'],
    ],
    shortDescription:
      'One of the Arupadaiveedu sacred abodes of Lord Murugan atop Sivagiri Hill.',
    fullDescription:
      'Perched atop Sivagiri Hill in Palani, Arulmigu Dhandayuthapani Swamy Temple is one of Tamil Nadu’s most revered pilgrimage centres. Devotees can ascend via steps, winch, or rope car.',
    address: 'Sivagiri Hill, Palani, Dindigul District, Tamil Nadu',
    latitude: 10.4391,
    longitude: 77.5209,
    visitorInfo: 'Winch and rope car services operate from the base of the hill alongside the pedestrian steps.',
    nearbyAttractions: ['Palani Rope Car & Winch', 'Idumban Hill', 'Palani Hills'],
  },
  {
    id: 'tp-palani-hills',
    name: 'Palani Hills',
    district: 'Palani',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-palani-hills'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-palani-hills'],
      TOURIST_PLACE_IMAGE_MAP['tp-idumban-hill'],
    ],
    shortDescription:
      'Eastern offshoot of the Western Ghats featuring shola forests and scenic viewpoints.',
    fullDescription:
      'The Palani Hills range stretches eastward from the Western Ghats, offering misty valleys, lush biodiversity, and cool mountain viewpoints overlooking Palani town.',
    address: 'Palani Hill Range, Palani, Dindigul District, Tamil Nadu',
    latitude: 10.4105,
    longitude: 77.5150,
    visitorInfo: 'Best experienced in early morning for clear valley views.',
    nearbyAttractions: ['Arulmigu Dhandayuthapani Swamy Temple', 'Varathamanathi Dam'],
  },
  {
    id: 'tp-palani-rope-car',
    name: 'Palani Rope Car & Winch',
    district: 'Palani',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-palani-rope-car'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-palani-rope-car'],
      TOURIST_PLACE_IMAGE_MAP['tp-palani-temple'],
    ],
    shortDescription:
      'Scenic aerial ropeway and historic hill winch ascending Sivagiri Hill in minutes.',
    fullDescription:
      'The Palani Rope Car and Winch railway offer a comfortable, panoramic ascent from the foothills to Arulmigu Dhandayuthapani Swamy Temple with sweeping views of Palani town and surrounding hills.',
    address: 'Adivaram, Palani, Dindigul District, Tamil Nadu',
    latitude: 10.4398,
    longitude: 77.5189,
    visitorInfo: 'Operates daily for pilgrims and visitors; ticket counters are at the hill base.',
    nearbyAttractions: ['Arulmigu Dhandayuthapani Swamy Temple', 'Idumban Hill'],
  },
  {
    id: 'tp-idumban-hill',
    name: 'Idumban Hill',
    district: 'Palani',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-idumban-hill'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-idumban-hill'],
    ],
    shortDescription:
      'Historic companion hill adjacent to Sivagiri with the shrine of Saint Idumban.',
    fullDescription:
      'Located right opposite Sivagiri Hill in Palani, Idumban Hill is closely linked to the legend of Kavadi and houses the revered Idumban Swamy shrine with panoramic views of Palani.',
    address: 'Idumban Malai, Palani, Dindigul District, Tamil Nadu',
    latitude: 10.4352,
    longitude: 77.5267,
    visitorInfo: 'Accessible by stone steps from the temple town.',
    nearbyAttractions: ['Arulmigu Dhandayuthapani Swamy Temple', 'Palani Hills'],
  },
  {
    id: 'tp-varathamanathi-dam',
    name: 'Varathamanathi Dam',
    district: 'Palani',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-varathamanathi-dam'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-varathamanathi-dam'],
    ],
    shortDescription:
      'Serene dam at the foothills of the Palani Hills along the Kodaikanal ghat road.',
    fullDescription:
      'Situated about 8 km from Palani along the foothills leading toward Kodaikanal, Varathamanathi Dam is surrounded by coconut groves and green mountain slopes.',
    address: 'Kodaikanal Ghat Road, Near Palani, Dindigul District, Tamil Nadu',
    latitude: 10.3869,
    longitude: 77.5528,
    visitorInfo: 'Peaceful stopover on the Palani–Kodaikanal route.',
    nearbyAttractions: ['Palani Hills', 'Arulmigu Dhandayuthapani Swamy Temple'],
  },

  // POLLACHI
  {
    id: 'tp-aliyar-dam',
    name: 'Aliyar Dam',
    district: 'Pollachi',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-aliyar-dam'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-aliyar-dam'],
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/POL9-1413_Gardens_of_Aliyar_dam_Coimbatore_district_Tamil_Nadu.jpg/960px-POL9-1413_Gardens_of_Aliyar_dam_Coimbatore_district_Tamil_Nadu.jpg',
    ],
    shortDescription:
      'Iconic reservoir at the foothills of Valparai with park, aquarium & mountain backdrop.',
    fullDescription:
      'Aliyar Dam sits at the base of the Valparai ghat road near Pollachi. Surrounded by the Anamalai hills on three sides, it features a landscaped garden, theme park, and boating.',
    address: 'Aliyar Nagar, Pollachi, Coimbatore District, Tamil Nadu',
    latitude: 10.4744,
    longitude: 76.9693,
    visitorInfo: 'Popular weekend destination on the Pollachi–Valparai route.',
    nearbyAttractions: ['Monkey Falls', 'Arivu Thirukoil', 'Anamalai Tiger Reserve'],
  },
  {
    id: 'tp-monkey-falls',
    name: 'Monkey Falls',
    district: 'Pollachi',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-monkey-falls'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-monkey-falls'],
      'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Entrance_View_to_the_Monkey_Falls.JPG/960px-Entrance_View_to_the_Monkey_Falls.JPG',
    ],
    shortDescription:
      'Natural forest waterfall along the Pollachi–Valparai ghat road.',
    fullDescription:
      'Located in the Anamalai hill range just past Aliyar Dam, Monkey Falls is a refreshing roadside cascade surrounded by evergreen forest and rocky cliffs.',
    address: 'Valparai Main Road, Aliyar, Pollachi, Coimbatore District, Tamil Nadu',
    latitude: 10.4539,
    longitude: 76.9708,
    visitorInfo: 'Follow safety instructions posted by the Forest Department around slippery rocks.',
    nearbyAttractions: ['Aliyar Dam', 'Valparai Ghat Viewpoints'],
  },
  {
    id: 'tp-topslip',
    name: 'Topslip',
    district: 'Pollachi',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-topslip'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-topslip'],
      TOURIST_PLACE_IMAGE_MAP['tp-anamalai-reserve'],
    ],
    shortDescription:
      'Eco-tourism hub inside Anamalai Tiger Reserve known for jungle safaris and treks.',
    fullDescription:
      'Topslip is the premier forest tourism base of the Anamalai Tiger Reserve near Pollachi, offering guided jungle safaris, bamboo-fringed trekking routes, and rich Western Ghats wildlife.',
    address: 'Topslip, Anamalai Tiger Reserve, Pollachi, Coimbatore District, Tamil Nadu',
    latitude: 10.4685,
    longitude: 76.8427,
    visitorInfo: 'Forest check-post entry rules and plastic-free zone regulations apply.',
    nearbyAttractions: ['Anamalai Tiger Reserve', 'Parambikulam', 'Aliyar Dam'],
  },
  {
    id: 'tp-anamalai-reserve',
    name: 'Anamalai Tiger Reserve',
    district: 'Pollachi',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-anamalai-reserve'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-anamalai-reserve'],
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Female_Sambar_Rusa_unicolor_Anamalai_Tiger_Reserve%2C_Tamil_Nadu%2C_India_DSCN9187.jpg/960px-Female_Sambar_Rusa_unicolor_Anamalai_Tiger_Reserve%2C_Tamil_Nadu%2C_India_DSCN9187.jpg',
    ],
    shortDescription:
      'Protected Western Ghats wildlife sanctuary home to elephants, gaurs, and Nilgiri tahr.',
    fullDescription:
      'Spanning the Anamalai hills south of Pollachi, the Anamalai Tiger Reserve protects tropical wet evergreen forests, shola grasslands, and diverse wildlife.',
    address: 'Anamalai Tiger Reserve, Pollachi Division, Coimbatore District, Tamil Nadu',
    latitude: 10.4200,
    longitude: 76.8800,
    visitorInfo: 'Check Forest Department check-post timings before planning entry.',
    nearbyAttractions: ['Topslip', 'Monkey Falls', 'Aliyar Dam'],
  },
  {
    id: 'tp-masani-amman',
    name: 'Masani Amman Temple',
    district: 'Pollachi',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-masani-amman'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-masani-amman'],
      'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Inside_of_Masani_Amman_temple.jpg/960px-Inside_of_Masani_Amman_temple.jpg',
    ],
    shortDescription:
      'Revered temple of Goddess Masani Amman near Anaimalai in Pollachi.',
    fullDescription:
      'Located at the confluence of the Aliyar and Uppar streams in Anaimalai near Pollachi, Arulmigu Masani Amman Temple is famous for its reclining stone idol and deep cultural heritage.',
    address: 'Anaimalai, Pollachi, Coimbatore District, Tamil Nadu',
    latitude: 10.5819,
    longitude: 76.9347,
    visitorInfo: 'Located roughly 15 km southwest of Pollachi town.',
    nearbyAttractions: ['Aliyar Dam', 'Topslip'],
  },
  {
    id: 'tp-pollachi-coconut',
    name: 'Pollachi Coconut Groves',
    district: 'Pollachi',
    imageUrl: TOURIST_PLACE_IMAGE_MAP['tp-pollachi-coconut'],
    galleryImages: [
      TOURIST_PLACE_IMAGE_MAP['tp-pollachi-coconut'],
      TOURIST_LOCATION_IMAGE_MAP['loc-pollachi'],
    ],
    shortDescription:
      'Picturesque palm-lined rural roads and coconut farms framed by the Anamalai hills.',
    fullDescription:
      'Pollachi is celebrated across South India for its endless green coconut groves, serene countryside drives toward Sethumadai and Anaimalai, and refreshing tender coconut stalls.',
    address: 'Pollachi – Anaimalai Countryside, Coimbatore District, Tamil Nadu',
    latitude: 10.6589,
    longitude: 77.0087,
    visitorInfo: 'Best explored on morning or late afternoon countryside drives.',
    nearbyAttractions: ['Masani Amman Temple', 'Aliyar Dam', 'Topslip'],
  },
];
