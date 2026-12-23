import { CURATED_DOCTORS, type DoctorGender, type DoctorProfile } from '../data/doctors';
import { findJkLocation } from '../data/jk-locations';

export type CareCategory = 'doctors' | 'pharmacies';
export type GenderFilter = 'all' | DoctorGender;

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface CarePlace {
  id: string;
  category: CareCategory;
  name: string;
  subtitle: string;
  address: string;
  phone?: string;
  latitude: number;
  longitude: number;
  distanceKm?: number;
  hours?: string;
  isOpen24Hours?: boolean;
  gender?: DoctorGender;
  source: 'curated' | 'openstreetmap';
}

export interface OverpassElement {
  id: number;
  type: 'node' | 'way' | 'relation';
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

const EARTH_RADIUS_KM = 6371;
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];
const NOMINATIM_ENDPOINT = 'https://nominatim.openstreetmap.org/search';

const toRadians = (deg: number): number => (deg * Math.PI) / 180;

/**
 * Computes great-circle distance in kilometers between two coordinates.
 */
export function calculateDistanceKm(a: Coordinates, b: Coordinates): number {
  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);
  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);

  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function formatDistance(distanceKm?: number): string {
  if (distanceKm === undefined || Number.isNaN(distanceKm)) {
    return '';
  }
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

/**
 * Filters and sorts curated doctor profiles by gender, query, 24/7 flag, and radius.
 */
export function filterDoctors(
  doctors: DoctorProfile[],
  options: {
    gender: GenderFilter;
    query?: string;
    only24Hours?: boolean;
    userLocation?: Coordinates | null;
    maxRadiusKm?: number;
  }
): CarePlace[] {
  const normalizedQuery = (options.query ?? '').trim().toLowerCase();

  const mapped: CarePlace[] = doctors
    .filter((doc) => {
      if (
        options.gender !== 'all' &&
        doc.gender !== options.gender &&
        doc.gender !== 'both'
      ) {
        return false;
      }
      if (options.only24Hours && !doc.isOpen24Hours) {
        return false;
      }
      if (normalizedQuery) {
        const haystack = [
          doc.name,
          doc.specialty,
          doc.clinicName,
          doc.address,
          doc.city,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    })
    .map((doc) => {
      const distanceKm = options.userLocation
        ? calculateDistanceKm(options.userLocation, {
            latitude: doc.latitude,
            longitude: doc.longitude,
          })
        : undefined;

      return {
        id: doc.id,
        category: 'doctors',
        name: doc.name,
        subtitle: `${doc.specialty} • ${doc.clinicName}`,
        address: `${doc.address}, ${doc.city}`,
        phone: doc.phone,
        latitude: doc.latitude,
        longitude: doc.longitude,
        distanceKm,
        hours: doc.hours,
        isOpen24Hours: doc.isOpen24Hours,
        gender: doc.gender,
        source: 'curated',
      };
    });

  const radiusFiltered =
    options.userLocation && options.maxRadiusKm
      ? mapped.filter(
          (item) =>
            item.distanceKm !== undefined &&
            item.distanceKm <= options.maxRadiusKm!
        )
      : mapped;

  return radiusFiltered.sort((a, b) => {
    if (a.distanceKm !== undefined && b.distanceKm !== undefined) {
      return a.distanceKm - b.distanceKm;
    }
    return a.name.localeCompare(b.name);
  });
}

function buildAddressFromTags(tags: Record<string, string>): string {
  const streetLine = [tags['addr:housenumber'], tags['addr:street']]
    .filter(Boolean)
    .join(' ');
  const parts = [
    tags['addr:full'],
    streetLine,
    tags['addr:suburb'] || tags['addr:neighbourhood'],
    tags['addr:city'] || tags['addr:town'],
    tags['addr:postcode'],
  ].filter(Boolean);

  if (parts.length > 0) {
    return parts.join(', ');
  }
  return 'Address available in Maps';
}

/**
 * Converts raw OpenStreetMap Overpass elements into sorted CarePlace items.
 */
export function parseOverpassElements(
  elements: OverpassElement[],
  category: CareCategory,
  userLocation?: Coordinates | null
): CarePlace[] {
  const places: CarePlace[] = [];

  for (const el of elements) {
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    const tags = el.tags ?? {};

    if (lat === undefined || lon === undefined) {
      continue;
    }

    const name =
      tags.name ||
      (category === 'pharmacies' ? 'Local Pharmacy' : 'Women’s Health Clinic');
    const openingHours = tags.opening_hours;
    const isOpen24Hours =
      openingHours === '24/7' ||
      openingHours?.toLowerCase().includes('24/7') === true;

    const subtitle =
      category === 'pharmacies'
        ? isOpen24Hours
          ? 'Pharmacy • Open 24/7'
          : 'Pharmacy'
        : tags['healthcare:speciality'] || tags.healthcare || 'Clinic / Doctor';

    places.push({
      id: `osm-${el.type}-${el.id}`,
      category,
      name,
      subtitle,
      address: buildAddressFromTags(tags),
      phone: tags.phone || tags['contact:phone'],
      latitude: lat,
      longitude: lon,
      distanceKm: userLocation
        ? calculateDistanceKm(userLocation, { latitude: lat, longitude: lon })
        : undefined,
      hours: openingHours,
      isOpen24Hours,
      source: 'openstreetmap',
    });
  }

  return places.sort(
    (a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity)
  );
}

/**
 * Queries OpenStreetMap Overpass API mirrors with automatic fallback
 * for nearby pharmacies or clinics/doctors/hospitals.
 */
export async function fetchNearbyOsmPlaces(
  location: Coordinates,
  category: CareCategory,
  radiusKm = 5
): Promise<CarePlace[]> {
  const radiusMeters = Math.round(radiusKm * 1000);
  const { latitude, longitude } = location;

  const filterBlock =
    category === 'pharmacies'
      ? `nwr["amenity"="pharmacy"](around:${radiusMeters},${latitude},${longitude});`
      : [
          `nwr["amenity"~"^(clinic|doctors|hospital)$"](around:${radiusMeters},${latitude},${longitude});`,
          `nwr["healthcare"~"^(gynaecology|doctor|clinic)$"](around:${radiusMeters},${latitude},${longitude});`,
        ].join('\n');

  const query = `[out:json][timeout:10];(\n${filterBlock}\n);out center 30;`;
  const body = `data=${encodeURIComponent(query)}`;

  let lastStatus = 0;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        },
        body,
      });

      if (response.ok) {
        const data = (await response.json()) as { elements?: OverpassElement[] };
        return parseOverpassElements(data.elements ?? [], category, location);
      }

      lastStatus = response.status;
    } catch {
      // Try next Overpass mirror
    }
  }

  throw new Error(
    lastStatus
      ? `Map servers busy (${lastStatus})`
      : 'Unable to reach map servers'
  );
}

