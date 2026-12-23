import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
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
import { useRouter } from 'expo-router';
import { AuthModal } from '../components/AuthModal';
import { MaxContentWidth } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import {
  getActiveHealthArticles,
  type HealthArticle,
} from '../data/health-articles';
import {
  askLocalAssistant,
  type AssistantReply,
  fetchWikipediaHealthSummary,
  SUGGESTED_QUESTIONS,
} from '../services/LocalAssistantService';
import { PredictionEngine, PredictionResult } from '../services/PredictionEngine';
import { schedulePeriodReminder } from '../services/NotificationService';
import { CycleRecord, storageService } from '../services/StorageService';
import { syncCycleToSupabase } from '../services/SupabaseService';
import { getCyclePhaseInfo } from '../utils/cycle-phase';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [cycles, setCycles] = useState<CycleRecord[]>([]);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [isLoggingPeriod, setIsLoggingPeriod] = useState(false);
  const [flowIntensity, setFlowIntensity] = useState<
    'light' | 'medium' | 'heavy'
  >('medium');
  const [selectedArticle, setSelectedArticle] = useState<HealthArticle | null>(
    null
  );
  const [assistantVisible, setAssistantVisible] = useState(false);
  const [assistantQuery, setAssistantQuery] = useState('');
  const chatScrollRef = useRef<ScrollView>(null);
  const msgCounterRef = useRef(0);
  const [chatMessages, setChatMessages] = useState<
    {
      id: string;
      role: 'user' | 'assistant';
      text?: string;
      reply?: AssistantReply;
    }[]
  >([]);
  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [enteredWorkspace, setEnteredWorkspace] = useState(false);
  const [profileType, setProfileType] = useState<
    'standard' | 'pcos' | 'irregular' | 'menopause'
  >('standard');

  const calculateCycleLength = (start: Date, end: Date): number => {
    return Math.max(
      1,
      Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    );
  };

  const loadData = async () => {
    try {
      const settings = await storageService.getSettings();
      const activeProfile = settings?.cycleProfileType ?? 'standard';
      setProfileType(activeProfile);

      const cycleData = await storageService.getCycles();
      setCycles(cycleData);

      if (cycleData.length > 0) {
        const convertedCycles = cycleData.map((c) => ({
          id: c.id,
          startDate: new Date(c.startDate),
          endDate: new Date(c.endDate),
          flowIntensity: c.flowIntensity,
          anomalies: c.anomalies,
          cycleLength: calculateCycleLength(
            new Date(c.startDate),
            new Date(c.endDate)
          ),
          notes: c.notes,
        }));

        const engine = new PredictionEngine(activeProfile, convertedCycles);
        const pred = engine.predict();
        setPrediction(pred);
        if (settings?.remindersEnabled) {
          schedulePeriodReminder(pred.nextPeriodDate).catch(() => undefined);
        }
      } else {
        setPrediction(null);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const notify = (title: string, message: string) => {
    setStatusBanner(`${title}: ${message}`);
    if (Platform.OS !== 'web') {
      Alert.alert(title, message);
    }
  };

  const handleLogPeriod = async (daysAgo = 0) => {
    try {
      const start = new Date();
      start.setDate(start.getDate() - daysAgo);
      const end = new Date(start);
      end.setDate(end.getDate() + 5);

      const payload = {
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        flowIntensity,
        anomalies: [] as string[],
      };

      const newCycle = await storageService.saveCycle(payload);
      if (user) {
        syncCycleToSupabase(user.id, payload).catch(() => undefined);
      }

      setCycles((prev) => [newCycle, ...prev]);
      setEnteredWorkspace(true);
      setIsLoggingPeriod(false);
      notify('Period logged', 'Your cycle ring and predictions are updated.');
      loadData();
    } catch (error) {
      notify('Error', 'Failed to log period.');
      console.error('Error logging period:', error);
    }
  };

  const formatDate = (date: Date | string): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const daysUntilPeriod = prediction
    ? Math.round(
        (prediction.nextPeriodDate.getTime() - new Date().getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : null;

  const phaseInfo = useMemo(
    () =>
      getCyclePhaseInfo(
        cycles,
        prediction?.cycleLengthEstimate ?? 28,
        new Date()
      ),
    [cycles, prediction?.cycleLengthEstimate]
  );

  const activeArticles = useMemo(() => getActiveHealthArticles(4), []);

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split('@')[0] ||
    'there';

  const showDashboard = Boolean(user || cycles.length > 0 || enteredWorkspace);

  const openAssistantChat = () => {
    if (chatMessages.length === 0) {
      setChatMessages([
        {
          id: 'welcome',
          role: 'assistant',
          reply: askLocalAssistant('', phaseInfo),
        },
      ]);
    }
    setAssistantVisible(true);
  };

  const sendAssistantMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      return;
    }
    const localReply = askLocalAssistant(trimmed, phaseInfo);
    msgCounterRef.current += 1;
    const userId = `u-${msgCounterRef.current}`;
    msgCounterRef.current += 1;
    const botId = `a-${msgCounterRef.current}`;
    const userMsg = {
      id: userId,
      role: 'user' as const,
      text: trimmed,
    };
    const botMsg = {
      id: botId,
      role: 'assistant' as const,
      reply: localReply,
    };
    setChatMessages((prev) => [...prev, userMsg, botMsg]);
    setAssistantQuery('');

    if (localReply.usedFallback) {
      fetchWikipediaHealthSummary(trimmed).then((wikiReply) => {
        if (!wikiReply) {
          return;
        }
        msgCounterRef.current += 1;
        setChatMessages((prev) => [
          ...prev,
          {
            id: `w-${msgCounterRef.current}`,
            role: 'assistant',
            reply: wikiReply,
          },
        ]);
      });
    }
  };

  const assistantChatBody = (
    <>
      <View style={styles.assistantHeader}>
        <View style={styles.assistantBadge}>
          <Ionicons name="shield-checkmark" size={13} color="#065F46" />
          <Text style={styles.assistantBadgeText}>100% Offline Assistant</Text>
        </View>
        <TouchableOpacity onPress={() => setAssistantVisible(false)}>
          <Ionicons name="close" size={22} color="#6B7280" />
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={chatScrollRef}
        style={styles.assistantAnswerScroll}
        onContentSizeChange={() =>
          chatScrollRef.current?.scrollToEnd({ animated: true })
        }
      >
        {chatMessages.map((msg) =>
          msg.role === 'user' ? (
            <View key={msg.id} style={styles.userBubble}>
              <Text style={styles.userBubbleText}>{msg.text}</Text>
            </View>
          ) : msg.reply ? (
            <View key={msg.id} style={styles.botBubble}>
              <Text style={styles.articleSectionHeading}>
                {msg.reply.topic}
              </Text>
              {msg.reply.phaseNote && (
                <Text style={styles.phaseNoteText}>{msg.reply.phaseNote}</Text>
              )}
              {msg.reply.paragraphs.map((p, idx) => (
                <Text key={idx} style={styles.articleBullet}>
                  {p}
                </Text>
              ))}
              <View
                style={[
                  styles.doctorCallout,
                  msg.reply.isUrgent && styles.urgentCallout,
                ]}
              >
                <Text style={styles.doctorCalloutTitle}>
                  {msg.reply.isUrgent ? 'Important Medical Advice' : 'Next Step'}
                </Text>
                <Text style={styles.doctorCalloutText}>
                  {msg.reply.actionTip}
                </Text>
              </View>
              {msg.reply.suggestNearbyCare && (
                <TouchableOpacity
                  style={styles.careLinkBtn}
                  onPress={() => {
                    setAssistantVisible(false);
                    router.push('/care');
                  }}
                >
                  <Text style={styles.careLinkBtnText}>
                    Find Nearby Doctors &amp; Pharmacies &rarr;
                  </Text>
                </TouchableOpacity>
              )}
              {msg.reply.relatedTopics && msg.reply.relatedTopics.length > 0 && (
                <View style={styles.relatedRow}>
                  {msg.reply.relatedTopics.map((topic) => (
                    <TouchableOpacity
                      key={topic}
                      style={styles.relatedChip}
                      onPress={() => sendAssistantMessage(topic)}
                    >
                      <Text style={styles.relatedChipText}>
                        Related: {topic}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          ) : null
        )}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.suggestedScroll}
        contentContainerStyle={styles.suggestedRow}
      >
        {SUGGESTED_QUESTIONS.map((q) => (
          <TouchableOpacity
            key={q}
            style={styles.suggestedChip}
            onPress={() => sendAssistantMessage(q)}
          >
            <Text style={styles.suggestedChipText}>{q}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.assistantInputRow}>
        <TextInput
          value={assistantQuery}
          onChangeText={setAssistantQuery}
          placeholder="Ask about cramps, PCOS, late period..."
          placeholderTextColor="#9CA3AF"
          style={styles.assistantInput}
          returnKeyType="send"
          onSubmitEditing={() => sendAssistantMessage(assistantQuery)}
        />
        <TouchableOpacity
          style={styles.assistantSendBtn}
          onPress={() => sendAssistantMessage(assistantQuery)}
        >
          <Text style={styles.assistantSendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <View style={styles.screenRoot}>
    <ScrollView contentContainerStyle={styles.scrollOuter}>
      <View style={styles.pageInner}>
        {!showDashboard ? (
          /* Flo-Inspired SaaS Landing Page */
          <View>
            <View style={styles.landingHero}>
              <View style={styles.landingHeroLeft}>
                <View style={styles.pillBadge}>
                  <Ionicons name="heart" size={14} color="#FF4D6D" />
                  <Text style={styles.pillBadgeText}>
                    Jammu &amp; Kashmir’s First Offline-First Period Tracker
                  </Text>
                </View>

                <Text style={styles.landingTitle}>
                  Built for every district, tehsil &amp; village—works offline.
                </Text>

                <Text style={styles.landingSubtitle}>
                  Track your cycle, ask our 100% offline health assistant, and
                  locate nearby doctors (Female/Male) and 24/7 pharmacies across
                  all of Jammu &amp; Kashmir—with optional Supabase cloud sync.
                </Text>

                <View style={styles.landingCtas}>
                  <TouchableOpacity
                    style={styles.ctaPrimary}
                    onPress={() => setAuthModalVisible(true)}
                  >
                    <Text style={styles.ctaPrimaryText}>Get Started Free</Text>
                    <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.ctaSecondary}
                    onPress={() => setEnteredWorkspace(true)}
                  >
                    <Text style={styles.ctaSecondaryText}>
                      Open Tracker Locally
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Flo-style Cycle Wheel Preview Card */}
              <View style={styles.previewCard}>
                <View style={styles.ringOuterPreview}>
                  <View style={styles.ringInnerPreview}>
                    <Text style={styles.ringEyebrow}>PERIOD IN</Text>
                    <Text style={styles.ringBigText}>4 Days</Text>
                    <View style={styles.ringPhasePill}>
                      <Text style={styles.ringPhasePillText}>
                        Luteal Phase • Day 24
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.previewStats}>
                  <View style={styles.previewStatBox}>
                    <Text style={styles.previewStatVal}>Low</Text>
                    <Text style={styles.previewStatLbl}>Fertility</Text>
                  </View>
                  <View style={styles.previewStatBox}>
                    <Text style={styles.previewStatVal}>Live Map</Text>
                    <Text style={styles.previewStatLbl}>Nearby Care</Text>
                  </View>
                  <View style={styles.previewStatBox}>
                    <Text style={styles.previewStatVal}>Private</Text>
                    <Text style={styles.previewStatLbl}>Supabase Sync</Text>
                  </View>
                </View>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Designed around your cycle</Text>
            <View style={styles.featureGrid}>
              <TouchableOpacity
                style={styles.featureCard}
                onPress={() => setEnteredWorkspace(true)}
              >
                <View
                  style={[styles.actionIcon, { backgroundColor: '#FFE4E6' }]}
                >
                  <Ionicons name="sync-outline" size={20} color="#E11D48" />
                </View>
                <Text style={styles.featureTitle}>Cycle Phase Ring</Text>
                <Text style={styles.featureDesc}>
                  See your exact cycle day, phase, and adaptive predictions for
                  Standard or PCOS profiles.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.featureCard}
                onPress={() => router.push('/care')}
              >
                <View
                  style={[styles.actionIcon, { backgroundColor: '#FCE7F3' }]}
                >
                  <Ionicons name="location-outline" size={20} color="#BE185D" />
                </View>
                <Text style={styles.featureTitle}>
                  Nearby Doctors & Pharmacies
                </Text>
                <Text style={styles.featureDesc}>
                  Locate real clinics and 24/7 pharmacies near you, with Male /
                  Female doctor filtering.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.featureCard}
                onPress={() => router.push('/symptoms')}
              >
                <View
                  style={[styles.actionIcon, { backgroundColor: '#EDE9FE' }]}
                >
                  <Ionicons name="happy-outline" size={20} color="#6D28D9" />
                </View>
                <Text style={styles.featureTitle}>Mood, Energy & Symptoms</Text>
                <Text style={styles.featureDesc}>
                  Tap any calendar day or log daily cramps, mood, and energy in
                  seconds.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.featureCard}
                onPress={() => setAuthModalVisible(true)}
              >
                <View
                  style={[styles.actionIcon, { backgroundColor: '#D1FAE5' }]}
                >
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={20}
                    color="#047857"
                  />
                </View>
                <Text style={styles.featureTitle}>Cloud Sync & Privacy</Text>
                <Text style={styles.featureDesc}>
                  Sign in with Supabase to sync across your phone and browser,
                  or stay 100% local.
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          /* Flo-Inspired Active Dashboard */
          <View>
            <View style={styles.heroHeader}>
              <View style={styles.heroTextBlock}>
                <View style={styles.syncBadge}>
                  <View
                    style={[
                      styles.syncDot,
                      user ? styles.syncDotOnline : styles.syncDotLocal,
                    ]}
                  />
                  <Text style={styles.syncBadgeText}>
                    {user ? 'Supabase Synced' : 'Local Mode'}
                  </Text>
                </View>
                <Text style={styles.greeting}>Hi, {displayName}</Text>
                <Text style={styles.subtitle}>
                  Today is Cycle Day {phaseInfo.cycleDay} •{' '}
                  {phaseInfo.phaseLabel}
                </Text>
              </View>

              {Platform.OS !== 'web' && (
                <TouchableOpacity
                  style={styles.accountPill}
                  onPress={() => setAuthModalVisible(true)}
                >
                  <Ionicons
                    name={user ? 'person-circle' : 'log-in-outline'}
                    size={18}
                    color="#E11D48"
                  />
                  <Text style={styles.accountPillText}>
                    {user ? 'Account' : 'Sign In'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {statusBanner && (
              <View style={styles.statusBanner}>
                <Text style={styles.statusBannerText}>{statusBanner}</Text>
              </View>
            )}

            {/* Primary Flo Ring + Phase Insight Row */}
            <View style={styles.grid}>
              <View style={styles.ringCard}>
                <View
                  style={[
                    styles.ringCircle,
                    { borderColor: phaseInfo.phaseColor },
                  ]}
                >
                  <Text style={styles.ringDayLabel}>
                    CYCLE DAY {phaseInfo.cycleDay}
                  </Text>
                  <Text style={styles.ringMainValue}>
                    {daysUntilPeriod !== null
                      ? daysUntilPeriod > 0
                        ? `${daysUntilPeriod} days`
                        : daysUntilPeriod === 0
                        ? 'Today'
                        : `${Math.abs(daysUntilPeriod)}d late`
                      : 'Start'}
                  </Text>
                  <Text style={styles.ringSubLabel}>
                    {daysUntilPeriod !== null
                      ? 'until next period'
                      : 'log period'}
                  </Text>
                </View>

                <View style={styles.ringMetaRow}>
                  <View
                    style={[
                      styles.phaseBadge,
                      { backgroundColor: phaseInfo.phaseBg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.phaseBadgeText,
                        { color: phaseInfo.phaseColor },
                      ]}
                    >
                      {phaseInfo.phaseLabel}
                    </Text>
                  </View>
                  <View style={styles.fertilityBadge}>
                    <Text style={styles.fertilityBadgeText}>
                      Fertility: {phaseInfo.pregnancyChance}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.logPeriodBtn}
                  onPress={() => setIsLoggingPeriod(true)}
                >
                  <Ionicons name="water" size={18} color="#FFFFFF" />
                  <Text style={styles.logPeriodBtnText}>Log Period</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.insightColumn}>
                <View style={styles.phaseTipCard}>
                  <View style={styles.tipHeader}>
                    <Ionicons
                      name="sparkles-outline"
                      size={18}
                      color="#E11D48"
                    />
                    <Text style={styles.tipTitle}>Today’s Phase Insight</Text>
                  </View>
                  <Text style={styles.tipBody}>{phaseInfo.dailyTip}</Text>
                  <TouchableOpacity
                    style={styles.tipActionBtn}
                    onPress={() => router.push('/symptoms')}
                  >
                    <Text style={styles.tipActionText}>
                      Log Today’s Symptoms &rarr;
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.overviewCard}>
                  <Text style={styles.cardTitle}>Cycle Overview</Text>
                  <View style={styles.metricRow}>
                    <Text style={styles.metricLabel}>Next Period</Text>
                    <Text style={styles.metricValue}>
                      {prediction
                        ? formatDate(prediction.nextPeriodDate)
                        : 'Not logged yet'}
                    </Text>
                  </View>
                  <View style={styles.metricRow}>
                    <Text style={styles.metricLabel}>Est. Ovulation</Text>
                    <Text style={styles.metricValue}>
                      {prediction
                        ? formatDate(prediction.ovulationDate)
                        : '—'}
                    </Text>
                  </View>
                  <View style={styles.metricRow}>
                    <Text style={styles.metricLabel}>Profile / Length</Text>
                    <Text style={styles.metricValue}>
                      {profileType.toUpperCase()} •{' '}
                      {prediction ? `${prediction.cycleLengthEstimate}d` : '28d'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Quick Actions */}
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.actionsGrid}>
              <TouchableOpacity
                style={styles.actionTile}
                onPress={() => router.push('/symptoms')}
              >
                <View
                  style={[styles.actionIcon, { backgroundColor: '#FFE4E6' }]}
                >
                  <Ionicons name="pulse-outline" size={20} color="#E11D48" />
                </View>
                <Text style={styles.actionTitle}>Log Symptoms</Text>
                <Text style={styles.actionDesc}>
                  Cramps, mood & energy
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionTile}
                onPress={() => router.push('/care')}
              >
                <View
                  style={[styles.actionIcon, { backgroundColor: '#FCE7F3' }]}
                >
                  <Ionicons name="medkit-outline" size={20} color="#BE185D" />
                </View>
                <Text style={styles.actionTitle}>Nearby Care</Text>
                <Text style={styles.actionDesc}>
                  Doctors (M/F) & pharmacies
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionTile}
                onPress={() => router.push('/calendar')}
              >
                <View
                  style={[styles.actionIcon, { backgroundColor: '#EDE9FE' }]}
                >
                  <Ionicons name="calendar-outline" size={20} color="#6D28D9" />
                </View>
                <Text style={styles.actionTitle}>Calendar</Text>
                <Text style={styles.actionDesc}>
                  Tap any day to log
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionTile}
                onPress={() => router.push('/analytics')}
              >
                <View
                  style={[styles.actionIcon, { backgroundColor: '#D1FAE5' }]}
                >
                  <Ionicons
                    name="bar-chart-outline"
                    size={20}
                    color="#047857"
                  />
                </View>
                <Text style={styles.actionTitle}>Analytics</Text>
                <Text style={styles.actionDesc}>Cycle averages & trends</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionTile}
                onPress={openAssistantChat}
              >
                <View
                  style={[styles.actionIcon, { backgroundColor: '#DBEAFE' }]}
                >
                  <Ionicons
                    name="chatbubble-ellipses-outline"
                    size={20}
                    color="#1D4ED8"
                  />
                </View>
                <Text style={styles.actionTitle}>Offline Assistant</Text>
                <Text style={styles.actionDesc}>
                  Local Q&amp;A, zero internet
                </Text>
              </TouchableOpacity>
            </View>

            {/* Health Library */}
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Health Library</Text>
              <View style={styles.refreshBadge}>
                <Ionicons name="time-outline" size={12} color="#6D28D9" />
                <Text style={styles.refreshBadgeText}>
                  Refreshes every 2 days
                </Text>
              </View>
            </View>
            <View style={styles.articlesGrid}>
              {activeArticles.map((article) => (
                <TouchableOpacity
                  key={article.id}
                  style={styles.articleCard}
                  onPress={() => setSelectedArticle(article)}
                >
                  <View
                    style={[
                      styles.articleTag,
                      { backgroundColor: article.accentBg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.articleTagText,
                        { color: article.accentColor },
                      ]}
                    >
                      {article.category} • {article.readTime}
                    </Text>
                  </View>
                  <Text style={styles.articleTitle}>{article.title}</Text>
                  <Text style={styles.articleSummary}>{article.summary}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Recent Cycles */}
            <View style={styles.recentCard}>
              <Text style={styles.cardTitle}>Recent Cycles</Text>
              {cycles.length > 0 ? (
                cycles.slice(0, 4).map((cycle) => (
                  <View key={cycle.id} style={styles.cycleItem}>
                    <View>
                      <Text style={styles.cycleDate}>
                        {formatDate(cycle.startDate)}
                      </Text>
                      <Text style={styles.cycleSub}>
                        Ended {formatDate(cycle.endDate)}
                      </Text>
                    </View>
                    <View style={styles.flowPill}>
                      <Text style={styles.flowPillText}>
                        {cycle.flowIntensity.charAt(0).toUpperCase() +
                          cycle.flowIntensity.slice(1)}{' '}
                        flow
                      </Text>
                    </View>
                  </View>
                ))
              ) : (
                <Text style={styles.emptySubtext}>
                  No cycles logged yet. Tap &ldquo;Log Period&rdquo; above to
                  start your cycle ring.
                </Text>
              )}
            </View>
          </View>
        )}
      </View>

      {/* Log Period Modal with Flow Selector */}
      <Modal
        visible={isLoggingPeriod}
        transparent
        animationType="fade"
        onRequestClose={() => setIsLoggingPeriod(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Log Period Start</Text>
            <Text style={styles.modalLabel}>Flow Intensity</Text>
            <View style={styles.flowSelectorRow}>
              {(['light', 'medium', 'heavy'] as const).map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.flowOption,
                    flowIntensity === level && styles.flowOptionActive,
                  ]}
                  onPress={() => setFlowIntensity(level)}
                >
                  <Text
                    style={[
                      styles.flowOptionText,
                      flowIntensity === level && styles.flowOptionTextActive,
                    ]}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => handleLogPeriod(0)}
            >
              <Text style={styles.modalButtonText}>Started Today</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalButtonSecondary}
              onPress={() => handleLogPeriod(1)}
            >
              <Text style={styles.modalButtonSecondaryText}>
                Started Yesterday
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => setIsLoggingPeriod(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Article Reader Modal */}
      <Modal
        visible={Boolean(selectedArticle)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedArticle(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.articleModalCard}>
            {selectedArticle && (
              <>
                <View
                  style={[
                    styles.articleTag,
                    { backgroundColor: selectedArticle.accentBg },
                  ]}
                >
                  <Text
                    style={[
                      styles.articleTagText,
                      { color: selectedArticle.accentColor },
                    ]}
                  >
                    {selectedArticle.category} • {selectedArticle.readTime}
                  </Text>
                </View>
                <Text style={styles.articleModalTitle}>
                  {selectedArticle.title}
                </Text>
                <ScrollView
                  style={styles.articleScroll}
                  showsVerticalScrollIndicator={false}
                >
                  {selectedArticle.sections.map((section, sIdx) => (
                    <View key={sIdx} style={styles.articleSection}>
                      <Text style={styles.articleSectionHeading}>
                        {section.heading}
                      </Text>
                      {section.points.map((pt, pIdx) => (
                        <Text key={pIdx} style={styles.articleBullet}>
                          • {pt}
                        </Text>
                      ))}
                    </View>
                  ))}
                  <View style={styles.doctorCallout}>
                    <Text style={styles.doctorCalloutTitle}>
                      When to see a doctor
                    </Text>
                    <Text style={styles.doctorCalloutText}>
                      {selectedArticle.whenToSeeDoctor}
                    </Text>
                  </View>
                </ScrollView>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={() => setSelectedArticle(null)}
                >
                  <Text style={styles.modalButtonText}>Done Reading</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      <AuthModal
        visible={authModalVisible}
        onClose={() => setAuthModalVisible(false)}
      />
    </ScrollView>

      {/* Chat Assistant: Bottom-Right Widget on Web, Full Sheet on Mobile */}
      {assistantVisible && Platform.OS === 'web' ? (
        <View style={styles.floatingChatWindow}>{assistantChatBody}</View>
      ) : (
        <TouchableOpacity
          style={styles.floatingChatBtn}
          onPress={openAssistantChat}
          accessibilityLabel="Chat with Health Assistant"
        >
          <Ionicons name="chatbubble-ellipses" size={20} color="#FFFFFF" />
          <Text style={styles.floatingChatText}>Chat Assistant</Text>
        </TouchableOpacity>
      )}

      {Platform.OS !== 'web' && (
        <Modal
          visible={assistantVisible}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setAssistantVisible(false)}
        >
          <KeyboardAvoidingView
            style={styles.mobileChatSheet}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            {assistantChatBody}
          </KeyboardAvoidingView>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: '#FFF9FA',
  },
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
  /* Landing */
  landingHero: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 28,
    marginBottom: 36,
    marginTop: 8,
  },
  landingHeroLeft: {
    flex: 1,
    minWidth: 290,
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#FFE4E6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 14,
  },
  pillBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E11D48',
  },
  landingTitle: {
    fontSize: 34,
    fontWeight: '800',
    color: '#1F1635',
    lineHeight: 42,
  },
  landingSubtitle: {
    fontSize: 16,
    color: '#4B5563',
    lineHeight: 24,
    marginTop: 12,
    marginBottom: 22,
  },
  landingCtas: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  ctaPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FF4D6D',
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 12,
  },
  ctaPrimaryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  ctaSecondary: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 12,
  },
  ctaSecondaryText: {
    color: '#1F1635',
    fontWeight: '600',
    fontSize: 15,
  },
  previewCard: {
    flex: 1,
    minWidth: 290,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 24,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    alignItems: 'center',
  },
  ringOuterPreview: {
    width: 196,
    height: 196,
    borderRadius: 98,
    borderWidth: 10,
    borderColor: '#FF4D6D',
    backgroundColor: '#FFF0F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  ringInnerPreview: {
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  ringEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9D174D',
    letterSpacing: 0.8,
  },
  ringBigText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1F1635',
    marginTop: 4,
  },
  ringPhasePill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  ringPhasePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#E11D48',
  },
  previewStats: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
  },
  previewStatBox: {
    flex: 1,
    backgroundColor: '#FFF9FA',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    alignItems: 'center',
  },
  previewStatVal: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1F1635',
  },
  previewStatLbl: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  featureCard: {
    flexGrow: 1,
    flexBasis: 250,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#F3E8FF',
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F1635',
  },
  featureDesc: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
    lineHeight: 19,
  },
  /* Dashboard */
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  heroTextBlock: {
    flex: 1,
  },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FCE7F3',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    marginBottom: 8,
  },
  syncDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  syncDotOnline: {
    backgroundColor: '#10B981',
  },
  syncDotLocal: {
    backgroundColor: '#FF4D6D',
  },
  syncBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#4B5563',
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1F1635',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  accountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFE4E6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  accountPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#E11D48',
  },
  statusBanner: {
    backgroundColor: '#D1FAE5',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  statusBannerText: {
    color: '#065F46',
    fontSize: 13,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 24,
  },
  ringCard: {
    flexGrow: 1,
    flexBasis: 300,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    alignItems: 'center',
  },
  ringCircle: {
    width: 184,
    height: 184,
    borderRadius: 92,
    borderWidth: 10,
    backgroundColor: '#FFF9FA',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  ringDayLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.8,
  },
  ringMainValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1F1635',
    marginTop: 4,
  },
  ringSubLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  ringMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
    marginBottom: 16,
  },
  phaseBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  phaseBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  fertilityBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  fertilityBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  logPeriodBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FF4D6D',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 22,
    width: '100%',
  },
  logPeriodBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  insightColumn: {
    flexGrow: 1,
    flexBasis: 320,
    gap: 14,
  },
  phaseTipCard: {
    backgroundColor: '#FFF0F3',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#9F1239',
  },
  tipBody: {
    fontSize: 14,
    color: '#4C0519',
    lineHeight: 20,
  },
  tipActionBtn: {
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  tipActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#E11D48',
  },
  overviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F1635',
    marginBottom: 10,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  metricLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  metricValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1F1635',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1F1635',
    marginBottom: 12,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  actionTile: {
    flexGrow: 1,
    flexBasis: 200,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  actionIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F1635',
  },
  actionDesc: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  articlesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  articleCard: {
    flexGrow: 1,
    flexBasis: 240,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  articleTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 8,
  },
  articleTagText: {
    fontSize: 11,
    fontWeight: '700',
  },
  articleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F1635',
    lineHeight: 20,
  },
  articleSummary: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    lineHeight: 17,
  },
  recentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cycleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  cycleDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F1635',
  },
  cycleSub: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  flowPill: {
    backgroundColor: '#FFE4E6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  flowPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#E11D48',
  },
  emptySubtext: {
    fontSize: 13,
    color: '#6B7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17,24,39,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 22,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F1635',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  flowSelectorRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  flowOption: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  flowOptionActive: {
    backgroundColor: '#FFE4E6',
    borderColor: '#FF4D6D',
  },
  flowOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4B5563',
  },
  flowOptionTextActive: {
    color: '#E11D48',
  },
  modalButton: {
    backgroundColor: '#FF4D6D',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  modalButtonSecondary: {
    backgroundColor: '#FFE4E6',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  modalButtonSecondaryText: {
    color: '#E11D48',
    fontWeight: '700',
    fontSize: 14,
  },
  modalCancel: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  modalCancelText: {
    color: '#6B7280',
    fontWeight: '600',
    fontSize: 14,
  },
  articleModalCard: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
  },
  articleModalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1F1635',
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  refreshBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  refreshBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6D28D9',
  },
  articleScroll: {
    maxHeight: 380,
    marginBottom: 14,
  },
  articleSection: {
    marginBottom: 14,
  },
  articleSectionHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F1635',
    marginBottom: 6,
  },
  articleBullet: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 6,
  },
  doctorCallout: {
    backgroundColor: '#FFF0F3',
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#FF4D6D',
  },
  doctorCalloutTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9F1239',
    marginBottom: 4,
  },
  doctorCalloutText: {
    fontSize: 13,
    color: '#4C0519',
    lineHeight: 19,
  },
  assistantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  assistantBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  assistantBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065F46',
  },
  assistantInputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  assistantInput: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#1F1635',
  },
  assistantSendBtn: {
    backgroundColor: '#FF4D6D',
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  assistantSendText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  suggestedScroll: {
    flexGrow: 0,
    flexShrink: 0,
    maxHeight: 42,
    marginBottom: 8,
  },
  suggestedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  suggestedChip: {
    backgroundColor: '#FFF0F3',
    borderWidth: 1,
    borderColor: '#FECDD3',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  suggestedChipText: {
    fontSize: 12,
    color: '#9F1239',
    fontWeight: '600',
  },
  assistantAnswerScroll: {
    flex: 1,
    marginBottom: 8,
  },
  phaseNoteText: {
    fontSize: 12,
    color: '#6D28D9',
    fontWeight: '600',
    marginBottom: 8,
  },
  urgentCallout: {
    backgroundColor: '#FEE2E2',
    borderLeftColor: '#DC2626',
  },
  careLinkBtn: {
    marginTop: 10,
    alignItems: 'center',
    paddingVertical: 10,
    backgroundColor: '#FFE4E6',
    borderRadius: 10,
  },
  careLinkBtnText: {
    color: '#E11D48',
    fontWeight: '700',
    fontSize: 13,
  },
  relatedRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  relatedChip: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
  },
  relatedChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6D28D9',
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#FF4D6D',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginBottom: 10,
    maxWidth: '85%',
  },
  userBubbleText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  botBubble: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  mobileChatSheet: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 18,
    paddingTop: 24,
  },
  floatingChatWindow: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 370,
    maxWidth: '92%',
    height: 480,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 10,
  },
  floatingChatBtn: {
    position: 'absolute',
    right: 22,
    bottom: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FF4D6D',
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 6,
  },
  floatingChatText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
