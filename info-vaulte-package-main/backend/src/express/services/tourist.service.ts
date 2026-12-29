import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';

export interface TouristPlaceRecord {
  id: string;
  name: string;
  district: string;
  imageUrl: string;
  profileImage?: string | null;
  galleryImages: string[];
  shortDescription: string;
  fullDescription: string | null;
  address: string;
  latitude: number;
  longitude: number;
  visitorInfo: string | null;
  nearbyAttractions: string[];
  isActive: boolean;
}

const DEFAULT_TOURIST_LOCATIONS = [
  {
    id: 'loc-udumalpet',
    name: 'Udumalpet',
    coverImage:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Thirumoorthy_Hills%2C_Udumalaipettai%2C_Tamil_Nadu%2C_India.jpg/960px-Thirumoorthy_Hills%2C_Udumalaipettai%2C_Tamil_Nadu%2C_India.jpg',
    shortDescription:
      'Western Ghats foothills, dams, waterfalls & wildlife reserves.',
  },
  {
    id: 'loc-palani',
    name: 'Palani',
    coverImage:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/India_Tamil_Nadu_Palani_Murugan_Hill_Temple_evening.JPG/960px-India_Tamil_Nadu_Palani_Murugan_Hill_Temple_evening.JPG',
    shortDescription:
      'Sacred hilltop Murugan temple, misty hills & scenic reservoirs.',
  },
  {
    id: 'loc-pollachi',
    name: 'Pollachi',
    coverImage:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Lush_Green_Pollachi.jpg/960px-Lush_Green_Pollachi.jpg',
    shortDescription:
      'Lush coconut groves, Anamalai Tiger Reserve, dams & waterfalls.',
  },
];

