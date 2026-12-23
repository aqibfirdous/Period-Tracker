import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export async function requestReminderPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const perm = await window.Notification.requestPermission();
      return perm === 'granted';
    }
    return false;
  }

  const existing = await Notifications.getPermissionsAsync();
  if (existing.status === 'granted') {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.status === 'granted';
}

export async function scheduleDailyCheckInReminder(
  reminderTime = '09:00'
): Promise<boolean> {
  const [hStr, mStr] = reminderTime.split(':');
  const hour = Math.max(0, Math.min(23, Number(hStr) || 9));
  const minute = Math.max(0, Math.min(59, Number(mStr) || 0));

  const granted = await requestReminderPermissions();
  if (!granted || Platform.OS === 'web') {
    return granted;
  }

  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Daily Cycle Check-In',
      body: 'Log your mood, symptoms, and energy for accurate predictions.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });

  return true;
}

export async function schedulePeriodReminder(
  nextPeriodDate: Date
): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  const granted = await requestReminderPermissions();
  if (!granted) {
    return;
  }

  const reminderDate = new Date(nextPeriodDate);
  reminderDate.setDate(reminderDate.getDate() - 2);
  reminderDate.setHours(9, 0, 0, 0);

  if (reminderDate.getTime() <= Date.now()) {
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Period Starting Soon',
      body: 'Your next period is estimated in 2 days.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminderDate,
    },
  });
}

export async function cancelAllReminders(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  await Notifications.cancelAllScheduledNotificationsAsync();
}
