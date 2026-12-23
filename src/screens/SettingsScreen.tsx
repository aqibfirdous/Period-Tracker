import React, { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { AuthModal } from '../components/AuthModal';
import { MaxContentWidth } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import {
  cancelAllReminders,
  scheduleDailyCheckInReminder,
} from '../services/NotificationService';
import { storageService, AppSettings } from '../services/StorageService';
import {
  getAllConditionProfiles,
  ConditionProfile,
} from '../constants/ConditionProfiles';

const SettingsScreen: React.FC = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [profiles, setProfiles] = useState<ConditionProfile[]>([]);
  const [authVisible, setAuthVisible] = useState(false);

  const loadSettings = async () => {
    try {
      const appSettings = await storageService.getSettings();
      setSettings(appSettings);
      setProfiles(getAllConditionProfiles());
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  useEffect(() => {
    void loadSettings();
  }, []);

  const handleProfileChange = async (profileType: string) => {
    if (settings) {
      const updated = {
        ...settings,
        cycleProfileType: profileType as AppSettings['cycleProfileType'],
      };
      await storageService.saveSetting(updated);
      setSettings(updated);
    }
  };

  const handleRemindersToggle = async (value: boolean) => {
    if (settings) {
      if (value) {
        const granted = await scheduleDailyCheckInReminder(
          settings.reminderTime
        ).catch(() => false);
        if (!granted && Platform.OS !== 'web') {
          Alert.alert(
            'Permission needed',
            'Enable notification permissions in device settings to receive reminders.'
          );
        }
      } else {
        await cancelAllReminders().catch(() => undefined);
      }

      const updated = {
        ...settings,
        remindersEnabled: value,
      };
      await storageService.saveSetting(updated);
      setSettings(updated);
    }
  };

  const handleExportData = async () => {
    try {
      const data = await storageService.exportData();
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const blob = new Blob([JSON.stringify(data, null, 2)], {
          type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'period-tracker-backup.json';
        link.click();
        URL.revokeObjectURL(url);
        return;
      }
      Alert.alert(
        'Export Success',
        'Your data has been prepared. You can now save it to a file or share it.'
      );
      console.log(JSON.stringify(data, null, 2));
    } catch {
      if (Platform.OS !== 'web') {
        Alert.alert('Export Error', 'Failed to export data');
      }
    }
  };

  const handleClearData = () => {
    const performClear = async () => {
      try {
        await storageService.clearAllData();
        loadSettings();
      } catch {
        if (Platform.OS !== 'web') {
          Alert.alert('Error', 'Failed to clear data');
        }
      }
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      if (
        window.confirm(
          'Delete all locally stored cycles, symptoms, and settings?'
        )
      ) {
        performClear();
      }
      return;
    }

    Alert.alert(
      'Clear All Data',
      'Are you sure you want to permanently delete all your data? This cannot be undone.',
      [
        { text: 'Cancel', onPress: () => {} },
        { text: 'Delete', onPress: performClear, style: 'destructive' },
      ]
    );
  };

  if (!settings) {
    return (
      <View style={styles.scrollOuter}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollOuter}>
      <View style={styles.pageInner}>
        {/* Account & Sync */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account & Sync</Text>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setAuthVisible(true)}
          >
            <Ionicons
              name={user ? 'cloud-done-outline' : 'person-circle-outline'}
              size={20}
              color="#6D28D9"
            />
            <Text style={styles.actionButtonText}>
              {user
                ? `Signed in as ${user.email ?? 'Supabase user'}`
                : 'Sign In / Create Account (Supabase)'}
            </Text>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Cycle Profile Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cycle Profile</Text>
          <View style={styles.settingCard}>
            <Text style={styles.settingLabel}>Your Cycle Type</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={settings.cycleProfileType}
                onValueChange={handleProfileChange}
                style={styles.picker}
              >
                {profiles.map((profile) => (
                  <Picker.Item
                    key={profile.id}
                    label={profile.name}
                    value={profile.id}
                  />
                ))}
              </Picker>
            </View>
          </View>
        </View>

        {/* Reminders Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reminders</Text>
          <View style={styles.settingCard}>
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Enable Reminders</Text>
              <Switch
                value={settings.remindersEnabled}
                onValueChange={handleRemindersToggle}
                trackColor={{ false: '#D1D5DB', true: '#C7D2FE' }}
                thumbColor={settings.remindersEnabled ? '#8B5CF6' : '#9CA3AF'}
              />
            </View>
          </View>
        </View>

        {/* Privacy Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy & Data</Text>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleExportData}
          >
            <Ionicons name="download" size={20} color="#8B5CF6" />
            <Text style={styles.actionButtonText}>Export Data (JSON)</Text>
            <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.dangerButton]}
            onPress={handleClearData}
          >
            <Ionicons name="trash" size={20} color="#EF4444" />
            <Text style={styles.dangerButtonText}>Clear All Data</Text>
            <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.settingCard}>
            <View style={styles.aboutRow}>
              <Text style={styles.aboutLabel}>Version</Text>
              <Text style={styles.aboutValue}>1.0.0</Text>
            </View>
            <View style={styles.aboutRow}>
              <Text style={styles.aboutLabel}>Data Stored Locally</Text>
              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
            </View>
            <View style={styles.aboutRow}>
              <Text style={styles.aboutLabel}>Open Source</Text>
              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
            </View>
          </View>
        </View>

        {/* Privacy Notice */}
        <View style={styles.privacyNotice}>
          <Text style={styles.privacyText}>
            Your data is stored locally on your device and synced to Supabase
            only when you sign in.
          </Text>
        </View>
      </View>

      <AuthModal visible={authVisible} onClose={() => setAuthVisible(false)} />
    </ScrollView>
  );
};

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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  settingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F9FAFB',
  },
  picker: {
    height: 50,
    width: '100%',
  },
  actionButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  actionButtonText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  dangerButton: {
    borderColor: '#FEE2E2',
    borderWidth: 1,
  },
  dangerButtonText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#EF4444',
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomColor: '#F3F4F6',
    borderBottomWidth: 1,
  },
  aboutLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  aboutValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  privacyNotice: {
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
    borderLeftColor: '#10B981',
    borderLeftWidth: 4,
  },
  privacyText: {
    fontSize: 13,
    color: '#047857',
    lineHeight: 20,
  },
});

export default SettingsScreen;
