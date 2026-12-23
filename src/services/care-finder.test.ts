import { describe, expect, it } from 'vitest';
import { CURATED_DOCTORS } from '../data/doctors';
import {
  calculateDistanceKm,
  filterDoctors,
  formatDistance,
  parseOverpassElements,
} from './CareFinderService';

describe('CareFinderService', () => {
  it('calculates reasonable distance between coordinates', () => {
    const indiranagar = { latitude: 12.9784, longitude: 77.6408 };
    const koramangala = { latitude: 12.9352, longitude: 77.6245 };
    const km = calculateDistanceKm(indiranagar, koramangala);
    expect(km).toBeGreaterThan(4);
    expect(km).toBeLessThan(7);
  });

  it('formats meters under 1 km and kilometers at or above 1 km', () => {
    expect(formatDistance(0.45)).toBe('450 m');
    expect(formatDistance(2.34)).toBe('2.3 km');
    expect(formatDistance(undefined)).toBe('');
  });

  it('filters doctors by female and male gender', () => {
    const femaleDocs = filterDoctors(CURATED_DOCTORS, { gender: 'female' });
    const maleDocs = filterDoctors(CURATED_DOCTORS, { gender: 'male' });

    expect(femaleDocs.length).toBeGreaterThan(0);
    expect(maleDocs.length).toBeGreaterThan(0);
    expect(femaleDocs.every((doc) => doc.gender === 'female')).toBe(true);
    expect(maleDocs.every((doc) => doc.gender === 'male')).toBe(true);
  });

  it('filters doctors by radius, 24/7 hours, and search query', () => {
    const mumbai = { latitude: 19.0607, longitude: 72.8362 };
    const results = filterDoctors(CURATED_DOCTORS, {
      gender: 'female',
      only24Hours: true,
      userLocation: mumbai,
      maxRadiusKm: 5,
      query: 'Menopause',
    });

    expect(results).toHaveLength(1);
    expect(results[0].name).toBe('Dr. Priya Menon');
    expect(results[0].isOpen24Hours).toBe(true);
  });

  it('parses Overpass pharmacy elements and sorts by distance', () => {
    const origin = { latitude: 12.9716, longitude: 77.5946 };
    const parsed = parseOverpassElements(
      [
        {
          id: 101,
          type: 'node',
          lat: 12.99,
          lon: 77.62,
          tags: {
            name: 'Apollo Pharmacy',
            'addr:street': 'MG Road',
            'addr:city': 'Bengaluru',
            opening_hours: '24/7',
            phone: '+91-80-1111-2222',
          },
        },
        {
          id: 102,
          type: 'way',
          center: { lat: 12.972, lon: 77.596 },
          tags: {
            name: 'MedPlus',
            'addr:housenumber': '12',
            'addr:street': 'Church Street',
          },
        },
      ],
      'pharmacies',
      origin
    );

    expect(parsed).toHaveLength(2);
    expect(parsed[0].name).toBe('MedPlus');
    expect(parsed[0].address).toBe('12 Church Street');
    expect(parsed[1].name).toBe('Apollo Pharmacy');
    expect(parsed[1].isOpen24Hours).toBe(true);
    expect(parsed[1].phone).toBe('+91-80-1111-2222');
  });
});
