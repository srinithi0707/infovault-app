export interface EmergencyCategoryConfig {
  key: string;
  name: string;
  icon: string;
  subtitle: string;
  nameLabel: string;
  namePlaceholder: string;
  requireImage?: boolean;
  requireContactPerson?: boolean;
}

export interface EmergencyDynamicField {
  key: string;
  label: string;
  placeholder?: string;
  type: 'text' | 'multiline' | 'select' | 'multiselect';
  options?: string[];
  required?: boolean;
}

export const EMERGENCY_CATEGORY_CONFIGS: EmergencyCategoryConfig[] = [
  {
    key: 'ambulance-services',
    name: 'Ambulance Services',
    icon: 'ambulance',
    subtitle: '24/7 emergency ambulance & patient transport',
    nameLabel: 'Ambulance Service Name',
    namePlaceholder: 'e.g. Sri Murugan 24/7 Ambulance',
    requireImage: true,
    requireContactPerson: true,
  },
  {
    key: 'hospitals',
    name: 'Hospitals',
    icon: 'hospital',
    subtitle: 'General, government, private & speciality hospitals',
    nameLabel: 'Hospital Name',
    namePlaceholder: 'e.g. Palani Multi-Speciality Hospital',
    requireImage: true,
    requireContactPerson: true,
  },
  {
    key: 'eye-hospitals',
    name: 'Eye Hospitals',
    icon: 'eye',
    subtitle: 'Eye checkup, cataract, LASIK & retina care',
    nameLabel: 'Eye Hospital Name',
    namePlaceholder: 'e.g. Aravind Eye Care Centre',
    requireImage: true,
  },
  {
    key: 'dental-hospitals-clinics',
    name: 'Dental Hospitals & Clinics',
    icon: 'smile',
    subtitle: 'Root canal, implants, orthodontics & dental care',
    nameLabel: 'Dental Clinic Name',
    namePlaceholder: 'e.g. Smile Care Dental Clinic',
    requireImage: true,
  },
  {
    key: 'general-clinics',
    name: 'General Clinics',
    icon: 'stethoscope',
    subtitle: 'General physicians & family health clinics',
    nameLabel: 'Clinic Name',
    namePlaceholder: 'e.g. Town General Clinic',
  },
  {
    key: 'multi-speciality-hospitals',
    name: 'Multi-Speciality Hospitals',
    icon: 'building-2',
    subtitle: '24/7 emergency, ICU & multi-department care',
    nameLabel: 'Hospital Name',
    namePlaceholder: 'e.g. Kongu Multi-Speciality Hospital',
    requireImage: true,
  },
  {
    key: 'blood-banks',
    name: 'Blood Banks',
    icon: 'droplets',
    subtitle: 'Blood availability & emergency donor centres',
    nameLabel: 'Blood Bank Name',
    namePlaceholder: 'e.g. Red Cross Blood Bank',
    requireImage: true,
  },
  {
    key: 'medical-services',
    name: 'Medical Services',
    icon: 'heart-pulse',
    subtitle: 'Diagnostics, home nursing & emergency medical aid',
    nameLabel: 'Medical Service Name',
    namePlaceholder: 'e.g. 24/7 Home Nursing & Medical Care',
  },
  {
    key: 'pharmacy-medical-shops',
    name: 'Pharmacy / Medical Shops',
    icon: 'pill',
    subtitle: '24-hour pharmacies & medical stores',
    nameLabel: 'Pharmacy / Medical Shop Name',
    namePlaceholder: 'e.g. Apollo 24/7 Pharmacy',
  },
  {
    key: 'police-stations',
    name: 'Police Stations',
    icon: 'shield',
    subtitle: 'Law enforcement & emergency helpline stations',
    nameLabel: 'Police Station Name',
    namePlaceholder: 'e.g. Udumalpet Town Police Station',
    requireImage: true,
  },
  {
    key: 'fire-stations',
    name: 'Fire Stations',
    icon: 'flame',
    subtitle: 'Fire & rescue emergency response stations',
    nameLabel: 'Fire Station Name',
    namePlaceholder: 'e.g. Pollachi Fire & Rescue Station',
    requireImage: true,
  },
  {
    key: 'other-emergency-services',
    name: 'Other Emergency Services',
    icon: 'siren',
    subtitle: 'Create a custom emergency service category',
    nameLabel: 'Service Name',
    namePlaceholder: 'e.g. Highway Rescue & Crane Service',
    requireContactPerson: true,
  },
];

