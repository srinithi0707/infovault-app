export interface SeedDistrictWithTowns {
  name: string;
  towns: { name: string; latitude: number; longitude: number }[];
}

export const TAMIL_NADU_38_DISTRICTS: SeedDistrictWithTowns[] = [
  { name: 'Ariyalur', towns: [{ name: 'Ariyalur', latitude: 11.1401, longitude: 79.0786 }, { name: 'Jayankondam', latitude: 11.2141, longitude: 79.3578 }] },
  { name: 'Chengalpattu', towns: [{ name: 'Chengalpattu', latitude: 12.6921, longitude: 79.9765 }, { name: 'Tambaram', latitude: 12.9249, longitude: 80.1000 }, { name: 'Mahabalipuram', latitude: 12.6208, longitude: 80.1945 }] },
  { name: 'Chennai', towns: [{ name: 'Chennai Central', latitude: 13.0827, longitude: 80.2707 }, { name: 'T. Nagar', latitude: 13.0418, longitude: 80.2341 }, { name: 'Adyar', latitude: 13.0012, longitude: 80.2565 }, { name: 'Velachery', latitude: 12.9756, longitude: 80.2207 }, { name: 'Anna Nagar', latitude: 13.0850, longitude: 80.2101 }] },
  { name: 'Coimbatore', towns: [{ name: 'Coimbatore', latitude: 11.0168, longitude: 76.9558 }, { name: 'Pollachi', latitude: 10.6588, longitude: 77.0087 }, { name: 'Mettupalayam', latitude: 11.2990, longitude: 76.9350 }, { name: 'Valparai', latitude: 10.3269, longitude: 76.9512 }, { name: 'Sulur', latitude: 11.0282, longitude: 77.1251 }] },
  { name: 'Cuddalore', towns: [{ name: 'Cuddalore', latitude: 11.7480, longitude: 79.7714 }, { name: 'Chidambaram', latitude: 11.3992, longitude: 79.6914 }, { name: 'Neyveli', latitude: 11.6134, longitude: 79.4833 }] },
  { name: 'Dharmapuri', towns: [{ name: 'Dharmapuri', latitude: 12.1211, longitude: 78.1582 }, { name: 'Harur', latitude: 12.0546, longitude: 78.4811 }] },
  { name: 'Dindigul', towns: [{ name: 'Dindigul', latitude: 10.3624, longitude: 77.9695 }, { name: 'Palani', latitude: 10.4500, longitude: 77.5161 }, { name: 'Kodaikanal', latitude: 10.2381, longitude: 77.4892 }] },
  { name: 'Erode', towns: [{ name: 'Erode', latitude: 11.3410, longitude: 77.7172 }, { name: 'Gobichettipalayam', latitude: 11.4547, longitude: 77.4362 }, { name: 'Bhavani', latitude: 11.4480, longitude: 77.6844 }] },
  { name: 'Kallakurichi', towns: [{ name: 'Kallakurichi', latitude: 11.7384, longitude: 78.9639 }, { name: 'Ulundurpet', latitude: 11.6912, longitude: 79.2917 }] },
  { name: 'Kancheepuram', towns: [{ name: 'Kancheepuram', latitude: 12.8342, longitude: 79.7036 }, { name: 'Sriperumbudur', latitude: 12.9675, longitude: 79.9419 }] },
  { name: 'Kanniyakumari', towns: [{ name: 'Nagercoil', latitude: 8.1833, longitude: 77.4119 }, { name: 'Kanniyakumari', latitude: 8.0883, longitude: 77.5385 }, { name: 'Marthandam', latitude: 8.3084, longitude: 77.2248 }] },
  { name: 'Karur', towns: [{ name: 'Karur', latitude: 10.9601, longitude: 78.0766 }, { name: 'Kulithalai', latitude: 10.9333, longitude: 78.4167 }] },
  { name: 'Krishnagiri', towns: [{ name: 'Krishnagiri', latitude: 12.5186, longitude: 78.2137 }, { name: 'Hosur', latitude: 12.7409, longitude: 77.8253 }] },
  { name: 'Madurai', towns: [{ name: 'Madurai', latitude: 9.9252, longitude: 78.1198 }, { name: 'Melur', latitude: 10.0315, longitude: 78.3389 }, { name: 'Thirumangalam', latitude: 9.8211, longitude: 77.9885 }] },
  { name: 'Mayiladuthurai', towns: [{ name: 'Mayiladuthurai', latitude: 11.1018, longitude: 79.6520 }, { name: 'Sirkazhi', latitude: 11.2400, longitude: 79.7347 }] },
  { name: 'Nagapattinam', towns: [{ name: 'Nagapattinam', latitude: 10.7672, longitude: 79.8449 }, { name: 'Vedaranyam', latitude: 10.3752, longitude: 79.8505 }] },
  { name: 'Namakkal', towns: [{ name: 'Namakkal', latitude: 11.2189, longitude: 78.1674 }, { name: 'Tiruchengode', latitude: 11.3788, longitude: 77.8938 }, { name: 'Rasipuram', latitude: 11.4631, longitude: 78.1869 }] },
  { name: 'Nilgiris', towns: [{ name: 'Ooty (Udhagamandalam)', latitude: 11.4102, longitude: 76.6950 }, { name: 'Coonoor', latitude: 11.3530, longitude: 76.7959 }, { name: 'Gudalur', latitude: 11.5030, longitude: 76.4917 }] },
  { name: 'Perambalur', towns: [{ name: 'Perambalur', latitude: 11.2342, longitude: 78.8807 }] },
  { name: 'Pudukkottai', towns: [{ name: 'Pudukkottai', latitude: 10.3797, longitude: 78.8208 }, { name: 'Aranthangi', latitude: 10.1723, longitude: 78.9949 }] },
  { name: 'Ramanathapuram', towns: [{ name: 'Ramanathapuram', latitude: 9.3639, longitude: 78.8395 }, { name: 'Rameswaram', latitude: 9.2876, longitude: 79.3129 }] },
  { name: 'Ranipet', towns: [{ name: 'Ranipet', latitude: 12.9277, longitude: 79.3193 }, { name: 'Arakkonam', latitude: 13.0844, longitude: 79.6704 }] },
  { name: 'Salem', towns: [{ name: 'Salem', latitude: 11.6643, longitude: 78.1460 }, { name: 'Mettur', latitude: 11.7863, longitude: 77.8008 }, { name: 'Attur', latitude: 11.5944, longitude: 78.6003 }] },
  { name: 'Sivaganga', towns: [{ name: 'Sivaganga', latitude: 9.8433, longitude: 78.4809 }, { name: 'Karaikudi', latitude: 10.0735, longitude: 78.7732 }] },
  { name: 'Tenkasi', towns: [{ name: 'Tenkasi', latitude: 8.9594, longitude: 77.3161 }, { name: 'Sankarankovil', latitude: 9.1704, longitude: 77.5418 }] },
  { name: 'Thanjavur', towns: [{ name: 'Thanjavur', latitude: 10.7870, longitude: 79.1378 }, { name: 'Kumbakonam', latitude: 10.9617, longitude: 79.3881 }, { name: 'Pattukkottai', latitude: 10.4275, longitude: 79.3189 }] },
  { name: 'Theni', towns: [{ name: 'Theni', latitude: 10.0104, longitude: 77.4768 }, { name: 'Bodinayakanur', latitude: 10.0101, longitude: 77.3490 }] },
  { name: 'Thoothukudi', towns: [{ name: 'Thoothukudi', latitude: 8.7642, longitude: 78.1348 }, { name: 'Kovilpatti', latitude: 9.1726, longitude: 77.8698 }, { name: 'Tiruchendur', latitude: 8.4961, longitude: 78.1200 }] },
  { name: 'Tiruchirappalli', towns: [{ name: 'Tiruchirappalli', latitude: 10.7905, longitude: 78.7047 }, { name: 'Srirangam', latitude: 10.8626, longitude: 78.6932 }, { name: 'Manapparai', latitude: 10.6075, longitude: 78.4239 }] },
  { name: 'Tirunelveli', towns: [{ name: 'Tirunelveli', latitude: 8.7139, longitude: 77.7567 }, { name: 'Palayamkottai', latitude: 8.7204, longitude: 77.7347 }, { name: 'Ambasamudram', latitude: 8.7082, longitude: 77.4547 }] },
  { name: 'Tirupathur', towns: [{ name: 'Tirupathur', latitude: 12.4964, longitude: 78.5733 }, { name: 'Vaniyambadi', latitude: 12.6819, longitude: 78.6177 }, { name: 'Ambur', latitude: 12.7900, longitude: 78.7167 }] },
  { name: 'Tiruppur', towns: [{ name: 'Tiruppur', latitude: 11.1085, longitude: 77.3411 }, { name: 'Udumalpet', latitude: 10.5881, longitude: 77.2478 }, { name: 'Avinashi', latitude: 11.1924, longitude: 77.2686 }, { name: 'Palladam', latitude: 10.9912, longitude: 77.2862 }, { name: 'Dharapuram', latitude: 10.7383, longitude: 77.5321 }] },
  { name: 'Tiruvallur', towns: [{ name: 'Tiruvallur', latitude: 13.1438, longitude: 79.9089 }, { name: 'Avadi', latitude: 13.1067, longitude: 80.0970 }, { name: 'Ambattur', latitude: 13.1143, longitude: 80.1548 }] },
  { name: 'Tiruvannamalai', towns: [{ name: 'Tiruvannamalai', latitude: 12.2253, longitude: 79.0747 }, { name: 'Arani', latitude: 12.6708, longitude: 79.2856 }] },
  { name: 'Tiruvarur', towns: [{ name: 'Tiruvarur', latitude: 10.7726, longitude: 79.6368 }, { name: 'Mannargudi', latitude: 10.6649, longitude: 79.4508 }] },
  { name: 'Vellore', towns: [{ name: 'Vellore', latitude: 12.9165, longitude: 79.1325 }, { name: 'Katpadi', latitude: 12.9698, longitude: 79.1452 }, { name: 'Gudiyatham', latitude: 12.9445, longitude: 78.8726 }] },
  { name: 'Viluppuram', towns: [{ name: 'Viluppuram', latitude: 11.9401, longitude: 79.4861 }, { name: 'Tindivanam', latitude: 12.2302, longitude: 79.6503 }] },
  { name: 'Virudhunagar', towns: [{ name: 'Virudhunagar', latitude: 9.5680, longitude: 77.9624 }, { name: 'Sivakasi', latitude: 9.4533, longitude: 77.8024 }, { name: 'Rajapalayam', latitude: 9.4515, longitude: 77.5535 }] },
];

