import React, { useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { DEFAULT_SYMPTOMS } from '../constants/ConditionProfiles';
import { MaxContentWidth } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { storageService } from '../services/StorageService';
import { syncSymptomToSupabase } from '../services/SupabaseService';

const MOOD_OPTIONS = ['Calm', 'Happy', 'Sensitive', 'Anxious', 'Tired'] as const;

export default function SymptomsScreen() {
  const { user } = useAuth();
  const params = useLocalSearchParams<{ date?: string }>();
  const activeDate =
    typeof params.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : new Date().toISOString().slice(0, 10);

  const [selected, setSelected] = useState<Record<string, number>>({});
  const [mood, setMood] = useState<string | undefined>(undefined);
  const [energy, setEnergy] = useState<number>(3);
  const [notes, setNotes] = useState('');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const toggle = (name: string) => {
    setStatusMessage(null);
    setSelected((current) =>
      current[name]
        ? Object.fromEntries(
            Object.entries(current).filter(([key]) => key !== name)
          )
        : { ...current, [name]: 3 }
    );
  };

  const notify = (type: 'success' | 'error', title: string, message: string) => {
    setStatusMessage({ type, text: message });
    if (Platform.OS !== 'web') {
      Alert.alert(title, message);
    }
  };

  const save = async () => {
    if (!Object.keys(selected).length && !mood) {
      notify(
        'error',
        'Nothing selected',
        'Choose at least one symptom or mood to save.'
      );
      return;
    }

    const entry = {
      cycleId: 'unassigned',
      date: `${activeDate}T12:00:00.000Z`,
      symptoms: selected,
      mood,
      energy,
      notes,
    };

    await storageService.saveSymptom(entry);
    if (user) {
      syncSymptomToSupabase(user.id, entry).catch(() => undefined);
    }

    setSelected({});
    setMood(undefined);
    setNotes('');
    notify(
      'success',
      'Saved',
      user
        ? `Logged for ${activeDate} and synced to Supabase.`
        : `Logged locally for ${activeDate}.`
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollOuter}>
      <View style={styles.pageInner}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>How are you feeling?</Text>
            <Text style={styles.subtitle}>
              Logging for {activeDate} • Tap symptoms, mood, and energy.
            </Text>
          </View>
        </View>

        {statusMessage && (
          <View
            style={[
              styles.banner,
              statusMessage.type === 'error'
                ? styles.bannerError
                : styles.bannerSuccess,
            ]}
          >
            <Text
              style={[
                styles.bannerText,
                statusMessage.type === 'error'
                  ? styles.bannerTextError
                  : styles.bannerTextSuccess,
              ]}
            >
              {statusMessage.text}
            </Text>
          </View>
        )}

        {/* Mood & Energy */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Mood</Text>
          <View style={styles.chipRow}>
            {MOOD_OPTIONS.map((item) => (
              <TouchableOpacity
                key={item}
                style={[styles.chip, mood === item && styles.chipActive]}
                onPress={() =>
                  setMood((current) => (current === item ? undefined : item))
                }
              >
                <Text
                  style={[
                    styles.chipText,
                    mood === item && styles.chipTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.cardTitle, { marginTop: 14 }]}>
            Energy Level ({energy}/5)
          </Text>
          <View style={styles.chipRow}>
            {[1, 2, 3, 4, 5].map((lvl) => (
              <TouchableOpacity
                key={lvl}
                style={[
                  styles.levelChip,
                  energy === lvl && styles.levelChipActive,
                ]}
                onPress={() => setEnergy(lvl)}
              >
                <Text
                  style={[styles.level, energy === lvl && styles.active]}
                >
                  {lvl}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Physical Symptoms */}
        <Text style={styles.sectionTitle}>Physical & Cycle Symptoms</Text>
        <View style={styles.list}>
          {DEFAULT_SYMPTOMS.map((name) => (
            <TouchableOpacity
              key={name}
              onPress={() => toggle(name)}
              style={[styles.item, Boolean(selected[name]) && styles.selected]}
            >
              <Text style={styles.label}>{name}</Text>
              {selected[name] && (
                <View style={styles.levels}>
                  {[1, 2, 3, 4, 5].map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={[
                        styles.levelChip,
                        selected[name] === level && styles.levelChipActive,
                      ]}
                      onPress={() => setSelected({ ...selected, [name]: level })}
                    >
                      <Text
                        style={[
                          styles.level,
                          selected[name] === level && styles.active,
                        ]}
                      >
                        {level}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Notes (optional)"
          placeholderTextColor="#9CA3AF"
          multiline
          style={styles.notes}
        />

        <TouchableOpacity onPress={save} style={styles.save}>
          <Text style={styles.saveText}>Save Check-in</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollOuter: {
    flexGrow: 1,
    backgroundColor: '#FFF9FA',
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  pageInner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingBottom: 40,
  },
  headerRow: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1F1635',
  },
  subtitle: {
    color: '#6B7280',
    marginTop: 4,
    fontSize: 14,
  },
  banner: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  bannerSuccess: {
    backgroundColor: '#D1FAE5',
  },
  bannerError: {
    backgroundColor: '#FEE2E2',
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '600',
  },
  bannerTextSuccess: {
    color: '#065F46',
  },
  bannerTextError: {
    color: '#991B1B',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    marginBottom: 18,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F1635',
    marginBottom: 10,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
  },
  chipActive: {
    backgroundColor: '#FFE4E6',
    borderColor: '#FF4D6D',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4B5563',
  },
  chipTextActive: {
    color: '#E11D48',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F1635',
    marginBottom: 10,
  },
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  item: {
    flexGrow: 1,
    flexBasis: 260,
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  selected: {
    borderColor: '#FF4D6D',
    borderWidth: 2,
  },
  label: {
    fontWeight: '600',
    color: '#1F1635',
    fontSize: 14,
  },
  levels: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  levelChip: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelChipActive: {
    backgroundColor: '#FFE4E6',
  },
  level: {
    color: '#6B7280',
    fontWeight: '600',
  },
  active: {
    color: '#E11D48',
    fontWeight: '700',
  },
  notes: {
    backgroundColor: '#FFFFFF',
    minHeight: 96,
    padding: 14,
    marginTop: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    textAlignVertical: 'top',
    color: '#1F1635',
  },
  save: {
    backgroundColor: '#FF4D6D',
    padding: 15,
    alignItems: 'center',
    marginTop: 16,
    borderRadius: 12,
    maxWidth: 240,
  },
  saveText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
