import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { MaxContentWidth } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import {
  type CareCategory,
  type CarePlace,
  type Coordinates,
  type GenderFilter,
  fetchNearbyOsmPlaces,
  filterDoctors,
  formatDistance,
  geocodeArea,
} from '../services/CareFinderService';
import { type DoctorGender, type DoctorProfile } from '../data/doctors';
import { type JkLocation, searchJkLocations } from '../data/jk-locations';
import {
  fetchDoctorsFromSupabase,
  insertDoctorToSupabase,
} from '../services/SupabaseService';

const RADIUS_OPTIONS = [2, 5, 10, 25] as const;

export default function CareScreen() {
  const { user } = useAuth();
  const [category, setCategory] = useState<CareCategory>('doctors');
  const [genderFilter, setGenderFilter] = useState<GenderFilter>('all');
  const [radiusKm, setRadiusKm] = useState<number>(10);
  const [only24Hours, setOnly24Hours] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [areaInput, setAreaInput] = useState('');

  const [addDoctorOpen, setAddDoctorOpen] = useState(false);
  const [docName, setDocName] = useState('');
  const [docGender, setDocGender] = useState<'female' | 'male'>('female');
  const [docSpecialty, setDocSpecialty] = useState('OB/GYN & Gynecology');
  const [docClinic, setDocClinic] = useState('');
  const [docAddress, setDocAddress] = useState('');
  const [docCity, setDocCity] = useState('');
  const [docPhone, setDocPhone] = useState('');
  const [savingDoctor, setSavingDoctor] = useState(false);

  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [locationLabel, setLocationLabel] = useState<string>(
    'No location set (showing all directory doctors)'
  );
  const [isLocating, setIsLocating] = useState(false);
  const [isLoadingOsm, setIsLoadingOsm] = useState(false);
  const [osmPlaces, setOsmPlaces] = useState<CarePlace[]>([]);
  const [supabaseDoctors, setSupabaseDoctors] = useState<DoctorProfile[]>([]);
  const [osmError, setOsmError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchDoctorsFromSupabase().then((rows) => {
      setSupabaseDoctors(
        rows.map((row) => ({
          id: row.id,
          name: row.name,
          gender: row.gender,
          specialty: row.specialty,
          clinicName: row.clinic_name,
          address: row.address,
          city: row.city,
          phone: row.phone ?? '',
          latitude: row.latitude,
          longitude: row.longitude,
          hours: row.hours ?? '',
          isOpen24Hours: row.is_open_24_hours,
          acceptsWalkIns: row.accepts_walk_ins,
          languages: row.languages ?? [],
        }))
      );
    });
  }, []);

  const showNotice = useCallback((title: string, message: string) => {
    setStatusMessage(`${title}: ${message}`);
    if (Platform.OS !== 'web') {
      Alert.alert(title, message);
    }
  }, []);

  const loadOsmPlaces = useCallback(
    async (coords: Coordinates, activeCategory: CareCategory, radius: number) => {
      setIsLoadingOsm(true);
      setOsmError(null);
      try {
        const results = await fetchNearbyOsmPlaces(coords, activeCategory, radius);
        setOsmPlaces(results);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unable to fetch nearby places';
        setOsmError(message);
        setOsmPlaces([]);
      } finally {
        setIsLoadingOsm(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!userLocation) {
      return;
    }
    let cancelled = false;
    fetchNearbyOsmPlaces(userLocation, category, radiusKm)
      .then((results) => {
        if (!cancelled) {
          setOsmError(null);
          setOsmPlaces(results);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          const message =
            error instanceof Error
              ? error.message
              : 'Unable to fetch nearby places';
          setOsmError(message);
          setOsmPlaces([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingOsm(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [userLocation, category, radiusKm]);

  const handleUseGps = async () => {
    setIsLocating(true);
    setStatusMessage(null);
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.geolocation) {
        const coords = await new Promise<Coordinates>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            (pos) =>
              resolve({
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
              }),
            (err) => reject(err),
            { enableHighAccuracy: false, timeout: 10000 }
          );
        });
        setUserLocation(coords);
        setLocationLabel(
          `Browser GPS (${coords.latitude.toFixed(3)}, ${coords.longitude.toFixed(3)})`
        );
        return;
      }

      const existing = await Location.getForegroundPermissionsAsync();
      let status = existing.status;
      if (status !== 'granted') {
        const requested = await Location.requestForegroundPermissionsAsync();
        status = requested.status;
      }

      if (status !== 'granted') {
        showNotice(
          'Location permission needed',
          'Allow location access or enter your city/area below to find nearby doctors and pharmacies.'
        );
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const coords: Coordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      setUserLocation(coords);
      setLocationLabel(
        `GPS (${coords.latitude.toFixed(3)}, ${coords.longitude.toFixed(3)})`
      );
    } catch {
      showNotice(
        'Location unavailable',
        'Could not get your GPS location. Try entering your city or area name.'
      );
    } finally {
      setIsLocating(false);
    }
  };

  const jkSuggestions = useMemo(
    () => searchJkLocations(areaInput, 10),
    [areaInput]
  );

  const selectJkLocation = (loc: JkLocation) => {
    setAreaInput(loc.name);
    setUserLocation({ latitude: loc.latitude, longitude: loc.longitude });
    setLocationLabel(`${loc.name}, ${loc.district} (J&K)`);
    setStatusMessage(null);
  };

  const handleAreaSearch = async () => {
    if (!areaInput.trim()) {
      return;
    }
    setIsLocating(true);
    setStatusMessage(null);
    try {
      const match = await geocodeArea(areaInput);
      if (!match) {
        showNotice('Area not found', 'Try a city, neighborhood, or postal code.');
        return;
      }
      setUserLocation(match.coords);
      setLocationLabel(match.label);
    } catch {
      showNotice(
        'Area lookup failed',
        'Check your internet connection and try again.'
      );
    } finally {
      setIsLocating(false);
    }
  };

  const openExternalUrl = (url: string, fallbackMessage: string) => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    Linking.openURL(url).catch(() => {
      showNotice('Unable to open link', fallbackMessage);
    });
  };

  const openDirections = (place: CarePlace) => {
    const label = encodeURIComponent(place.name);
    const url =
      Platform.OS === 'ios'
        ? `maps://?q=${label}&ll=${place.latitude},${place.longitude}`
        : `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`;
    openExternalUrl(url, place.address);
  };

  const openNativeMapsSearch = (query: string) => {
    const encoded = encodeURIComponent(query);
    const url =
      Platform.OS === 'ios'
        ? `maps://?q=${encoded}`
        : `https://www.google.com/maps/search/?api=1&query=${encoded}`;
    openExternalUrl(url, query);
  };

  const callPhone = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() => {
      showNotice('Phone number', phone);
    });
  };

  const handleSaveDoctor = async () => {
    if (!docName.trim() || !docClinic.trim() || !docAddress.trim()) {
      showNotice(
        'Missing fields',
        'Please enter Doctor Name, Clinic Name, and Address.'
      );
      return;
    }

    setSavingDoctor(true);
    try {
      let coords = userLocation;
      const cityTarget = docCity.trim() || areaInput.trim() || 'Srinagar';
      if (!coords) {
        const geo = await geocodeArea(cityTarget);
        coords = geo?.coords ?? { latitude: 34.0837, longitude: 74.7973 };
      }

      const created = await insertDoctorToSupabase({
        name: docName.trim(),
        gender: docGender,
        specialty: docSpecialty.trim() || 'OB/GYN & Gynecology',
        clinic_name: docClinic.trim(),
        address: docAddress.trim(),
        city: cityTarget,
        phone: docPhone.trim() || null,
        latitude: coords.latitude,
        longitude: coords.longitude,
        hours: 'Mon-Sat 10:00 AM - 5:00 PM',
        is_open_24_hours: false,
        accepts_walk_ins: true,
        languages: ['Kashmiri', 'Urdu', 'English'],
      });

      setSupabaseDoctors((prev) => [
        {
          id: created.id,
          name: created.name,
          gender: created.gender as DoctorGender,
          specialty: created.specialty,
          clinicName: created.clinic_name,
          address: created.address,
          city: created.city,
          phone: created.phone ?? '',
          latitude: created.latitude,
          longitude: created.longitude,
          hours: created.hours ?? '',
          isOpen24Hours: created.is_open_24_hours,
          acceptsWalkIns: created.accepts_walk_ins,
          languages: created.languages ?? [],
        },
        ...prev,
      ]);

      setDocName('');
      setDocClinic('');
      setDocAddress('');
      setDocPhone('');
      setAddDoctorOpen(false);
      showNotice('Doctor added', `${created.name} saved to Supabase.`);
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Sign in first to add a doctor to Supabase.';
      showNotice('Could not save doctor', msg);
    } finally {
      setSavingDoctor(false);
    }
  };

  const verifiedDoctors = useMemo(() => {
    if (category !== 'doctors' || supabaseDoctors.length === 0) {
      return [];
    }
    return filterDoctors(supabaseDoctors, {
      gender: genderFilter,
      query: searchQuery,
      only24Hours,
      userLocation,
      maxRadiusKm: userLocation ? radiusKm : undefined,
    });
  }, [
    category,
    supabaseDoctors,
    genderFilter,
    searchQuery,
    only24Hours,
    userLocation,
    radiusKm,
  ]);

  const filteredOsmPlaces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return osmPlaces.filter((place) => {
      if (only24Hours && !place.isOpen24Hours) {
        return false;
      }
      if (q) {
        const text = `${place.name} ${place.subtitle} ${place.address}`.toLowerCase();
        if (!text.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [osmPlaces, only24Hours, searchQuery]);

  const combinedPlaces = useMemo(() => {
    const sortedVerified = [...verifiedDoctors].sort(
      (a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity)
    );
    const sortedOsm = [...filteredOsmPlaces].sort(
      (a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity)
    );
    return [...sortedVerified, ...sortedOsm];
  }, [verifiedDoctors, filteredOsmPlaces]);

  const areaPlaceName =
    areaInput.trim() ||
    (locationLabel.includes('(') ? locationLabel.split(',')[0].trim() : 'me');

  const mapsSearchLabel =
    category === 'pharmacies'
      ? only24Hours
        ? `24 hour pharmacy near ${areaPlaceName}`
        : `pharmacy near ${areaPlaceName}`
      : genderFilter === 'female'
      ? `female gynecologist near ${areaPlaceName}`
      : genderFilter === 'male'
      ? `male gynecologist near ${areaPlaceName}`
      : `gynecologist clinic near ${areaPlaceName}`;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.inner}>
      <Text style={styles.title}>Nearby Care</Text>
      <Text style={styles.subtitle}>
        Find clinics, filter doctors by gender, and locate the nearest pharmacy.
      </Text>

      {/* Location Card */}
      <View style={styles.card}>
        <View style={styles.locationHeader}>
          <Ionicons name="location" size={18} color="#8B5CF6" />
          <Text style={styles.locationText} numberOfLines={1}>
            {locationLabel}
          </Text>
        </View>

        <View style={styles.locationActions}>
          <TouchableOpacity
            style={styles.gpsButton}
            onPress={handleUseGps}
            disabled={isLocating}
          >
            {isLocating ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="navigate" size={16} color="#FFFFFF" />
                <Text style={styles.gpsButtonText}>Use GPS</Text>
              </>
            )}
          </TouchableOpacity>

          <TextInput
            value={areaInput}
            onChangeText={setAreaInput}
            placeholder="J&K district, tehsil, or village..."
            placeholderTextColor="#9CA3AF"
            style={styles.areaInput}
            onSubmitEditing={handleAreaSearch}
            returnKeyType="search"
          />

          <TouchableOpacity
            style={styles.areaSearchBtn}
            onPress={handleAreaSearch}
            disabled={isLocating}
          >
            <Text style={styles.areaSearchBtnText}>Go</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.jkChipScroll}
        >
          {jkSuggestions.map((loc) => (
            <TouchableOpacity
              key={`${loc.district}-${loc.name}`}
              style={styles.jkChip}
              onPress={() => selectJkLocation(loc)}
            >
              <Text style={styles.jkChipText}>{loc.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Category Switch */}
      <View style={styles.segmentRow}>
        <TouchableOpacity
          style={[styles.segment, category === 'doctors' && styles.segmentActive]}
          onPress={() => setCategory('doctors')}
        >
          <Ionicons
            name="medkit-outline"
            size={16}
            color={category === 'doctors' ? '#FFFFFF' : '#4B5563'}
          />
          <Text
            style={[
              styles.segmentText,
              category === 'doctors' && styles.segmentTextActive,
            ]}
          >
            Doctors & Clinics
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.segment,
            category === 'pharmacies' && styles.segmentActive,
          ]}
          onPress={() => setCategory('pharmacies')}
        >
          <Ionicons
            name="bandage-outline"
            size={16}
            color={category === 'pharmacies' ? '#FFFFFF' : '#4B5563'}
          />
          <Text
            style={[
              styles.segmentText,
              category === 'pharmacies' && styles.segmentTextActive,
            ]}
          >
            Pharmacies
          </Text>
        </TouchableOpacity>
      </View>

      {/* Doctor Gender Filter */}
      {category === 'doctors' && (
        <View style={styles.filterBlock}>
          <View style={styles.filterHeaderRow}>
            <Text style={styles.filterLabel}>Doctor Gender</Text>
            <TouchableOpacity
              style={styles.addDocBtn}
              onPress={() => {
                if (!user) {
                  showNotice(
                    'Sign in required',
                    'Sign in with Supabase to add a verified local doctor.'
                  );
                  return;
                }
                setDocCity(areaInput.trim());
                setAddDoctorOpen(true);
              }}
            >
              <Ionicons name="add-circle-outline" size={15} color="#6D28D9" />
              <Text style={styles.addDocBtnText}>Add Local Doctor</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.chipRow}>
            {(['all', 'female', 'male'] as const).map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.chip, genderFilter === g && styles.chipActive]}
                onPress={() => setGenderFilter(g)}
              >
                <Text
                  style={[
                    styles.chipText,
                    genderFilter === g && styles.chipTextActive,
                  ]}
                >
                  {g === 'all' ? 'All' : g === 'female' ? 'Female' : 'Male'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Search & Radius / 24-7 Filters */}
      <TextInput
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder={
          category === 'doctors'
            ? 'Search doctor, clinic, or street...'
            : 'Search pharmacy name or street...'
        }
        placeholderTextColor="#9CA3AF"
        style={styles.searchInput}
      />

      <View style={styles.chipRow}>
        {RADIUS_OPTIONS.map((km) => (
          <TouchableOpacity
            key={km}
            style={[styles.chip, radiusKm === km && styles.chipActive]}
            onPress={() => setRadiusKm(km)}
          >
            <Text
              style={[
                styles.chipText,
                radiusKm === km && styles.chipTextActive,
              ]}
            >
              {km} km
            </Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[styles.chip, only24Hours && styles.chipActive]}
          onPress={() => setOnly24Hours((prev) => !prev)}
        >
          <Text
            style={[styles.chipText, only24Hours && styles.chipTextActive]}
          >
            24/7 Only
          </Text>
        </TouchableOpacity>
      </View>

      {/* Results */}
      {isLoadingOsm && (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color="#8B5CF6" />
          <Text style={styles.loadingText}>Finding nearby places...</Text>
        </View>
      )}

      {statusMessage && (
        <View style={styles.noticeBox}>
          <Text style={styles.noticeText}>{statusMessage}</Text>
        </View>
      )}

      {osmError && (
        <View style={styles.noticeBox}>
          <Text style={styles.noticeText}>
            Live map lookup unavailable ({osmError}).
          </Text>
          {userLocation && (
            <TouchableOpacity
              onPress={() => loadOsmPlaces(userLocation, category, radiusKm)}
              style={{ marginTop: 6 }}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#92400E' }}>
                Tap to retry live map search &rarr;
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {combinedPlaces.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No matching places in this radius</Text>
          <Text style={styles.emptySubtitle}>
            {category === 'doctors' && genderFilter !== 'all'
              ? `No ${genderFilter} doctors in the local directory within ${radiusKm} km. Try increasing radius or search directly in Maps.`
              : 'Try increasing the distance radius or searching your city above.'}
          </Text>
        </View>
      ) : (
        combinedPlaces.map((place) => (
          <View key={place.id} style={styles.placeCard}>
            <View style={styles.placeHeader}>
              <Text style={styles.placeName}>{place.name}</Text>
              <View style={styles.badgeRow}>
                {place.gender ? (
                  <View
                    style={[
                      styles.badge,
                      place.gender === 'female'
                        ? styles.femaleBadge
                        : place.gender === 'male'
                        ? styles.maleBadge
                        : styles.unverifiedBadge,
                    ]}
                  >
                    <Text style={styles.badgeText}>
                      {place.gender === 'female'
                        ? 'Female'
                        : place.gender === 'male'
                        ? 'Male'
                        : 'Female & Male OB/GYNs'}
                    </Text>
                  </View>
                ) : category === 'doctors' && genderFilter !== 'all' ? (
                  <View style={[styles.badge, styles.unverifiedBadge]}>
                    <Text style={styles.unverifiedBadgeText}>
                      Clinic • Verify gender
                    </Text>
                  </View>
                ) : null}
                {place.isOpen24Hours && (
                  <View style={[styles.badge, styles.openBadge]}>
                    <Text style={styles.openBadgeText}>24/7</Text>
                  </View>
                )}
                {place.distanceKm !== undefined && (
                  <Text style={styles.distanceText}>
                    {formatDistance(place.distanceKm)}
                  </Text>
                )}
              </View>
            </View>

            <Text style={styles.placeSubtitle}>{place.subtitle}</Text>
            <Text style={styles.placeAddress}>{place.address}</Text>
            {place.hours && (
              <Text style={styles.placeHours}>Hours: {place.hours}</Text>
            )}

            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.directionsBtn}
                onPress={() => openDirections(place)}
              >
                <Ionicons name="map-outline" size={16} color="#FFFFFF" />
                <Text style={styles.directionsBtnText}>Directions</Text>
              </TouchableOpacity>

              {place.phone && (
                <TouchableOpacity
                  style={styles.callBtn}
                  onPress={() => callPhone(place.phone!)}
                >
                  <Ionicons name="call-outline" size={16} color="#8B5CF6" />
                  <Text style={styles.callBtnText}>Call</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))
      )}

      {/* Native Maps Fallback */}
      <TouchableOpacity
        style={styles.mapsFallbackBtn}
        onPress={() => openNativeMapsSearch(mapsSearchLabel)}
      >
        <Ionicons name="open-outline" size={18} color="#8B5CF6" />
        <Text style={styles.mapsFallbackText}>
          Search &ldquo;{mapsSearchLabel}&rdquo; in Maps
        </Text>
      </TouchableOpacity>
      </View>

      {/* Add Local Doctor Modal */}
      <Modal
        visible={addDoctorOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAddDoctorOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Verified Local Doctor</Text>

            <TextInput
              value={docName}
              onChangeText={setDocName}
              placeholder="Doctor Name (e.g. Dr. Ayesha Khan)"
              placeholderTextColor="#9CA3AF"
              style={styles.modalInput}
            />

            <View style={styles.chipRow}>
              {(['female', 'male'] as const).map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[styles.chip, docGender === g && styles.chipActive]}
                  onPress={() => setDocGender(g)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      docGender === g && styles.chipTextActive,
                    ]}
                  >
                    {g === 'female' ? 'Female Doctor' : 'Male Doctor'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              value={docSpecialty}
              onChangeText={setDocSpecialty}
              placeholder="Specialty (e.g. OB/GYN)"
              placeholderTextColor="#9CA3AF"
              style={styles.modalInput}
            />
            <TextInput
              value={docClinic}
              onChangeText={setDocClinic}
              placeholder="Clinic / Hospital Name"
              placeholderTextColor="#9CA3AF"
              style={styles.modalInput}
            />
            <TextInput
              value={docAddress}
              onChangeText={setDocAddress}
              placeholder="Street / Locality Address"
              placeholderTextColor="#9CA3AF"
              style={styles.modalInput}
            />
            <TextInput
              value={docCity}
              onChangeText={setDocCity}
              placeholder="Tehsil / Village / City (e.g. Kralgund)"
              placeholderTextColor="#9CA3AF"
              style={styles.modalInput}
            />
            <TextInput
              value={docPhone}
              onChangeText={setDocPhone}
              placeholder="Phone (optional)"
              placeholderTextColor="#9CA3AF"
              style={styles.modalInput}
              keyboardType="phone-pad"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setAddDoctorOpen(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveDoctor}
                disabled={savingDoctor}
              >
                <Text style={styles.modalSaveText}>
                  {savingDoctor ? 'Saving...' : 'Save to Supabase'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#F9FAFB',
    flexGrow: 1,
    paddingBottom: 40,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
  },
  subtitle: {
    color: '#6B7280',
    marginTop: 4,
    marginBottom: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  locationText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  locationActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  gpsButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  areaInput: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#1F2937',
  },
  areaSearchBtn: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  areaSearchBtnText: {
    color: '#1F2937',
    fontWeight: '600',
    fontSize: 13,
  },
  jkChipScroll: {
    flexDirection: 'row',
    gap: 6,
    paddingTop: 10,
  },
  jkChip: {
    backgroundColor: '#FFF0F3',
    borderWidth: 1,
    borderColor: '#FECDD3',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  jkChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9F1239',
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  segmentActive: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  segmentText: {
    fontWeight: '600',
    color: '#4B5563',
    fontSize: 13,
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  filterBlock: {
    marginBottom: 10,
  },
  filterHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  addDocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  addDocBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6D28D9',
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  chipActive: {
    backgroundColor: '#EDE9FE',
    borderColor: '#8B5CF6',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
  },
  chipTextActive: {
    color: '#6D28D9',
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 10,
    color: '#1F2937',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  loadingText: {
    fontSize: 13,
    color: '#6B7280',
  },
  noticeBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  noticeText: {
    fontSize: 12,
    color: '#92400E',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
  },
  emptyTitle: {
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  emptySubtitle: {
    color: '#6B7280',
    fontSize: 13,
    lineHeight: 18,
  },
  placeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
  },
  placeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  placeName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  femaleBadge: {
    backgroundColor: '#FCE7F3',
  },
  maleBadge: {
    backgroundColor: '#DBEAFE',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1F2937',
  },
  openBadge: {
    backgroundColor: '#D1FAE5',
  },
  openBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065F46',
  },
  unverifiedBadge: {
    backgroundColor: '#F3F4F6',
  },
  unverifiedBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#4B5563',
  },
  distanceText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8B5CF6',
  },
  placeSubtitle: {
    fontSize: 13,
    color: '#4B5563',
    marginTop: 4,
    fontWeight: '500',
  },
  placeAddress: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  placeHours: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  directionsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  directionsBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  callBtnText: {
    color: '#6D28D9',
    fontWeight: '600',
    fontSize: 13,
  },
  mapsFallbackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#8B5CF6',
    borderRadius: 10,
    padding: 14,
    marginTop: 6,
  },
  mapsFallbackText: {
    color: '#8B5CF6',
    fontWeight: '700',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17,24,39,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 14,
  },
  modalInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 10,
    color: '#111827',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
  modalCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  modalCancelText: {
    color: '#6B7280',
    fontWeight: '600',
  },
  modalSaveBtn: {
    backgroundColor: '#8B5CF6',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  modalSaveText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
