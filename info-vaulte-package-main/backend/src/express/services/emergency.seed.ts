import { prisma } from '../config/prisma';

const TN_DISTRICTS_WITH_AREAS: Record<string, string[]> = {
  Ariyalur: ['Ariyalur Town', 'Jayankondam', 'Sendurai', 'Udayarpalayam', 'Andimadam'],
  Chengalpattu: ['Chengalpattu Town', 'Tambaram', 'Pallavaram', 'Guduvanchery', 'Mahabalipuram', 'Madurantakam'],
  Chennai: ['Anna Nagar', 'T. Nagar', 'Adyar', 'Velachery', 'Guindy', 'Mylapore', 'Porur', 'Ambattur', 'Egmore', 'Perambur'],
  Coimbatore: ['Pollachi', 'RS Puram', 'Gandhipuram', 'Peelamedu', 'Mettupalayam', 'Singanallur', 'Ukkadam', 'Sulur', 'Valparai', 'Thudiyalur'],
  Cuddalore: ['Cuddalore Town', 'Chidambaram', 'Neyveli', 'Panruti', 'Vriddhachalam', 'Tittakudi'],
  Dharmapuri: ['Dharmapuri Town', 'Harur', 'Palacode', 'Pennagaram', 'Pappireddipatti'],
  Dindigul: ['Dindigul Town', 'Palani', 'Kodaikanal', 'Oddanchatram', 'Natham', 'Batlagundu'],
  Erode: ['Erode Town', 'Gobichettipalayam', 'Bhavani', 'Perundurai', 'Sathyamangalam', 'Modakkurichi'],
  Kallakurichi: ['Kallakurichi Town', 'Sankarapuram', 'Tirukoilur', 'Ulundurpet', 'Chinnasalem'],
  Kancheepuram: ['Kancheepuram Town', 'Sriperumbudur', 'Walajabad', 'Uthiramerur', 'Kundrathur'],
  Kanniyakumari: ['Nagercoil', 'Marthandam', 'Kanyakumari', 'Thuckalay', 'Colachel', 'Kuzhithurai'],
  Karur: ['Karur Town', 'Kulithalai', 'Aravakurichi', 'Krishnarayapuram', 'Pugalur'],
  Krishnagiri: ['Krishnagiri Town', 'Hosur', 'Denkanikottai', 'Pochampalli', 'Uthangarai'],
  Madurai: ['Anna Nagar', 'KK Nagar', 'Periyar', 'Thiruparankundram', 'Melur', 'Usilampatti', 'Thirumangalam'],
  Mayiladuthurai: ['Mayiladuthurai Town', 'Sirkazhi', 'Tharangambadi', 'Kuthalam'],
  Nagapattinam: ['Nagapattinam Town', 'Velankanni', 'Kilvelur', 'Vedaranyam'],
  Namakkal: ['Namakkal Town', 'Tiruchengode', 'Rasipuram', 'Paramathi Velur', 'Kolli Hills'],
  Nilgiris: ['Ooty (Udhagamandalam)', 'Coonoor', 'Kotagiri', 'Gudalur', 'Pandalur'],
  Perambalur: ['Perambalur Town', 'Kunnam', 'Veppanthattai', 'Alathur'],
  Pudukkottai: ['Pudukkottai Town', 'Aranthangi', 'Alangudi', 'Iluppur', 'Ponnamaravathi'],
  Ramanathapuram: ['Ramanathapuram Town', 'Paramakudi', 'Rameswaram', 'Mudukulathur', 'Kilakarai'],
  Ranipet: ['Ranipet Town', 'Arcot', 'Walajapet', 'Arakkonam', 'Sholinghur'],
  Salem: ['Salem Town', 'Mettur', 'Attur', 'Omalur', 'Sankari', 'Yercaud'],
  Sivaganga: ['Sivaganga Town', 'Karaikudi', 'Devakottai', 'Manamadurai', 'Tiruppuvanam'],
  Tenkasi: ['Tenkasi Town', 'Sankarankovil', 'Courtallam', 'Shencottai', 'Kadayanallur'],
  Thanjavur: ['Thanjavur Town', 'Kumbakonam', 'Pattukkottai', 'Orathanadu', 'Thiruvaiyaru'],
  Theni: ['Theni Town', 'Periyakulam', 'Bodinayakanur', 'Cumbum', 'Uthamapalayam'],
  Thoothukudi: ['Thoothukudi Town', 'Kovilpatti', 'Tiruchendur', 'Srivaikuntam', 'Ettayapuram'],
  Tiruchirappalli: ['Trichy Cantonment', 'Thillai Nagar', 'Srirangam', 'Manapparai', 'Lalgudi', 'Musiri'],
  Tirunelveli: ['Tirunelveli Town', 'Palayamkottai', 'Ambasamudram', 'Nanguneri', 'Valliyoor'],
  Tirupathur: ['Tirupathur Town', 'Vaniyambadi', 'Ambur', 'Natrampalli'],
  Tiruppur: ['Tiruppur Town', 'Avinashi', 'Palladam', 'Madathukulam', 'Udumalpet', 'Dharapuram', 'Kangeyam'],
  Tiruvallur: ['Tiruvallur Town', 'Avadi', 'Ambattur', 'Poonamallee', 'Ponneri', 'Gummidipoondi'],
  Tiruvannamalai: ['Tiruvannamalai Town', 'Arani', 'Polur', 'Cheyyar', 'Vandavasi'],
  Tiruvarur: ['Tiruvarur Town', 'Mannargudi', 'Nannilam', 'Thiruthuraipoondi'],
  Vellore: ['Vellore Town', 'Katpadi', 'Gudiyatham', 'Pernambut'],
  Viluppuram: ['Viluppuram Town', 'Tindivanam', 'Gingee', 'Vikravandi'],
  Virudhunagar: ['Virudhunagar Town', 'Sivakasi', 'Rajapalayam', 'Aruppukkottai', 'Srivilliputhur'],
};

