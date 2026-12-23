import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaxContentWidth } from '../constants/theme';
import {
  CycleRecord,
  storageService,
  SymptomRecord,
} from '../services/StorageService';
import { getCycleLength, getSymptomSummary } from '../utils/cycle-data';

export default function AnalyticsScreen() {
  const [cycles, setCycles] = useState<CycleRecord[]>([]);
  const [symptoms, setSymptoms] = useState<SymptomRecord[]>([]);

  useEffect(() => {
    Promise.all([storageService.getCycles(), storageService.getSymptoms()]).then(
      ([c, s]) => {
        setCycles(c);
        setSymptoms(s);
      }
    );
  }, []);

  const lengths = cycles.map((cycle) =>
    getCycleLength(cycle.startDate.slice(0, 10), cycle.endDate.slice(0, 10))
  );
  const average = lengths.length
    ? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length)
    : 0;
  const summary = getSymptomSummary(symptoms).slice(0, 5);

  return (
    <ScrollView contentContainerStyle={styles.scrollOuter}>
      <View style={styles.pageInner}>
        <Text style={styles.title}>Your Patterns</Text>
        <Text style={styles.subtitle}>
          Cycle length averages and your most frequently logged symptoms.
        </Text>

        <View style={styles.stats}>
          <Stat label="Logged cycles" value={String(cycles.length)} />
          <Stat
            label="Average length"
            value={average ? `${average} days` : '—'}
          />
          <Stat label="Symptom entries" value={String(symptoms.length)} />
        </View>

        <Text style={styles.heading}>Most Tracked Symptoms</Text>
        {summary.length ? (
          summary.map((item) => (
            <View key={item.name} style={styles.row}>
              <Text style={styles.rowName}>{item.name}</Text>
              <Text style={styles.rowMeta}>
                {item.count} entries • {item.averageSeverity.toFixed(1)}/5 avg
              </Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.empty}>
              Log symptoms to see your severity and frequency trends here.
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollOuter: {
    flexGrow: 1,
    backgroundColor: '#F9FAFB',
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  pageInner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    color: '#6B7280',
    marginTop: 4,
    marginBottom: 18,
    fontSize: 14,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  stat: {
    flexGrow: 1,
    flexBasis: 200,
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  value: {
    fontSize: 22,
    fontWeight: '800',
    color: '#7C3AED',
  },
  label: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  heading: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 28,
    marginBottom: 12,
    color: '#111827',
  },
  row: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowName: {
    fontWeight: '600',
    color: '#111827',
    fontSize: 14,
  },
  rowMeta: {
    color: '#6B7280',
    fontSize: 13,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  empty: {
    color: '#6B7280',
    fontSize: 14,
  },
});