export const DEFAULT_EMERGENCY_CATEGORIES = [
  { name: 'Hospital', icon: 'hospital' },
  { name: 'Ambulance', icon: 'ambulance' },
  { name: 'Police Station', icon: 'shield-alert' },
  { name: 'Fire and Rescue', icon: 'flame' },
  { name: 'Emergency Medical Services', icon: 'heart-pulse' },
  { name: 'Blood Banks', icon: 'droplets' },
];

export interface SeedStateEntry {
  code: string;
  name: string;
  districts: { name: string; towns: string[] }[];
}

export const INDIA_STATES_AND_UTS: SeedStateEntry[] = [
  {
    code: 'AP',
    name: 'Andhra Pradesh',
    districts: [
      { name: 'Visakhapatnam', towns: ['Visakhapatnam', 'Anakapalle', 'Bheemunipatnam'] },
      { name: 'Vijayawada (NTR)', towns: ['Vijayawada', 'Nandigama', 'Jaggayyapeta'] },
      { name: 'Guntur', towns: ['Guntur', 'Tenali', 'Mangalagiri'] },
      { name: 'Tirupati', towns: ['Tirupati', 'Srikalahasti', 'Gudur'] },
    ],
  },
  {
    code: 'AR',
    name: 'Arunachal Pradesh',
    districts: [{ name: 'Itanagar Capital Complex', towns: ['Itanagar', 'Naharlagun'] }],
  },
  {
    code: 'AS',
    name: 'Assam',
    districts: [
      { name: 'Kamrup Metropolitan', towns: ['Guwahati', 'Dispur'] },
      { name: 'Dibrugarh', towns: ['Dibrugarh', 'Naharkatiya'] },
    ],
  },
  {
    code: 'BR',
    name: 'Bihar',
    districts: [
      { name: 'Patna', towns: ['Patna', 'Danapur', 'Bihta'] },
      { name: 'Gaya', towns: ['Gaya', 'Bodh Gaya'] },
    ],
  },
  {
    code: 'CG',
    name: 'Chhattisgarh',
    districts: [{ name: 'Raipur', towns: ['Raipur', 'Naya Raipur'] }],
  },
  {
    code: 'DL',
    name: 'Delhi',
    districts: [
      { name: 'New Delhi', towns: ['Connaught Place', 'Chanakyapuri', 'Parliament Street'] },
      { name: 'South Delhi', towns: ['Hauz Khas', 'Saket', 'Greater Kailash'] },
    ],
  },
  {
    code: 'GA',
    name: 'Goa',
    districts: [
      { name: 'North Goa', towns: ['Panaji', 'Mapusa', 'Calangute'] },
      { name: 'South Goa', towns: ['Margao', 'Vasco da Gama'] },
    ],
  },
  {
    code: 'GJ',
    name: 'Gujarat',
    districts: [
      { name: 'Ahmedabad', towns: ['Ahmedabad', 'Sanand', 'Dholka'] },
      { name: 'Surat', towns: ['Surat', 'Bardoli', 'Navsari'] },
      { name: 'Vadodara', towns: ['Vadodara', 'Karjan'] },
    ],
  },
  {
    code: 'HR',
    name: 'Haryana',
    districts: [
      { name: 'Gurugram', towns: ['Gurugram', 'Sohna', 'Manesar'] },
      { name: 'Faridabad', towns: ['Faridabad', 'Ballabhgarh'] },
    ],
  },
  {
    code: 'HP',
    name: 'Himachal Pradesh',
    districts: [{ name: 'Shimla', towns: ['Shimla', 'Solan', 'Kufri'] }],
  },
  {
    code: 'JH',
    name: 'Jharkhand',
    districts: [{ name: 'Ranchi', towns: ['Ranchi', 'Bundu'] }],
  },
  {
    code: 'KA',
    name: 'Karnataka',
    districts: [
      { name: 'Bengaluru Urban', towns: ['Bengaluru', 'Yelahanka', 'Whitefield', 'Electronic City'] },
      { name: 'Mysuru', towns: ['Mysuru', 'Nanjangud', 'Hunsur'] },
      { name: 'Dakshina Kannada', towns: ['Mangaluru', 'Puttur', 'Bantwal'] },
      { name: 'Hubballi-Dharwad', towns: ['Hubballi', 'Dharwad'] },
    ],
  },
  {
    code: 'KL',
    name: 'Kerala',
    districts: [
      { name: 'Ernakulam', towns: ['Kochi', 'Aluva', 'Muvattupuzha'] },
      { name: 'Thiruvananthapuram', towns: ['Thiruvananthapuram', 'Neyyattinkara', 'Attingal'] },
      { name: 'Kozhikode', towns: ['Kozhikode', 'Vadakara', 'Koyilandy'] },
      { name: 'Palakkad', towns: ['Palakkad', 'Ottapalam', 'Chittur'] },
      { name: 'Thrissur', towns: ['Thrissur', 'Guruvayur', 'Chalakudy'] },
    ],
  },
  {
    code: 'MP',
    name: 'Madhya Pradesh',
    districts: [
      { name: 'Indore', towns: ['Indore', 'Mhow'] },
      { name: 'Bhopal', towns: ['Bhopal', 'Berasia'] },
    ],
  },
  {
    code: 'MH',
    name: 'Maharashtra',
    districts: [
      { name: 'Mumbai', towns: ['Mumbai', 'Andheri', 'Bandra', 'Dadar'] },
      { name: 'Pune', towns: ['Pune', 'Pimpri-Chinchwad', 'Baramati'] },
      { name: 'Nagpur', towns: ['Nagpur', 'Kamptee'] },
    ],
  },
  {
    code: 'MN',
    name: 'Manipur',
    districts: [{ name: 'Imphal West', towns: ['Imphal'] }],
  },
  {
    code: 'ML',
    name: 'Meghalaya',
    districts: [{ name: 'East Khasi Hills', towns: ['Shillong'] }],
  },
  {
    code: 'MZ',
    name: 'Mizoram',
    districts: [{ name: 'Aizawl', towns: ['Aizawl'] }],
  },
  {
    code: 'NL',
    name: 'Nagaland',
    districts: [{ name: 'Kohima', towns: ['Kohima'] }],
  },
  {
    code: 'OD',
    name: 'Odisha',
    districts: [
      { name: 'Khordha', towns: ['Bhubaneswar', 'Khordha'] },
      { name: 'Cuttack', towns: ['Cuttack'] },
    ],
  },
  {
    code: 'PY',
    name: 'Puducherry',
    districts: [
      { name: 'Puducherry', towns: ['Puducherry', 'Oulgaret', 'Villianur'] },
      { name: 'Karaikal', towns: ['Karaikal'] },
    ],
  },
  {
    code: 'PB',
    name: 'Punjab',
    districts: [
      { name: 'Ludhiana', towns: ['Ludhiana', 'Khanna'] },
      { name: 'Amritsar', towns: ['Amritsar'] },
    ],
  },
  {
    code: 'RJ',
    name: 'Rajasthan',
    districts: [
      { name: 'Jaipur', towns: ['Jaipur', 'Amber', 'Sanganer'] },
      { name: 'Udaipur', towns: ['Udaipur'] },
    ],
  },
  {
    code: 'SK',
    name: 'Sikkim',
    districts: [{ name: 'Gangtok', towns: ['Gangtok'] }],
  },
  {
    code: 'TS',
    name: 'Telangana',
    districts: [
      { name: 'Hyderabad', towns: ['Hyderabad', 'Secunderabad', 'Madhapur', 'Gachibowli'] },
      { name: 'Warangal', towns: ['Warangal', 'Hanamkonda'] },
    ],
  },
  {
    code: 'TR',
    name: 'Tripura',
    districts: [{ name: 'West Tripura', towns: ['Agartala'] }],
  },
  {
    code: 'UP',
    name: 'Uttar Pradesh',
    districts: [
      { name: 'Lucknow', towns: ['Lucknow', 'Gomti Nagar'] },
      { name: 'Gautam Buddha Nagar', towns: ['Noida', 'Greater Noida'] },
      { name: 'Varanasi', towns: ['Varanasi'] },
    ],
  },
  {
    code: 'UK',
    name: 'Uttarakhand',
    districts: [{ name: 'Dehradun', towns: ['Dehradun', 'Rishikesh', 'Mussoorie'] }],
  },
  {
    code: 'WB',
    name: 'West Bengal',
    districts: [
      { name: 'Kolkata', towns: ['Kolkata', 'Salt Lake', 'Howrah'] },
      { name: 'Darjeeling', towns: ['Darjeeling', 'Siliguri'] },
    ],
  },
  {
    code: 'CH',
    name: 'Chandigarh',
    districts: [{ name: 'Chandigarh', towns: ['Chandigarh', 'Manimajra'] }],
  },
  {
    code: 'JK',
    name: 'Jammu and Kashmir',
    districts: [
      { name: 'Srinagar', towns: ['Srinagar'] },
      { name: 'Jammu', towns: ['Jammu'] },
    ],
  },
  {
    code: 'LA',
    name: 'Ladakh',
    districts: [{ name: 'Leh', towns: ['Leh'] }],
  },
  {
    code: 'AN',
    name: 'Andaman and Nicobar Islands',
    districts: [{ name: 'South Andaman', towns: ['Port Blair'] }],
  },
  {
    code: 'DN',
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    districts: [{ name: 'Daman', towns: ['Daman', 'Silvassa'] }],
  },
  {
    code: 'LD',
    name: 'Lakshadweep',
    districts: [{ name: 'Lakshadweep', towns: ['Kavaratti'] }],
  },
];