const SEED_TOURIST_PLACES: Omit<TouristPlaceRecord, 'isActive'>[] = [
  {
    id: 'tp-thirumoorthy-hills',
    name: 'Thirumoorthy Hills',
    district: 'Udumalpet',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/d/d3/Thirumurthi_hill-2.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/d/d3/Thirumurthi_hill-2.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Thirumoorthy_Hills%2C_Udumalaipettai%2C_Tamil_Nadu%2C_India.jpg/960px-Thirumoorthy_Hills%2C_Udumalaipettai%2C_Tamil_Nadu%2C_India.jpg',
    ],
    shortDescription:
      'Scenic Anamalai foothills home to Amanalingeswarar Temple and Panchalinga Falls.',
    fullDescription:
      'Thirumoorthy Hills sits at the foot of the Anamalai hill range near Udumalpet. Visitors come for the ancient Sri Amanalingeswarar Temple, trekking trails, and the refreshing Panchalinga Falls.',
    address: 'Thirumoorthy Nagar, Udumalpet, Tiruppur District, Tamil Nadu',
    latitude: 10.4658,
    longitude: 77.1636,
    visitorInfo:
      'Footwear must be removed near the temple stream; carry drinking water for the falls trail.',
    nearbyAttractions: [
      'Panchalinga Waterfalls',
      'Thirumoorthy Temple',
      'Thirumoorthy Dam',
    ],
  },
  {
    id: 'tp-thirumoorthy-dam',
    name: 'Thirumoorthy Dam',
    district: 'Udumalpet',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Thirumoorthi_reservoir_01.jpg/960px-Thirumoorthi_reservoir_01.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Thirumoorthi_reservoir_01.jpg/960px-Thirumoorthi_reservoir_01.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/d/d3/Thirumurthi_hill-2.jpg',
    ],
    shortDescription:
      'Picturesque reservoir with landscaped gardens overlooking the Western Ghats.',
    fullDescription:
      'Built across the Palar river as part of the Parambikulam-Aliyar Project, Thirumoorthy Dam offers panoramic views of the surrounding hills, a well-kept park, and boating facilities.',
    address: 'Thirumoorthy Dam Road, Udumalpet, Tiruppur District, Tamil Nadu',
    latitude: 10.4675,
    longitude: 77.1528,
    visitorInfo:
      'Family-friendly garden and viewpoint; photography allowed along the public walkway.',
    nearbyAttractions: ['Thirumoorthy Hills', 'Dam Park', 'Panchalinga Waterfalls'],
  },
  {
    id: 'tp-panchalinga-falls',
    name: 'Panchalinga Waterfalls',
    district: 'Udumalpet',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Thirumoorthy_water_falls.jpg/960px-Thirumoorthy_water_falls.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Thirumoorthy_water_falls.jpg/960px-Thirumoorthy_water_falls.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/d/d3/Thirumurthi_hill-2.jpg',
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
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udumalpet.jpg/960px-Udumalpet.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udumalpet.jpg/960px-Udumalpet.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Thirumoorthy_Hills%2C_Udumalaipettai%2C_Tamil_Nadu%2C_India.jpg/960px-Thirumoorthy_Hills%2C_Udumalaipettai%2C_Tamil_Nadu%2C_India.jpg',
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
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Amaravathi_Dam.jpg/960px-Amaravathi_Dam.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Amaravathi_Dam.jpg/960px-Amaravathi_Dam.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Amaravathi_Reservoir_%26_Dam.jpg/960px-Amaravathi_Reservoir_%26_Dam.jpg',
    ],
    shortDescription:
      'Serene reservoir near Indira Gandhi Wildlife Sanctuary surrounded by lush hills.',
    fullDescription:
      'Amaravathi Dam was constructed across the Amaravathi River at Amaravathinagar. Its calm waters and adjoining park attract nature lovers and birdwatchers throughout the year.',
    address: 'Amaravathinagar, Udumalpet, Tiruppur District, Tamil Nadu',
    latitude: 10.4158,
    longitude: 77.2651,
    visitorInfo: 'Peaceful evening viewpoint; combine visit with the adjacent Crocodile Farm.',
    nearbyAttractions: ['Amaravathi Crocodile Farm', 'Dam Garden', 'Sainik School'],
  },
  {
    id: 'tp-amaravathi-crocodile-farm',
    name: 'Amaravathi Crocodile Farm',
    district: 'Udumalpet',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Crocodiles_in_Amaravathi_Crocodile_Farm.jpg/960px-Crocodiles_in_Amaravathi_Crocodile_Farm.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Crocodiles_in_Amaravathi_Crocodile_Farm.jpg/960px-Crocodiles_in_Amaravathi_Crocodile_Farm.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Amaravathi_Dam.jpg/960px-Amaravathi_Dam.jpg',
    ],
    shortDescription:
      'Famous mugger crocodile breeding and conservation centre near Amaravathi Dam.',
    fullDescription:
      'Established to protect mugger (marsh) crocodiles, the Amaravathi Sagar Crocodile Farm is one of the largest crocodile nurseries in South India.',
    address: 'Amaravathinagar, Udumalpet, Tiruppur District, Tamil Nadu',
    latitude: 10.417,
    longitude: 77.2642,
    visitorInfo: 'Protected wildlife facility; follow Forest Department viewing guidelines.',
    nearbyAttractions: ['Amaravathi Dam', 'Anamalai Wildlife Corridor'],
  },
  {
    id: 'tp-palani-temple',
    name: 'Arulmigu Dhandayuthapani Swamy Temple',
    district: 'Palani',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Arulmigu_Dhandayuthapani_Swamy_Temple_in_Palany_hill.jpg/960px-Arulmigu_Dhandayuthapani_Swamy_Temple_in_Palany_hill.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Arulmigu_Dhandayuthapani_Swamy_Temple_in_Palany_hill.jpg/960px-Arulmigu_Dhandayuthapani_Swamy_Temple_in_Palany_hill.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/India_Tamil_Nadu_Palani_Murugan_Hill_Temple_evening.JPG/960px-India_Tamil_Nadu_Palani_Murugan_Hill_Temple_evening.JPG',
    ],
    shortDescription:
      'Sacred hilltop shrine of Lord Murugan, one of the Arupadai Veedu pilgrimage sites.',
    fullDescription:
      'Perched atop Sivagiri Hill in Palani, the Arulmigu Dhandayuthapani Swamy Temple is among the most revered Murugan shrines in India. Pilgrims reach the summit via stone steps, winch, or rope car.',
    address: 'Sivagiri Hill, Palani, Dindigul District, Tamil Nadu',
    latitude: 10.4408,
    longitude: 77.5208,
    visitorInfo: 'Traditional attire recommended; rope car and winch services operate from the base.',
    nearbyAttractions: ['Palani Rope Car & Winch', 'Thiru Avinankudi Temple', 'Idumban Hill'],
  },
  {
    id: 'tp-palani-hills',
    name: 'Palani Hills',
    district: 'Palani',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Palani_Hills.jpg/960px-Palani_Hills.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Palani_Hills.jpg/960px-Palani_Hills.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Palani_Hills_slopes.JPG/960px-Palani_Hills_slopes.JPG',
    ],
    shortDescription:
      'Misty Western Ghats mountain range known for scenic ridges, shola forests & viewpoints.',
    fullDescription:
      'The Palani Hills are an eastward extension of the Western Ghats offering cool mountain breezes, lush greenery, and sweeping vistas stretching toward Kodaikanal.',
    address: 'Palani Hills Range, Palani, Dindigul District, Tamil Nadu',
    latitude: 10.35,
    longitude: 77.5,
    visitorInfo: 'Best visited early morning or post-monsoon for clear valley views.',
    nearbyAttractions: ['Sivagiri Hill', 'Kodaikanal Ghat Road', 'Palani Viewpoints'],
  },
  {
    id: 'tp-palani-rope-car',
    name: 'Palani Rope Car & Winch',
    district: 'Palani',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Palani_hills_cable_car.jpg/960px-Palani_hills_cable_car.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Palani_hills_cable_car.jpg/960px-Palani_hills_cable_car.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Arulmigu_Dhandayuthapani_Swamy_Temple_in_Palany_hill.jpg/960px-Arulmigu_Dhandayuthapani_Swamy_Temple_in_Palany_hill.jpg',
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
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Palani_Hills_slopes.JPG/960px-Palani_Hills_slopes.JPG',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Palani_Hills_slopes.JPG/960px-Palani_Hills_slopes.JPG',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Palani_Hills.jpg/960px-Palani_Hills.jpg',
    ],
    shortDescription:
      'Historic hill opposite Palani Temple dedicated to Saint Idumban with serene views.',
    fullDescription:
      'Located right opposite Sivagiri Hill, Idumban Hill holds deep significance in Palani temple tradition. Devotees climb its steps for blessings before visiting the main Murugan shrine.',
    address: 'Idumban Hill, Palani, Dindigul District, Tamil Nadu',
    latitude: 10.4369,
    longitude: 77.5159,
    visitorInfo: 'Peaceful climb with panoramic views of Palani town and Sivagiri Hill.',
    nearbyAttractions: ['Dhandayuthapani Temple', 'Shanmuga River', 'Idumban Lake'],
  },
  {
    id: 'tp-varathamanathi-dam',
    name: 'Varathamanathi Dam',
    district: 'Palani',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Kothaimangalam_Wetland.jpg/960px-Kothaimangalam_Wetland.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Kothaimangalam_Wetland.jpg/960px-Kothaimangalam_Wetland.jpg',
    ],
    shortDescription:
      'Tranquil dam at the foothills of Kodaikanal along the Palani–Kodaikanal route.',
    fullDescription:
      'Varathamanathi Dam sits quietly on the outskirts of Palani amidst green hillslopes, serving as a refreshing stopover for travelers heading toward the Palani Hills.',
    address: 'Varathamanathi Dam, Palani, Dindigul District, Tamil Nadu',
    latitude: 10.3917,
    longitude: 77.5519,
    visitorInfo: 'Quiet picnic spot; limited commercial stalls nearby so carry essentials.',
    nearbyAttractions: ['Kuthiraiyar Falls View', 'Palani Hills Foothills'],
  },
  {
    id: 'tp-aliyar-dam',
    name: 'Aliyar Dam',
    district: 'Pollachi',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Aliyar_dam_reservoir.jpg/960px-Aliyar_dam_reservoir.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Aliyar_dam_reservoir.jpg/960px-Aliyar_dam_reservoir.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/POL9-1413_Gardens_of_Aliyar_dam_Coimbatore_district_Tamil_Nadu.jpg/960px-POL9-1413_Gardens_of_Aliyar_dam_Coimbatore_district_Tamil_Nadu.jpg',
    ],
    shortDescription:
      'Iconic reservoir at the Valparai foothills featuring gardens, aquarium & mountain views.',
    fullDescription:
      'Located along the Pollachi–Valparai highway, Aliyar Dam offers dramatic backdrops of the Anamalai hills, manicured parks, a mini aquarium, and boating.',
    address: 'Aliyar Nagar, Pollachi, Coimbatore District, Tamil Nadu',
    latitude: 10.4718,
    longitude: 76.9698,
    visitorInfo: 'Popular weekend destination; ideal gateway toward Monkey Falls and Valparai.',
    nearbyAttractions: ['Aliyar Park', 'Monkey Falls', 'Temple of Consciousness'],
  },
  {
    id: 'tp-monkey-falls',
    name: 'Monkey Falls',
    district: 'Pollachi',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/4/4e/Aliyar_Monkey_Falls.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/4/4e/Aliyar_Monkey_Falls.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Entrance_View_to_the_Monkey_Falls.JPG/960px-Entrance_View_to_the_Monkey_Falls.JPG',
    ],
    shortDescription:
      'Refreshing natural forest waterfall along the scenic Pollachi–Valparai ghat road.',
    fullDescription:
      'Surrounded by evergreen forest and rocky cliffs near Aliyar, Monkey Falls is one of Pollachi’s most loved natural waterfalls, especially vibrant during monsoon months.',
    address: 'Pollachi–Valparai Road, near Aliyar, Coimbatore District, Tamil Nadu',
    latitude: 10.4539,
    longitude: 76.9685,
    visitorInfo: 'Forest checkpoint managed area; avoid feeding monkeys and follow safety barriers.',
    nearbyAttractions: ['Aliyar Dam', 'Loam’s View Point', 'Valparai Ghat Road'],
  },
  {
    id: 'tp-topslip',
    name: 'Topslip',
    district: 'Pollachi',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Elephants_returning_at_dusk_at_the_Elephant_Camp_at_Topslip%2C_Tamil_Nadu%2C_India.JPG/960px-Elephants_returning_at_dusk_at_the_Elephant_Camp_at_Topslip%2C_Tamil_Nadu%2C_India.JPG',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Elephants_returning_at_dusk_at_the_Elephant_Camp_at_Topslip%2C_Tamil_Nadu%2C_India.JPG/960px-Elephants_returning_at_dusk_at_the_Elephant_Camp_at_Topslip%2C_Tamil_Nadu%2C_India.JPG',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Nilgiritragus_hylocrius_-_Anamalai_Tiger_Reserve.jpg/960px-Nilgiritragus_hylocrius_-_Anamalai_Tiger_Reserve.jpg',
    ],
    shortDescription:
      'Eco-tourism hub inside Anamalai Tiger Reserve known for safaris and canopy walks.',
    fullDescription:
      'Topslip is the premier forest tourism base of the Anamalai Tiger Reserve, famous for guided jungle safaris, bamboo forests, and rich wildlife biodiversity.',
    address: 'Topslip, Anamalai Tiger Reserve, Pollachi, Coimbatore District, Tamil Nadu',
    latitude: 10.4714,
    longitude: 76.8427,
    visitorInfo: 'Forest entry permit required at Sethumadai checkpost; carry valid ID.',
    nearbyAttractions: ['Kozhikamuthi Elephant Camp', 'Parambikulam', 'Sethumadai'],
  },
  {
    id: 'tp-anamalai-tiger-reserve',
    name: 'Anamalai Tiger Reserve',
    district: 'Pollachi',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Nilgiritragus_hylocrius_-_Anamalai_Tiger_Reserve.jpg/960px-Nilgiritragus_hylocrius_-_Anamalai_Tiger_Reserve.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Nilgiritragus_hylocrius_-_Anamalai_Tiger_Reserve.jpg/960px-Nilgiritragus_hylocrius_-_Anamalai_Tiger_Reserve.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Female_Sambar_Rusa_unicolor_Anamalai_Tiger_Reserve%2C_Tamil_Nadu%2C_India_DSCN9187.jpg/960px-Female_Sambar_Rusa_unicolor_Anamalai_Tiger_Reserve%2C_Tamil_Nadu%2C_India_DSCN9187.jpg',
    ],
    shortDescription:
      'Protected Western Ghats sanctuary home to elephants, gaurs, hornbills & tigers.',
    fullDescription:
      'Spanning the Anamalai hills south of the Palghat Gap, this biodiverse reserve protects tropical wet evergreen forests, shola grasslands, and endemic wildlife.',
    address: 'Anamalai Tiger Reserve, Pollachi Division, Coimbatore District, Tamil Nadu',
    latitude: 10.4221,
    longitude: 76.8794,
    visitorInfo: 'Eco-tourism zones open with Tamil Nadu Forest Department permission.',
    nearbyAttractions: ['Topslip', 'Valparai Grass Hills', 'Sethumadai'],
  },
  {
    id: 'tp-masani-amman-temple',
    name: 'Masani Amman Temple',
    district: 'Pollachi',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Entrance_to_Masani_Amman_temple.jpg/960px-Entrance_to_Masani_Amman_temple.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Entrance_to_Masani_Amman_temple.jpg/960px-Entrance_to_Masani_Amman_temple.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Inside_of_Masani_Amman_temple.jpg/960px-Inside_of_Masani_Amman_temple.jpg',
    ],
    shortDescription:
      'Revered temple at Anaimalai near Pollachi known for its reclining deity of justice.',
    fullDescription:
      'Situated at the confluence of the Aliyar and Uppar rivers in Anaimalai, Arulmigu Masani Amman Temple is one of the most celebrated Shakti shrines in the Kongu region.',
    address: 'Anaimalai, Pollachi, Coimbatore District, Tamil Nadu',
    latitude: 10.5818,
    longitude: 76.9355,
    visitorInfo: 'Accessible via Anaimalai town; modest dress code observed.',
    nearbyAttractions: ['Aliyar River Confluence', 'Sethumadai Road', 'Topslip Route'],
  },
  {
    id: 'tp-pollachi-coconut',
    name: 'Pollachi Coconut Groves',
    district: 'Pollachi',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Coconut_groove.jpg/960px-Coconut_groove.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Coconut_groove.jpg/960px-Coconut_groove.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Lush_Green_Pollachi.jpg/960px-Lush_Green_Pollachi.jpg',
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

let tableReady = false;
let tablePromise: Promise<void> | null = null;

export async function ensureTouristTable(): Promise<void> {
  if (tableReady) return;
  if (tablePromise) return tablePromise;

  tablePromise = (async () => {
    const check = await prisma
      .$queryRawUnsafe<{ cnt: number }[]>(
        `SELECT COUNT(*)::int AS "cnt"
         FROM information_schema.columns
         WHERE table_schema = 'public'
           AND (
             (table_name = 'AppTouristPlace' AND column_name = 'profileImage')
             OR (table_name = 'AppTouristLocation' AND column_name = 'id')
           )`
      )
      .catch(() => [{ cnt: 0 }]);

    if ((check[0]?.cnt ?? 0) >= 2) {
      const hasRows = await prisma
        .$queryRawUnsafe<{ cnt: number }[]>(`SELECT COUNT(*)::int AS "cnt" FROM "AppTouristPlace"`)
        .catch(() => [{ cnt: 0 }]);
      if ((hasRows[0]?.cnt ?? 0) > 0) {
        tableReady = true;
        return;
      }
    }

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppTouristPlace" (
        "id" TEXT PRIMARY KEY,
        "name" TEXT NOT NULL,
        "district" TEXT NOT NULL,
        "imageUrl" TEXT NOT NULL,
        "galleryImagesJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "shortDescription" TEXT NOT NULL,
        "fullDescription" TEXT,
        "address" TEXT NOT NULL,
        "latitude" DOUBLE PRECISION NOT NULL,
        "longitude" DOUBLE PRECISION NOT NULL,
        "visitorInfo" TEXT,
        "nearbyAttractionsJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "AppTouristPlace_district_idx" ON "AppTouristPlace" ("district");
    `);
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "AppTouristPlace" ADD COLUMN IF NOT EXISTS "profileImage" TEXT;
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppTouristLocation" (
        "id" TEXT PRIMARY KEY,
        "name" TEXT NOT NULL,
        "coverImage" TEXT NOT NULL,
        "shortDescription" TEXT NOT NULL,
        "updatedByUserId" UUID,
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    for (const loc of DEFAULT_TOURIST_LOCATIONS) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO "AppTouristLocation" ("id", "name", "coverImage", "shortDescription")
         VALUES ($1, $2, $3, $4)
         ON CONFLICT ("id") DO NOTHING`,
        loc.id,
        loc.name,
        loc.coverImage,
        loc.shortDescription
      );
    }

    for (const place of SEED_TOURIST_PLACES) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO "AppTouristPlace" (
          "id", "name", "district", "imageUrl", "galleryImagesJson",
          "shortDescription", "fullDescription", "address",
          "latitude", "longitude", "visitorInfo", "nearbyAttractionsJson"
        ) VALUES (
          $1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, $10, $11, $12::jsonb
        ) ON CONFLICT ("id") DO UPDATE SET
          "imageUrl" = EXCLUDED."imageUrl",
          "galleryImagesJson" = EXCLUDED."galleryImagesJson",
          "updatedAt" = NOW()
          WHERE "AppTouristPlace"."imageUrl" LIKE '%images.unsplash.com%'`,
        place.id,
        place.name,
        place.district,
        place.imageUrl,
        JSON.stringify(place.galleryImages),
        place.shortDescription,
        place.fullDescription,
        place.address,
        place.latitude,
        place.longitude,
        place.visitorInfo,
        JSON.stringify(place.nearbyAttractions)
      );
    }

    tableReady = true;
  })().finally(() => {
    tablePromise = null;
  });

  return tablePromise;
}

export async function listTouristLocations() {
  await ensureTouristTable();
  const [rows, locRows] = await Promise.all([
    prisma.$queryRawUnsafe<{ district: string; placeCount: number }[]>(
      `SELECT "district", COUNT(*)::int AS "placeCount"
       FROM "AppTouristPlace"
       WHERE "isActive" = TRUE
       GROUP BY "district"
       ORDER BY "district" ASC`
    ),
    prisma.$queryRawUnsafe<
      { id: string; name: string; coverImage: string; shortDescription: string }[]
    >(
      `SELECT "id", "name", "coverImage", "shortDescription" FROM "AppTouristLocation"`
    ),
  ]);
  const countMap = new Map(rows.map((r) => [r.district.toLowerCase(), r.placeCount]));
  const locMap = new Map(locRows.map((l) => [l.id, l]));
  return DEFAULT_TOURIST_LOCATIONS.map((loc) => {
    const custom = locMap.get(loc.id);
    return {
      id: loc.id,
      name: custom?.name || loc.name,
      coverImage: custom?.coverImage || loc.coverImage,
      shortDescription: custom?.shortDescription || loc.shortDescription,
      placeCount: countMap.get(loc.name.toLowerCase()) ?? 0,
    };
  });
}

export async function updateTouristLocationCover(
  locationId: string,
  coverImage: string,
  userId?: string
) {
  await ensureTouristTable();
  const matched = DEFAULT_TOURIST_LOCATIONS.find(
    (l) => l.id === locationId || l.name.toLowerCase() === locationId.toLowerCase()
  );
  if (!matched) {
    throw new AppError(404, 'Tourist location not found.', 'NOT_FOUND');
  }
  await prisma.$executeRawUnsafe(
    `UPDATE "AppTouristLocation"
     SET "coverImage" = $2, "updatedByUserId" = $3::uuid, "updatedAt" = NOW()
     WHERE "id" = $1`,
    matched.id,
    coverImage.trim(),
    userId || null
  );
  const all = await listTouristLocations();
  return all.find((l) => l.id === matched.id)!;
}

export async function updateTouristPlaceMedia(
  placeId: string,
  input: { imageUrl?: string; profileImage?: string; galleryImages?: string[] }
) {
  await ensureTouristTable();
  const existing = await getTouristPlaceById(placeId);
  const nextImg = input.imageUrl?.trim() || existing.imageUrl;
  const nextProfileImg =
    input.profileImage !== undefined
      ? input.profileImage.trim() || null
      : existing.profileImage ?? null;
  const nextGallery = Array.isArray(input.galleryImages)
    ? input.galleryImages.map((u) => u.trim()).filter(Boolean)
    : existing.galleryImages;

  await prisma.$executeRawUnsafe(
    `UPDATE "AppTouristPlace"
     SET "imageUrl" = $2, "profileImage" = $3, "galleryImagesJson" = $4::jsonb, "updatedAt" = NOW()
     WHERE "id" = $1`,
    existing.id,
    nextImg,
    nextProfileImg,
    JSON.stringify(nextGallery.length > 0 ? nextGallery : [nextImg])
  );
  return getTouristPlaceById(existing.id);
}

export async function listTouristPlaces(district?: string): Promise<TouristPlaceRecord[]> {
  await ensureTouristTable();
  const trimmed = String(district || '').trim();

  const rows = trimmed
    ? await prisma.$queryRawUnsafe<
        Array<{
          id: string;
          name: string;
          district: string;
          imageUrl: string;
          profileImage: string | null;
          galleryImagesJson: unknown;
          shortDescription: string;
          fullDescription: string | null;
          address: string;
          latitude: number;
          longitude: number;
          visitorInfo: string | null;
          nearbyAttractionsJson: unknown;
          isActive: boolean;
        }>
      >(
        `SELECT "id", "name", "district", "imageUrl", "profileImage", "galleryImagesJson",
                "shortDescription", "fullDescription", "address",
                "latitude", "longitude", "visitorInfo", "nearbyAttractionsJson", "isActive"
         FROM "AppTouristPlace"
         WHERE "isActive" = TRUE AND LOWER("district") = LOWER($1)
         ORDER BY "name" ASC`,
        trimmed
      )
    : await prisma.$queryRawUnsafe<
        Array<{
          id: string;
          name: string;
          district: string;
          imageUrl: string;
          profileImage: string | null;
          galleryImagesJson: unknown;
          shortDescription: string;
          fullDescription: string | null;
          address: string;
          latitude: number;
          longitude: number;
          visitorInfo: string | null;
          nearbyAttractionsJson: unknown;
          isActive: boolean;
        }>
      >(
        `SELECT "id", "name", "district", "imageUrl", "profileImage", "galleryImagesJson",
                "shortDescription", "fullDescription", "address",
                "latitude", "longitude", "visitorInfo", "nearbyAttractionsJson", "isActive"
         FROM "AppTouristPlace"
         WHERE "isActive" = TRUE
         ORDER BY "district" ASC, "name" ASC`
      );

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    district: row.district,
    imageUrl: row.imageUrl,
    profileImage: row.profileImage ?? null,
    galleryImages: Array.isArray(row.galleryImagesJson)
      ? (row.galleryImagesJson as string[])
      : [],
    shortDescription: row.shortDescription,
    fullDescription: row.fullDescription,
    address: row.address,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    visitorInfo: row.visitorInfo,
    nearbyAttractions: Array.isArray(row.nearbyAttractionsJson)
      ? (row.nearbyAttractionsJson as string[])
      : [],
    isActive: row.isActive,
  }));
}

export async function getTouristPlaceById(id: string): Promise<TouristPlaceRecord> {
  await ensureTouristTable();
  const rows = await prisma.$queryRawUnsafe<
    Array<{
      id: string;
      name: string;
      district: string;
      imageUrl: string;
      profileImage: string | null;
      galleryImagesJson: unknown;
      shortDescription: string;
      fullDescription: string | null;
      address: string;
      latitude: number;
      longitude: number;
      visitorInfo: string | null;
      nearbyAttractionsJson: unknown;
      isActive: boolean;
    }>
  >(
    `SELECT "id", "name", "district", "imageUrl", "profileImage", "galleryImagesJson",
            "shortDescription", "fullDescription", "address",
            "latitude", "longitude", "visitorInfo", "nearbyAttractionsJson", "isActive"
     FROM "AppTouristPlace"
     WHERE "id" = $1
     LIMIT 1`,
    id
  );

  const row = rows[0];
  if (!row) {
    throw new AppError(404, 'Tourist place not found.', 'NOT_FOUND');
  }

  return {
    id: row.id,
    name: row.name,
    district: row.district,
    imageUrl: row.imageUrl,
    profileImage: row.profileImage ?? null,
    galleryImages: Array.isArray(row.galleryImagesJson)
      ? (row.galleryImagesJson as string[])
      : [],
    shortDescription: row.shortDescription,
    fullDescription: row.fullDescription,
    address: row.address,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    visitorInfo: row.visitorInfo,
    nearbyAttractions: Array.isArray(row.nearbyAttractionsJson)
      ? (row.nearbyAttractionsJson as string[])
      : [],
    isActive: row.isActive,
  };
}

export async function upsertTouristPlace(input: {
  id: string;
  name: string;
  district: string;
  imageUrl: string;
  galleryImages?: string[];
  shortDescription: string;
  fullDescription?: string | null;
  address: string;
  latitude: number;
  longitude: number;
  visitorInfo?: string | null;
  nearbyAttractions?: string[];
  isActive?: boolean;
}) {
  await ensureTouristTable();
  await prisma.$executeRawUnsafe(
    `INSERT INTO "AppTouristPlace" (
      "id", "name", "district", "imageUrl", "galleryImagesJson",
      "shortDescription", "fullDescription", "address",
      "latitude", "longitude", "visitorInfo", "nearbyAttractionsJson", "isActive"
    ) VALUES (
      $1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, $10, $11, $12::jsonb, $13
    )
    ON CONFLICT ("id") DO UPDATE SET
      "name" = EXCLUDED."name",
      "district" = EXCLUDED."district",
      "imageUrl" = EXCLUDED."imageUrl",
      "galleryImagesJson" = EXCLUDED."galleryImagesJson",
      "shortDescription" = EXCLUDED."shortDescription",
      "fullDescription" = EXCLUDED."fullDescription",
      "address" = EXCLUDED."address",
      "latitude" = EXCLUDED."latitude",
      "longitude" = EXCLUDED."longitude",
      "visitorInfo" = EXCLUDED."visitorInfo",
      "nearbyAttractionsJson" = EXCLUDED."nearbyAttractionsJson",
      "isActive" = EXCLUDED."isActive",
      "updatedAt" = NOW()`,
    input.id,
    input.name,
    input.district,
    input.imageUrl,
    JSON.stringify(input.galleryImages ?? [input.imageUrl]),
    input.shortDescription,
    input.fullDescription ?? null,
    input.address,
    input.latitude,
    input.longitude,
    input.visitorInfo ?? null,
    JSON.stringify(input.nearbyAttractions ?? []),
    input.isActive ?? true
  );

  return getTouristPlaceById(input.id);
}