/**
 * Geocodes a city/area name, prioritizing Jammu & Kashmir locations
 * before falling back to OpenStreetMap Nominatim.
 */
export async function geocodeArea(
  query: string
): Promise<{ coords: Coordinates; label: string } | null> {
  const trimmed = query.trim();
  if (!trimmed) {
    return null;
  }

  const jkMatch = findJkLocation(trimmed);
  if (jkMatch) {
    return {
      coords: {
        latitude: jkMatch.latitude,
        longitude: jkMatch.longitude,
      },
      label: `${jkMatch.name}, ${jkMatch.district} (J&K)`,
    };
  }

  const candidates = [`${trimmed}, Jammu and Kashmir, India`, trimmed];

  for (const candidate of candidates) {
    const url = `${NOMINATIM_ENDPOINT}?format=json&limit=1&q=${encodeURIComponent(
      candidate
    )}`;
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'PeriodTrackerApp/1.0',
      },
    });

    if (!response.ok) {
      continue;
    }

    const results = (await response.json()) as Array<{
      lat: string;
      lon: string;
      display_name: string;
    }>;

    if (results.length) {
      return {
        coords: {
          latitude: Number(results[0].lat),
          longitude: Number(results[0].lon),
        },
        label: results[0].display_name.split(',').slice(0, 2).join(', '),
      };
    }
  }

  return null;
}

export function getCuratedDoctors(options: {
  gender: GenderFilter;
  query?: string;
  only24Hours?: boolean;
  userLocation?: Coordinates | null;
  maxRadiusKm?: number;
}): CarePlace[] {
  return filterDoctors(CURATED_DOCTORS, options);
}