export const KNOWN_TOWN_PINCODES: Record<string, string[]> = {
  udumalpet: ['642126'],
  tiruppur: ['641601', '641602', '641603', '641604'],
  avinashi: ['641654'],
  palladam: ['641664'],
  dharapuram: ['638656'],
  coimbatore: ['641001', '641002', '641004', '641012', '641018'],
  pollachi: ['642001'],
  mettupalayam: ['641301'],
  valparai: ['642127'],
  sulur: ['641402'],
  'chennai central': ['600001', '600003'],
  't. nagar': ['600017'],
  adyar: ['600020'],
  velachery: ['600042'],
  'anna nagar': ['600040'],
  madurai: ['625001', '625002', '625016'],
  salem: ['636001', '636004', '636007'],
  erode: ['638001', '638003', '638011'],
  tiruchirappalli: ['620001', '620002', '620017'],
  tirunelveli: ['627001', '627002'],
  vellore: ['632001', '632004'],
  thanjavur: ['613001', '613007'],
  kumbakonam: ['612001'],
  hosur: ['635109'],
  nagercoil: ['629001'],
  thoothukudi: ['628001', '628002'],
  dindigul: ['624001'],
  palani: ['624601'],
  karur: ['639001'],
  namakkal: ['637001'],
  kancheepuram: ['631501'],
  tambaram: ['600045'],
  chengalpattu: ['603001'],
  bengaluru: ['560001', '560002', '560034'],
  kochi: ['682001', '682011'],
  hyderabad: ['500001', '500034', '500081'],
  mumbai: ['400001', '400050'],
  pune: ['411001', '411004'],
  puducherry: ['605001'],
};
