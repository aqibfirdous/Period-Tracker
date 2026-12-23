import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaxContentWidth } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { PredictionEngine } from '../services/PredictionEngine';
import {
  CycleRecord,
  storageService,
  SymptomRecord,
} from '../services/StorageService';
import { syncCycleToSupabase } from '../services/SupabaseService';
import { buildMonthDays } from '../utils/cycle-data';

const label = (date: Date) =>
  date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

export default function CalendarScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const todayIso = new Date().toISOString().slice(0, 10);

  const [month, setMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<string>(todayIso);
  const [cycles, setCycles] = useState<CycleRecord[]>([]);
  const [symptoms, setSymptoms] = useState<SymptomRecord[]>([]);
  const [predictedPeriodDays, setPredictedPeriodDays] = useState<Set<string>>(
    new Set()
  );
  const [ovulationDay, setOvulationDay] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadCalendarData = useCallback(async () => {
    const [cycleData, symptomData, settings] = await Promise.all([
      storageService.getCycles(),
      storageService.getSymptoms(),
      storageService.getSettings(),
    ]);

    setCycles(cycleData);
    setSymptoms(symptomData);

    if (cycleData.length > 0) {
      const converted = cycleData.map((c) => ({
        id: c.id,
        startDate: new Date(c.startDate),
        endDate: new Date(c.endDate),
        flowIntensity: c.flowIntensity,
        anomalies: c.anomalies,
        cycleLength: Math.max(
          1,
          Math.round(
            (new Date(c.endDate).getTime() - new Date(c.startDate).getTime()) /
              (1000 * 60 * 60 * 24)
          )
        ),
        notes: c.notes,
      }));
      const engine = new PredictionEngine(
        settings?.cycleProfileType ?? 'standard',
        converted
      );
      const pred = engine.predict();
      const nextDays = new Set<string>();
      for (let i = 0; i < 5; i += 1) {
        const d = new Date(pred.nextPeriodDate);
        d.setDate(d.getDate() + i);
        nextDays.add(d.toISOString().slice(0, 10));
      }
      setPredictedPeriodDays(nextDays);
      setOvulationDay(pred.ovulationDate.toISOString().slice(0, 10));
    }
  }, []);

  useEffect(() => {
    loadCalendarData();
  }, [loadCalendarData]);

  const periodDays = useMemo(
    () =>
      new Set(
        cycles.flatMap((cycle) => {
          const start = new Date(cycle.startDate);
          const end = new Date(cycle.endDate);
          const days: string[] = [];
          for (
            let date = new Date(start);
            date <= end;
            date.setDate(date.getDate() + 1)
          ) {
            days.push(date.toISOString().slice(0, 10));
          }
          return days;
        })
      ),
    [cycles]
  );

  const symptomDays = useMemo(
    () => new Set(symptoms.map((s) => s.date.slice(0, 10))),
    [symptoms]
  );

  const selectedDaySymptoms = useMemo(
    () => symptoms.filter((s) => s.date.slice(0, 10) === selectedDay),
    [symptoms, selectedDay]
  );

  const handleLogPeriodForSelectedDay = async () => {
    const start = new Date(`${selectedDay}T09:00:00.000Z`);
    const end = new Date(start);
    end.setDate(end.getDate() + 5);

    const payload = {
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      flowIntensity: 'medium' as const,
      anomalies: [] as string[],
    };

    await storageService.saveCycle(payload);
    if (user) {
      syncCycleToSupabase(user.id, payload).catch(() => undefined);
    }

    setNotice(`Logged period starting ${selectedDay}`);
    await loadCalendarData();
  };

  const days = buildMonthDays(month);
  const leading = new Date(month.getFullYear(), month.getMonth(), 1).getDay();

  return (
    <ScrollView contentContainerStyle={styles.scrollOuter}>
      <View style={styles.pageInner}>
        <Text style={styles.pageTitle}>Cycle Calendar</Text>
        <Text style={styles.pageSubtitle}>
          Tap any date to inspect predictions or log period & symptoms.
        </Text>

        {notice && (
          <View style={styles.noticeBanner}>
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        )}

        <View style={styles.layout}>
          {/* Compact Calendar Card */}
          <View style={styles.calendarCard}>
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.navBtn}
                onPress={() =>
                  setMonth(
                    new Date(month.getFullYear(), month.getMonth() - 1, 1)
                  )
                }
              >
                <Text style={styles.nav}>‹</Text>
              </TouchableOpacity>
              <Text style={styles.title}>{label(month)}</Text>
              <TouchableOpacity
                style={styles.navBtn}
                onPress={() =>
                  setMonth(
                    new Date(month.getFullYear(), month.getMonth() + 1, 1)
                  )
                }
              >
                <Text style={styles.nav}>›</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.week}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <Text key={day} style={styles.weekday}>
                  {day}
                </Text>
              ))}
            </View>

            <View style={styles.grid}>
              {Array.from({ length: leading }, (_, i) => (
                <View key={`blank-${i}`} style={styles.cell} />
              ))}
              {days.map((day) => {
                const isPeriod = periodDays.has(day);
                const isPredicted = !isPeriod && predictedPeriodDays.has(day);
                const isOvulation = !isPeriod && ovulationDay === day;
                const isToday = day === todayIso;
                const isSelected = day === selectedDay;
                const hasSymptoms = symptomDays.has(day);

                return (
                  <TouchableOpacity
                    key={day}
                    style={styles.cell}
                    onPress={() => {
                      setSelectedDay(day);
                      setNotice(null);
                    }}
                  >
                    <View
                      style={[
                        styles.dayPill,
                        isPeriod && styles.period,
                        isPredicted && styles.predicted,
                        isOvulation && styles.ovulation,
                        isToday && styles.todayRing,
                        isSelected && styles.selectedRing,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          isPeriod && styles.periodText,
                          isPredicted && styles.predictedText,
                          isOvulation && styles.ovulationText,
                        ]}
                      >
                        {Number(day.slice(-2))}
                      </Text>
                      {hasSymptoms && <View style={styles.symptomDot} />}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Selected Day & Legend Card */}
          <View style={styles.sideColumn}>
            <View style={styles.sideCard}>
              <Text style={styles.sideTitle}>
                {new Date(`${selectedDay}T12:00:00`).toLocaleDateString(
                  'en-US',
                  {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  }
                )}
              </Text>

              <Text style={styles.statusText}>
                {periodDays.has(selectedDay)
                  ? 'Logged period day'
                  : predictedPeriodDays.has(selectedDay)
                  ? 'Predicted period day'
                  : ovulationDay === selectedDay
                  ? 'Estimated ovulation day'
                  : 'No period logged on this date'}
              </Text>

              {selectedDaySymptoms.length > 0 && (
                <View style={styles.loggedBox}>
                  <Text style={styles.loggedTitle}>Logged symptoms:</Text>
                  {selectedDaySymptoms.map((item) => (
                    <Text key={item.id} style={styles.loggedItem}>
                      • {Object.keys(item.symptoms).join(', ')}
                      {item.mood ? ` (${item.mood})` : ''}
                    </Text>
                  ))}
                </View>
              )}

              <View style={styles.sideActions}>
                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={handleLogPeriodForSelectedDay}
                >
                  <Text style={styles.primaryBtnText}>
                    Log Period Starting Here
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.secondaryBtn}
                  onPress={() => router.push(`/symptoms?date=${selectedDay}`)}
                >
                  <Text style={styles.secondaryBtnText}>
                    Log Symptoms for This Day
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.sideCard}>
              <Text style={styles.sideTitle}>Legend</Text>
              <View style={styles.legendRow}>
                <View
                  style={[styles.legendDot, { backgroundColor: '#FFE4E6' }]}
                />
                <Text style={styles.legendText}>Logged period days</Text>
              </View>
              <View style={styles.legendRow}>
                <View
                  style={[styles.legendDot, { backgroundColor: '#EDE9FE' }]}
                />
                <Text style={styles.legendText}>Predicted next period</Text>
              </View>
              <View style={styles.legendRow}>
                <View
                  style={[styles.legendDot, { backgroundColor: '#D1FAE5' }]}
                />
                <Text style={styles.legendText}>Estimated ovulation day</Text>
              </View>
              <View style={styles.legendRow}>
                <View
                  style={[styles.legendDot, { backgroundColor: '#FF4D6D' }]}
                />
                <Text style={styles.legendText}>Dot = symptoms logged</Text>
              </View>

              <TouchableOpacity
                style={styles.todayBtn}
                onPress={() => {
                  setMonth(new Date());
                  setSelectedDay(todayIso);
                }}
              >
                <Text style={styles.todayBtnText}>Jump to Today</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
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
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1F1635',
  },
  pageSubtitle: {
    color: '#6B7280',
    marginTop: 4,
    marginBottom: 16,
    fontSize: 14,
  },
  noticeBanner: {
    backgroundColor: '#D1FAE5',
    padding: 12,
    borderRadius: 10,
    marginBottom: 14,
  },
  noticeText: {
    color: '#065F46',
    fontSize: 13,
    fontWeight: '600',
  },
  layout: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    alignItems: 'flex-start',
  },
  calendarCard: {
    flexGrow: 1,
    flexBasis: 420,
    maxWidth: 520,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F1635',
  },
  navBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#FFF0F3',
  },
  nav: {
    fontSize: 22,
    color: '#FF4D6D',
    fontWeight: '700',
  },
  week: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekday: {
    width: '14.285%',
    textAlign: 'center',
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.285%',
    height: 46,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayPill: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#1F1635',
  },
  period: {
    backgroundColor: '#FFE4E6',
  },
  periodText: {
    fontWeight: '700',
    color: '#E11D48',
  },
  predicted: {
    backgroundColor: '#EDE9FE',
  },
  predictedText: {
    fontWeight: '700',
    color: '#6D28D9',
  },
  ovulation: {
    backgroundColor: '#D1FAE5',
  },
  ovulationText: {
    fontWeight: '700',
    color: '#065F46',
  },
  todayRing: {
    borderWidth: 1.5,
    borderColor: '#7C3AED',
  },
  selectedRing: {
    borderWidth: 2,
    borderColor: '#FF4D6D',
  },
  symptomDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#FF4D6D',
    position: 'absolute',
    bottom: 3,
  },
  sideColumn: {
    flexGrow: 1,
    flexBasis: 280,
    gap: 14,
  },
  sideCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sideTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F1635',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 13,
    color: '#4B5563',
    marginBottom: 12,
  },
  loggedBox: {
    backgroundColor: '#FFF9FA',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  loggedTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9F1239',
    marginBottom: 4,
  },
  loggedItem: {
    fontSize: 12,
    color: '#374151',
  },
  sideActions: {
    gap: 8,
  },
  primaryBtn: {
    backgroundColor: '#FF4D6D',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  secondaryBtn: {
    backgroundColor: '#FFE4E6',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: '#E11D48',
    fontWeight: '700',
    fontSize: 13,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 9,
  },
  legendDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  legendText: {
    fontSize: 13,
    color: '#374151',
  },
  todayBtn: {
    marginTop: 8,
    backgroundColor: '#F3F4F6',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  todayBtnText: {
    color: '#1F1635',
    fontWeight: '700',
    fontSize: 13,
  },
});