export const HOSPITAL_TYPES: string[] = [
  'General Hospital',
  'Multi-Speciality Hospital',
  'Government Hospital',
  'Private Hospital',
  'Eye Hospital',
  'Dental Hospital',
  "Children's Hospital",
  'Women & Maternity Hospital',
  'Orthopaedic Hospital',
  'Cardiac Hospital',
  'Neurology Hospital',
  'Cancer Hospital',
  'ENT Hospital',
  'Skin Hospital',
  'Psychiatric Hospital',
  'Veterinary Hospital',
  'Other Speciality Hospital',
];

export const AMBULANCE_TYPES: string[] = [
  'Basic Ambulance',
  'Advanced Life Support (ALS)',
  'ICU Ambulance',
  'Neonatal Ambulance',
  'Other',
];

export const EYE_CARE_SERVICES: string[] = [
  'General Eye Checkup',
  'Cataract Treatment',
  'LASIK Surgery',
  'Retina Treatment',
  'Glaucoma Treatment',
  "Children's Eye Care",
  'Spectacles / Optical Services',
  'Other',
];

export const DENTAL_SERVICES: string[] = [
  'General Dentistry',
  'Teeth Cleaning',
  'Root Canal Treatment',
  'Dental Implants',
  'Braces / Orthodontics',
  'Teeth Whitening',
  'Tooth Extraction',
  'Pediatric Dentistry',
  'Other',
];

export const BLOOD_GROUPS: string[] = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
];

