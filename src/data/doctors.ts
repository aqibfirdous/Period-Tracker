export type DoctorGender = 'female' | 'male' | 'both';

export interface DoctorProfile {
  id: string;
  name: string;
  gender: DoctorGender;
  specialty: string;
  clinicName: string;
  address: string;
  city: string;
  phone: string;
  latitude: number;
  longitude: number;
  hours: string;
  isOpen24Hours?: boolean;
  acceptsWalkIns: boolean;
  languages: string[];
}

/**
 * Sample curated doctor directory with verified gender metadata.
 * Replace or extend with a backend directory (e.g. Supabase/Firebase) for production.
 */
export const CURATED_DOCTORS: DoctorProfile[] = [
  {
    id: 'doc-1',
    name: 'Dr. Ananya Sharma',
    gender: 'female',
    specialty: 'OB/GYN & PCOS Specialist',
    clinicName: 'Bloom Women’s Health Clinic',
    address: '42 MG Road, Indiranagar',
    city: 'Bengaluru',
    phone: '+91-80-4123-4501',
    latitude: 12.9784,
    longitude: 77.6408,
    hours: 'Mon-Sat 9:00 AM - 7:00 PM',
    acceptsWalkIns: true,
    languages: ['English', 'Hindi', 'Kannada'],
  },
  {
    id: 'doc-2',
    name: 'Dr. Meera Nair',
    gender: 'female',
    specialty: 'Gynecologist & Fertility Care',
    clinicName: 'Lotus Care Center',
    address: '18 Residency Road, Richmond Town',
    city: 'Bengaluru',
    phone: '+91-80-4123-4502',
    latitude: 12.9665,
    longitude: 77.6068,
    hours: 'Mon-Fri 10:00 AM - 6:30 PM',
    acceptsWalkIns: false,
    languages: ['English', 'Malayalam', 'Hindi'],
  },
  {
    id: 'doc-3',
    name: 'Dr. Rohan Kulkarni',
    gender: 'male',
    specialty: 'Reproductive Endocrinologist',
    clinicName: 'Harmony Hormone & Cycle Clinic',
    address: '105 Koramangala 4th Block',
    city: 'Bengaluru',
    phone: '+91-80-4123-4503',
    latitude: 12.9352,
    longitude: 77.6245,
    hours: 'Mon-Sat 9:30 AM - 6:00 PM',
    acceptsWalkIns: true,
    languages: ['English', 'Hindi', 'Marathi'],
  },
  {
    id: 'doc-4',
    name: 'Dr. Priya Menon',
    gender: 'female',
    specialty: 'OB/GYN & Menopause Care',
    clinicName: 'Serene Women’s Hospital',
    address: '210 Bandra West, Linking Road',
    city: 'Mumbai',
    phone: '+91-22-2640-8810',
    latitude: 19.0607,
    longitude: 72.8362,
    hours: '24/7 Emergency & OPD',
    isOpen24Hours: true,
    acceptsWalkIns: true,
    languages: ['English', 'Hindi', 'Marathi'],
  },
  {
    id: 'doc-5',
    name: 'Dr. Vikram Desai',
    gender: 'male',
    specialty: 'Obstetrician & Gynecologist',
    clinicName: 'CarePlus Multispecialty Clinic',
    address: '78 Connaught Place, Block B',
    city: 'New Delhi',
    phone: '+91-11-2341-7720',
    latitude: 28.6315,
    longitude: 77.2167,
    hours: 'Mon-Sat 10:00 AM - 8:00 PM',
    acceptsWalkIns: true,
    languages: ['English', 'Hindi'],
  },
  {
    id: 'doc-6',
    name: 'Dr. Sarah Jenkins',
    gender: 'female',
    specialty: 'OB/GYN & Adolescent Health',
    clinicName: 'Midtown Women’s Wellness',
    address: '350 5th Ave, Suite 410',
    city: 'New York',
    phone: '+1-212-555-0148',
    latitude: 40.7484,
    longitude: -73.9857,
    hours: 'Mon-Fri 8:30 AM - 5:30 PM',
    acceptsWalkIns: false,
    languages: ['English', 'Spanish'],
  },
  {
    id: 'doc-7',
    name: 'Dr. David Patel',
    gender: 'male',
    specialty: 'Gynecology & Pelvic Pain',
    clinicName: 'Downtown Medical Associates',
    address: '120 Broadway, Floor 6',
    city: 'New York',
    phone: '+1-212-555-0192',
    latitude: 40.7081,
    longitude: -74.0112,
    hours: 'Mon-Sat 9:00 AM - 6:00 PM',
    acceptsWalkIns: true,
    languages: ['English', 'Gujarati'],
  },
  {
    id: 'doc-8',
    name: 'Dr. Nusrat Jan',
    gender: 'female',
    specialty: 'Gynecologist & Obstetrician',
    clinicName: 'Lal Ded Women’s Care Center',
    address: 'Karan Nagar, Near SMHS Road',
    city: 'Srinagar',
    phone: '+91-194-245-1102',
    latitude: 34.0752,
    longitude: 74.7985,
    hours: 'Mon-Sat 9:30 AM - 5:30 PM',
    acceptsWalkIns: true,
    languages: ['Kashmiri', 'Urdu', 'English'],
  },
  {
    id: 'doc-9',
    name: 'Dr. Farooq Ahmad',
    gender: 'male',
    specialty: 'General & Women’s Health Physician',
    clinicName: 'Rajbagh Health Clinic',
    address: 'Rajbagh, Zero Bridge Road',
    city: 'Srinagar',
    phone: '+91-194-231-4409',
    latitude: 34.0658,
    longitude: 74.8205,
    hours: 'Mon-Sat 10:00 AM - 6:00 PM',
    acceptsWalkIns: true,
    languages: ['Kashmiri', 'Urdu', 'English'],
  },
  {
    id: 'doc-10',
    name: 'Dr. Tabasum Rashid',
    gender: 'female',
    specialty: 'OB/GYN & Maternal Care',
    clinicName: 'Handwara Women’s Clinic',
    address: 'Main Market Road, Near District Hospital',
    city: 'Handwara',
    phone: '+91-1955-262-108',
    latitude: 34.4022,
    longitude: 74.2815,
    hours: 'Mon-Sat 10:00 AM - 5:00 PM',
    acceptsWalkIns: true,
    languages: ['Kashmiri', 'Urdu', 'English'],
  },
];
