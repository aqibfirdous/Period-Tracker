export interface JkLocation {
  name: string;
  district: string;
  kind: 'District HQ' | 'Tehsil' | 'Town / Village';
  latitude: number;
  longitude: number;
}

/**
 * Comprehensive directory of Jammu & Kashmir districts, tehsils, blocks,
 * and major towns/villages for instant offline area resolution.
 */
export const JK_LOCATIONS: JkLocation[] = [
  // Srinagar
  { name: 'Srinagar', district: 'Srinagar', kind: 'District HQ', latitude: 34.0837, longitude: 74.7973 },
  { name: 'Hazratbal', district: 'Srinagar', kind: 'Tehsil', latitude: 34.1292, longitude: 74.8414 },
  { name: 'Shalteng', district: 'Srinagar', kind: 'Tehsil', latitude: 34.1132, longitude: 74.7458 },
  { name: 'Pantha Chowk', district: 'Srinagar', kind: 'Tehsil', latitude: 34.0419, longitude: 74.8886 },
  { name: 'Lal Chowk', district: 'Srinagar', kind: 'Town / Village', latitude: 34.0725, longitude: 74.8075 },
  { name: 'Rajbagh', district: 'Srinagar', kind: 'Town / Village', latitude: 34.0658, longitude: 74.8205 },
  { name: 'Karan Nagar', district: 'Srinagar', kind: 'Town / Village', latitude: 34.0752, longitude: 74.7985 },

  // Kupwara
  { name: 'Kupwara', district: 'Kupwara', kind: 'District HQ', latitude: 34.5262, longitude: 74.2546 },
  { name: 'Handwara', district: 'Kupwara', kind: 'Tehsil', latitude: 34.4022, longitude: 74.2815 },
  { name: 'Kralgund', district: 'Kupwara', kind: 'Tehsil', latitude: 34.3315, longitude: 74.3248 },
  { name: 'Langate', district: 'Kupwara', kind: 'Tehsil', latitude: 34.3917, longitude: 74.3547 },
  { name: 'Qaziabad', district: 'Kupwara', kind: 'Tehsil', latitude: 34.3368, longitude: 74.3395 },
  { name: 'Tarathpora', district: 'Kupwara', kind: 'Tehsil', latitude: 34.4442, longitude: 74.1425 },
  { name: 'Mawar', district: 'Kupwara', kind: 'Town / Village', latitude: 34.3422, longitude: 74.2128 },
  { name: 'Chogal', district: 'Kupwara', kind: 'Town / Village', latitude: 34.4085, longitude: 74.2562 },
  { name: 'Nutnussa', district: 'Kupwara', kind: 'Town / Village', latitude: 34.4589, longitude: 74.2654 },
  { name: 'Trehgam', district: 'Kupwara', kind: 'Tehsil', latitude: 34.5139, longitude: 74.1839 },
  { name: 'Kralpora', district: 'Kupwara', kind: 'Tehsil', latitude: 34.4872, longitude: 74.1125 },
  { name: 'Lolab (Sogam)', district: 'Kupwara', kind: 'Tehsil', latitude: 34.5044, longitude: 74.3672 },
  { name: 'Karnah (Tangdhar)', district: 'Kupwara', kind: 'Tehsil', latitude: 34.3944, longitude: 73.8644 },
  { name: 'Ramhal', district: 'Kupwara', kind: 'Tehsil', latitude: 34.4581, longitude: 74.2122 },
  { name: 'Vilgam', district: 'Kupwara', kind: 'Tehsil', latitude: 34.4328, longitude: 74.1628 },
  { name: 'Qalamabad', district: 'Kupwara', kind: 'Town / Village', latitude: 34.3661, longitude: 74.2489 },
  { name: 'Zachaldara', district: 'Kupwara', kind: 'Town / Village', latitude: 34.3992, longitude: 74.1986 },
  { name: 'Drugmulla', district: 'Kupwara', kind: 'Town / Village', latitude: 34.5072, longitude: 74.2747 },
  { name: 'Kalaroose', district: 'Kupwara', kind: 'Town / Village', latitude: 34.5811, longitude: 74.3164 },
  { name: 'Machil', district: 'Kupwara', kind: 'Town / Village', latitude: 34.6517, longitude: 74.3831 },

  // Baramulla
  { name: 'Baramulla', district: 'Baramulla', kind: 'District HQ', latitude: 34.209, longitude: 74.3436 },
  { name: 'Sopore', district: 'Baramulla', kind: 'Tehsil', latitude: 34.2987, longitude: 74.4701 },
  { name: 'Pattan', district: 'Baramulla', kind: 'Tehsil', latitude: 34.1604, longitude: 74.5594 },
  { name: 'Uri', district: 'Baramulla', kind: 'Tehsil', latitude: 34.0836, longitude: 74.0378 },
  { name: 'Tangmarg', district: 'Baramulla', kind: 'Tehsil', latitude: 34.0617, longitude: 74.4269 },
  { name: 'Rafiabad', district: 'Baramulla', kind: 'Tehsil', latitude: 34.2672, longitude: 74.3514 },
  { name: 'Kreeri', district: 'Baramulla', kind: 'Tehsil', latitude: 34.1558, longitude: 74.4756 },
  { name: 'Kunzer', district: 'Baramulla', kind: 'Tehsil', latitude: 34.1003, longitude: 74.4728 },
  { name: 'Boniyar', district: 'Baramulla', kind: 'Tehsil', latitude: 34.1422, longitude: 74.1819 },
  { name: 'Wagoora', district: 'Baramulla', kind: 'Tehsil', latitude: 34.1394, longitude: 74.4167 },
  { name: 'Gulmarg', district: 'Baramulla', kind: 'Town / Village', latitude: 34.0484, longitude: 74.3805 },
  { name: 'Watergam', district: 'Baramulla', kind: 'Town / Village', latitude: 34.2897, longitude: 74.3747 },
  { name: 'Dangerpora', district: 'Baramulla', kind: 'Town / Village', latitude: 34.3292, longitude: 74.4875 },

  // Bandipora
  { name: 'Bandipora', district: 'Bandipora', kind: 'District HQ', latitude: 34.417, longitude: 74.6499 },
  { name: 'Sumbal', district: 'Bandipora', kind: 'Tehsil', latitude: 34.2345, longitude: 74.6368 },
  { name: 'Gurez (Dawar)', district: 'Bandipora', kind: 'Tehsil', latitude: 34.6353, longitude: 74.8322 },
  { name: 'Hajin', district: 'Bandipora', kind: 'Tehsil', latitude: 34.2942, longitude: 74.6119 },
  { name: 'Ajas', district: 'Bandipora', kind: 'Tehsil', latitude: 34.3319, longitude: 74.6822 },
  { name: 'Aloosa', district: 'Bandipora', kind: 'Tehsil', latitude: 34.4325, longitude: 74.5917 },
  { name: 'Tulail', district: 'Bandipora', kind: 'Town / Village', latitude: 34.5858, longitude: 75.0419 },

  // Ganderbal
  { name: 'Ganderbal', district: 'Ganderbal', kind: 'District HQ', latitude: 34.2266, longitude: 74.7719 },
  { name: 'Kangan', district: 'Ganderbal', kind: 'Tehsil', latitude: 34.2654, longitude: 74.9061 },
  { name: 'Lar', district: 'Ganderbal', kind: 'Tehsil', latitude: 34.2547, longitude: 74.7492 },
  { name: 'Wakoora', district: 'Ganderbal', kind: 'Tehsil', latitude: 34.2328, longitude: 74.6967 },
  { name: 'Tullamulla', district: 'Ganderbal', kind: 'Town / Village', latitude: 34.2122, longitude: 74.7253 },
  { name: 'Sonamarg', district: 'Ganderbal', kind: 'Town / Village', latitude: 34.3036, longitude: 75.2931 },

  // Budgam
  { name: 'Budgam', district: 'Budgam', kind: 'District HQ', latitude: 34.0205, longitude: 74.72 },
  { name: 'Chadoora', district: 'Budgam', kind: 'Tehsil', latitude: 33.9475, longitude: 74.7958 },
  { name: 'Beerwah', district: 'Budgam', kind: 'Tehsil', latitude: 34.0147, longitude: 74.5961 },
  { name: 'Khansahib', district: 'Budgam', kind: 'Tehsil', latitude: 33.9383, longitude: 74.6669 },
  { name: 'Charar-i-Sharief', district: 'Budgam', kind: 'Tehsil', latitude: 33.8622, longitude: 74.7731 },
  { name: 'Magam', district: 'Budgam', kind: 'Tehsil', latitude: 34.0839, longitude: 74.5858 },
  { name: 'Narbal', district: 'Budgam', kind: 'Tehsil', latitude: 34.1047, longitude: 74.6458 },
  { name: 'Khag', district: 'Budgam', kind: 'Tehsil', latitude: 34.0175, longitude: 74.5306 },
  { name: 'Pakherpora', district: 'Budgam', kind: 'Town / Village', latitude: 33.8286, longitude: 74.7564 },

  // Pulwama
  { name: 'Pulwama', district: 'Pulwama', kind: 'District HQ', latitude: 33.8716, longitude: 74.8946 },
  { name: 'Pampore', district: 'Pulwama', kind: 'Tehsil', latitude: 34.0067, longitude: 74.9255 },
  { name: 'Awantipora', district: 'Pulwama', kind: 'Tehsil', latitude: 33.9228, longitude: 75.0158 },
  { name: 'Tral', district: 'Pulwama', kind: 'Tehsil', latitude: 33.9308, longitude: 75.1092 },
  { name: 'Rajpora', district: 'Pulwama', kind: 'Tehsil', latitude: 33.8297, longitude: 74.8644 },
  { name: 'Kakapora', district: 'Pulwama', kind: 'Tehsil', latitude: 33.9453, longitude: 74.9261 },
  { name: 'Aripal', district: 'Pulwama', kind: 'Town / Village', latitude: 33.9636, longitude: 75.125 },

  // Shopian
  { name: 'Shopian', district: 'Shopian', kind: 'District HQ', latitude: 33.7191, longitude: 74.8323 },
  { name: 'Keller', district: 'Shopian', kind: 'Tehsil', latitude: 33.7764, longitude: 74.7836 },
  { name: 'Zainapora', district: 'Shopian', kind: 'Tehsil', latitude: 33.7606, longitude: 74.9486 },
  { name: 'Imamsahib', district: 'Shopian', kind: 'Tehsil', latitude: 33.7469, longitude: 74.895 },
  { name: 'Chitragam', district: 'Shopian', kind: 'Tehsil', latitude: 33.7789, longitude: 74.9458 },

  // Kulgam
  { name: 'Kulgam', district: 'Kulgam', kind: 'District HQ', latitude: 33.6456, longitude: 75.0189 },
  { name: 'Qazigund', district: 'Kulgam', kind: 'Tehsil', latitude: 33.5917, longitude: 75.1642 },
  { name: 'Devsar', district: 'Kulgam', kind: 'Tehsil', latitude: 33.6353, longitude: 75.0956 },
  { name: 'Yaripora', district: 'Kulgam', kind: 'Tehsil', latitude: 33.7042, longitude: 75.0394 },
  { name: 'Damhal Hanjipora', district: 'Kulgam', kind: 'Tehsil', latitude: 33.6061, longitude: 74.9389 },
  { name: 'Frisal', district: 'Kulgam', kind: 'Tehsil', latitude: 33.715, longitude: 75.0692 },

  // Anantnag
  { name: 'Anantnag', district: 'Anantnag', kind: 'District HQ', latitude: 33.7311, longitude: 75.1487 },
  { name: 'Bijbehara', district: 'Anantnag', kind: 'Tehsil', latitude: 33.7972, longitude: 75.1025 },
  { name: 'Pahalgam', district: 'Anantnag', kind: 'Tehsil', latitude: 34.0161, longitude: 75.315 },
  { name: 'Kokernag', district: 'Anantnag', kind: 'Tehsil', latitude: 33.5886, longitude: 75.2975 },
  { name: 'Dooru', district: 'Anantnag', kind: 'Tehsil', latitude: 33.5758, longitude: 75.2072 },
  { name: 'Shangus', district: 'Anantnag', kind: 'Tehsil', latitude: 33.7028, longitude: 75.2725 },
  { name: 'Mattan', district: 'Anantnag', kind: 'Tehsil', latitude: 33.7606, longitude: 75.2119 },
  { name: 'Achabal', district: 'Anantnag', kind: 'Town / Village', latitude: 33.6814, longitude: 75.2256 },
  { name: 'Verinag', district: 'Anantnag', kind: 'Town / Village', latitude: 33.5356, longitude: 75.2494 },

  // Jammu
  { name: 'Jammu', district: 'Jammu', kind: 'District HQ', latitude: 32.7266, longitude: 74.857 },
  { name: 'Akhnoor', district: 'Jammu', kind: 'Tehsil', latitude: 32.8965, longitude: 74.7355 },
  { name: 'RS Pura', district: 'Jammu', kind: 'Tehsil', latitude: 32.6052, longitude: 74.7327 },
  { name: 'Bishnah', district: 'Jammu', kind: 'Tehsil', latitude: 32.6131, longitude: 74.8644 },
  { name: 'Nagrota', district: 'Jammu', kind: 'Tehsil', latitude: 32.7969, longitude: 74.9144 },
  { name: 'Marh', district: 'Jammu', kind: 'Tehsil', latitude: 32.7611, longitude: 74.7358 },
  { name: 'Khour', district: 'Jammu', kind: 'Tehsil', latitude: 32.8453, longitude: 74.5686 },
  { name: 'Dansal', district: 'Jammu', kind: 'Tehsil', latitude: 32.8744, longitude: 74.9858 },

  // Samba
  { name: 'Samba', district: 'Samba', kind: 'District HQ', latitude: 32.5638, longitude: 75.1182 },
  { name: 'Vijaypur', district: 'Samba', kind: 'Tehsil', latitude: 32.5706, longitude: 75.0197 },
  { name: 'Ramgarh', district: 'Samba', kind: 'Tehsil', latitude: 32.5364, longitude: 74.9606 },
  { name: 'Ghagwal', district: 'Samba', kind: 'Tehsil', latitude: 32.4931, longitude: 75.1972 },

  // Kathua
  { name: 'Kathua', district: 'Kathua', kind: 'District HQ', latitude: 32.3865, longitude: 75.5173 },
  { name: 'Billawar', district: 'Kathua', kind: 'Tehsil', latitude: 32.6164, longitude: 75.6055 },
  { name: 'Hiranagar', district: 'Kathua', kind: 'Tehsil', latitude: 32.4533, longitude: 75.2722 },
  { name: 'Basohli', district: 'Kathua', kind: 'Tehsil', latitude: 32.5019, longitude: 75.8161 },
  { name: 'Bani', district: 'Kathua', kind: 'Tehsil', latitude: 32.7072, longitude: 75.8069 },

  // Udhampur
  { name: 'Udhampur', district: 'Udhampur', kind: 'District HQ', latitude: 32.916, longitude: 75.1416 },
  { name: 'Chenani', district: 'Udhampur', kind: 'Tehsil', latitude: 33.0358, longitude: 75.2753 },
  { name: 'Ramnagar', district: 'Udhampur', kind: 'Tehsil', latitude: 32.8106, longitude: 75.3117 },
  { name: 'Majalta', district: 'Udhampur', kind: 'Tehsil', latitude: 32.7519, longitude: 75.2806 },

  // Reasi
  { name: 'Reasi', district: 'Reasi', kind: 'District HQ', latitude: 33.0815, longitude: 74.835 },
  { name: 'Katra', district: 'Reasi', kind: 'Tehsil', latitude: 32.9915, longitude: 74.9318 },
  { name: 'Mahore', district: 'Reasi', kind: 'Tehsil', latitude: 33.3106, longitude: 74.8558 },
  { name: 'Pouni', district: 'Reasi', kind: 'Tehsil', latitude: 33.0764, longitude: 74.6669 },

  // Ramban
  { name: 'Ramban', district: 'Ramban', kind: 'District HQ', latitude: 33.2463, longitude: 75.1939 },
  { name: 'Banihal', district: 'Ramban', kind: 'Tehsil', latitude: 33.4384, longitude: 75.1955 },
  { name: 'Batote', district: 'Ramban', kind: 'Tehsil', latitude: 33.1206, longitude: 75.3186 },
  { name: 'Gool', district: 'Ramban', kind: 'Tehsil', latitude: 33.2856, longitude: 74.9914 },

  // Doda
  { name: 'Doda', district: 'Doda', kind: 'District HQ', latitude: 33.1492, longitude: 75.5477 },
  { name: 'Bhaderwah', district: 'Doda', kind: 'Tehsil', latitude: 32.9806, longitude: 75.7136 },
  { name: 'Thathri', district: 'Doda', kind: 'Tehsil', latitude: 33.1489, longitude: 75.6761 },
  { name: 'Gandoh (Bhalessa)', district: 'Doda', kind: 'Tehsil', latitude: 33.0258, longitude: 75.8919 },

  // Kishtwar
  { name: 'Kishtwar', district: 'Kishtwar', kind: 'District HQ', latitude: 33.3116, longitude: 75.7662 },
  { name: 'Chatroo', district: 'Kishtwar', kind: 'Tehsil', latitude: 33.4458, longitude: 75.6086 },
  { name: 'Paddar (Atholi)', district: 'Kishtwar', kind: 'Tehsil', latitude: 33.2689, longitude: 76.1614 },
  { name: 'Marwah', district: 'Kishtwar', kind: 'Tehsil', latitude: 33.6431, longitude: 75.7289 },

  // Rajouri
  { name: 'Rajouri', district: 'Rajouri', kind: 'District HQ', latitude: 33.3792, longitude: 74.3094 },
  { name: 'Nowshera', district: 'Rajouri', kind: 'Tehsil', latitude: 33.1578, longitude: 74.2361 },
  { name: 'Sunderbani', district: 'Rajouri', kind: 'Tehsil', latitude: 33.0389, longitude: 74.4819 },
  { name: 'Kalakote', district: 'Rajouri', kind: 'Tehsil', latitude: 33.2108, longitude: 74.4053 },
  { name: 'Thanamandi', district: 'Rajouri', kind: 'Tehsil', latitude: 33.5419, longitude: 74.3717 },
  { name: 'Kotranka (Budhal)', district: 'Rajouri', kind: 'Tehsil', latitude: 33.3847, longitude: 74.5819 },

  // Poonch
  { name: 'Poonch', district: 'Poonch', kind: 'District HQ', latitude: 33.7679, longitude: 74.0923 },
  { name: 'Mendhar', district: 'Poonch', kind: 'Tehsil', latitude: 33.6126, longitude: 74.1292 },
  { name: 'Surankote', district: 'Poonch', kind: 'Tehsil', latitude: 33.6386, longitude: 74.2623 },
  { name: 'Mandi', district: 'Poonch', kind: 'Tehsil', latitude: 33.7975, longitude: 74.2536 },
  { name: 'Loran', district: 'Poonch', kind: 'Town / Village', latitude: 33.8358, longitude: 74.3086 },
];

export function findJkLocation(query: string): JkLocation | null {
  const q = query.trim().toLowerCase();
  if (!q) {
    return null;
  }

  const exact = JK_LOCATIONS.find((loc) => loc.name.toLowerCase() === q);
  if (exact) {
    return exact;
  }

  return (
    JK_LOCATIONS.find(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        q.includes(loc.name.toLowerCase())
    ) ?? null
  );
}

export function searchJkLocations(query: string, limit = 8): JkLocation[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return JK_LOCATIONS.slice(0, limit);
  }
  return JK_LOCATIONS.filter(
    (loc) =>
      loc.name.toLowerCase().includes(q) ||
      loc.district.toLowerCase().includes(q) ||
      loc.kind.toLowerCase().includes(q)
  ).slice(0, limit);
}