export function getEmergencyDynamicFields(
  categoryKey: string,
  hospitalType?: string
): EmergencyDynamicField[] {
  if (categoryKey === 'ambulance-services') {
    return [
      {
        key: 'vehicleNumberPlate',
        label: 'Ambulance Vehicle Number Plate',
        placeholder: 'e.g. TN 41 AB 1234',
        type: 'text',
        required: true,
      },
      {
        key: 'ambulanceType',
        label: 'Ambulance Type',
        type: 'select',
        options: AMBULANCE_TYPES,
      },
    ];
  }

  if (
    categoryKey === 'eye-hospitals' ||
    (categoryKey === 'hospitals' && hospitalType === 'Eye Hospital')
  ) {
    return [
      {
        key: 'eyeCareServices',
        label: 'Eye Care Services',
        type: 'multiselect',
        options: EYE_CARE_SERVICES,
        required: true,
      },
      {
        key: 'operatingHours',
        label: 'Opening Hours (optional)',
        placeholder: 'e.g. 9:00 AM - 8:00 PM / 24x7',
        type: 'text',
      },
    ];
  }

  if (
    categoryKey === 'dental-hospitals-clinics' ||
    (categoryKey === 'hospitals' && hospitalType === 'Dental Hospital')
  ) {
    return [
      {
        key: 'dentalServices',
        label: 'Dental Services',
        type: 'multiselect',
        options: DENTAL_SERVICES,
        required: true,
      },
      {
        key: 'operatingHours',
        label: 'Opening Hours (optional)',
        placeholder: 'e.g. 9:30 AM - 8:30 PM',
        type: 'text',
      },
    ];
  }

  if (categoryKey === 'hospitals' && hospitalType === 'Cardiac Hospital') {
    return [
      {
        key: 'cardiologyServices',
        label: 'Cardiology Services',
        placeholder: 'e.g. ECG, Echo, Angiogram, Bypass Surgery',
        type: 'multiline',
        required: true,
      },
      {
        key: 'cardiacEmergencyAvailable',
        label: 'Cardiac Emergency Availability',
        type: 'select',
        options: ['24/7 Cardiac Emergency', 'Daytime Only', 'On-Call'],
      },
      {
        key: 'emergencyContactNumber',
        label: 'Emergency Contact Number (optional)',
        placeholder: 'Direct cardiac emergency helpline',
        type: 'text',
      },
    ];
  }

  if (categoryKey === 'hospitals' && hospitalType === "Children's Hospital") {
    return [
      {
        key: 'pediatricServices',
        label: 'Pediatric Services',
        placeholder: 'e.g. Child Specialist, Vaccination, Pediatric ICU',
        type: 'multiline',
        required: true,
      },
      {
        key: 'neonatalCareAvailable',
        label: 'Neonatal Care (NICU) Availability',
        type: 'select',
        options: ['NICU Available 24/7', 'Basic Neonatal Care', 'Not Available'],
      },
    ];
  }

  if (
    categoryKey === 'hospitals' ||
    categoryKey === 'multi-speciality-hospitals' ||
    categoryKey === 'general-clinics'
  ) {
    return [
      {
        key: 'departments',
        label: 'Available Departments / Specialities',
        placeholder: 'e.g. General Medicine, Ortho, Pediatrics, ICU, Trauma',
        type: 'multiline',
      },
      {
        key: 'emergencyAvailability',
        label: 'Emergency Availability',
        type: 'select',
        options: ['24/7 Emergency', 'Daytime OPD Only', 'Emergency + OPD'],
      },
      {
        key: 'operatingHours',
        label: 'Opening Hours (optional)',
        placeholder: 'e.g. 24 Hours / 8:00 AM - 9:00 PM',
        type: 'text',
      },
      {
        key: 'emergencyContactNumber',
        label: 'Emergency Contact Number (optional)',
        placeholder: 'Direct emergency desk number',
        type: 'text',
      },
    ];
  }

  if (categoryKey === 'police-stations') {
    return [
      {
        key: 'jurisdictionAreas',
        label: 'Jurisdiction / Areas Covered (optional)',
        placeholder: 'e.g. Udumalpet Town, Bus Stand, Railway Road',
        type: 'multiline',
      },
      {
        key: 'emergencyContactNumber',
        label: 'Emergency Contact Number (optional)',
        placeholder: 'e.g. 100 / 112 / Station direct line',
        type: 'text',
      },
    ];
  }

  if (categoryKey === 'fire-stations') {
    return [
      {
        key: 'serviceAreas',
        label: 'Service Areas (optional)',
        placeholder: 'e.g. Pollachi, Aliyar, Anaimalai',
        type: 'multiline',
      },
    ];
  }

  if (categoryKey === 'blood-banks') {
    return [
      {
        key: 'availableBloodGroups',
        label: 'Available Blood Groups (optional)',
        type: 'multiselect',
        options: BLOOD_GROUPS,
      },
      {
        key: 'operatingHours',
        label: 'Operating Hours',
        placeholder: 'e.g. 24/7 / 8:00 AM - 8:00 PM',
        type: 'text',
      },
    ];
  }

  if (
    categoryKey === 'medical-services' ||
    categoryKey === 'pharmacy-medical-shops'
  ) {
    return [
      {
        key: 'serviceType',
        label: 'Service Type',
        placeholder:
          categoryKey === 'pharmacy-medical-shops'
            ? 'e.g. 24/7 Pharmacy, Surgical Supplies, Home Delivery'
            : 'e.g. Diagnostics Lab, Home Nursing, Oxygen Cylinder Supply',
        type: 'text',
        required: true,
      },
      {
        key: 'operatingHours',
        label: 'Opening Hours',
        placeholder: 'e.g. 24 Hours / 7:00 AM - 11:00 PM',
        type: 'text',
      },
      {
        key: 'availableServices',
        label: 'Available Services',
        placeholder: 'e.g. Prescription Medicines, BP/Sugar Check, Free Delivery',
        type: 'multiline',
      },
    ];
  }

  if (categoryKey === 'other-emergency-services') {
    return [
      {
        key: 'customCategory',
        label: 'Custom Emergency Category',
        placeholder: 'e.g. Snake Rescue, Highway Towing, Oxygen Supply',
        type: 'text',
        required: true,
      },
    ];
  }

  return [];
}