const EMERGENCY_CATEGORIES = [
  { name: 'Ambulance Services', icon: 'ambulance' },
  { name: 'Hospitals', icon: 'hospital' },
  { name: 'Eye Hospitals', icon: 'eye' },
  { name: 'Dental Hospitals & Clinics', icon: 'smile' },
  { name: 'General Clinics', icon: 'stethoscope' },
  { name: 'Multi-Speciality Hospitals', icon: 'building-2' },
  { name: 'Blood Banks', icon: 'droplets' },
  { name: 'Medical Services', icon: 'heart-pulse' },
  { name: 'Pharmacy / Medical Shops', icon: 'pill' },
  { name: 'Police Stations', icon: 'shield' },
  { name: 'Fire Stations', icon: 'flame' },
  { name: 'Other Emergency Services', icon: 'siren' },
];

let seededEmergency = false;
let emergencySeedPromise: Promise<void> | null = null;

export async function ensureEmergencySeeded(): Promise<void> {
  if (seededEmergency) return;
  if (emergencySeedPromise) return emergencySeedPromise;

  emergencySeedPromise = (async () => {
    const [catCount, distCount, townCount] = await Promise.all([
      prisma.emergencyCategory.count(),
      prisma.district.count(),
      prisma.town.count(),
    ]);

    if (catCount >= 12 && distCount >= 38 && townCount >= 100) {
      seededEmergency = true;
      return;
    }

    const tnState = await prisma.state.upsert({
      where: { code: 'TN' },
      update: {},
      create: { name: 'Tamil Nadu', code: 'TN' },
    });

    for (const cat of EMERGENCY_CATEGORIES) {
      await prisma.emergencyCategory.upsert({
        where: { name: cat.name },
        update: { icon: cat.icon, status: 'ACTIVE' },
        create: { name: cat.name, icon: cat.icon, status: 'ACTIVE' },
      });
    }

    const districtEntries = Object.entries(TN_DISTRICTS_WITH_AREAS);
    await prisma.district.createMany({
      data: districtEntries.map(([name]) => ({
        stateId: tnState.id,
        name,
      })),
      skipDuplicates: true,
    });

    const allDistricts = await prisma.district.findMany({
      where: { stateId: tnState.id },
    });

    const townRows: { districtId: string; name: string }[] = [];
    for (const d of allDistricts) {
      const areas = TN_DISTRICTS_WITH_AREAS[d.name] || [];
      for (const area of areas) {
        townRows.push({ districtId: d.id, name: area });
      }
    }

    if (townRows.length > 0) {
      await prisma.town.createMany({
        data: townRows,
        skipDuplicates: true,
      });
    }

    seededEmergency = true;
  })().finally(() => {
    emergencySeedPromise = null;
  });

  return emergencySeedPromise;
}
