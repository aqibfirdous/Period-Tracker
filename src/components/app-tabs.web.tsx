import { useState } from 'react';
import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { Pressable, View, StyleSheet, Text } from 'react-native';

import { AuthModal } from '@/components/AuthModal';
import { useAuth } from '@/context/AuthContext';
import { MaxContentWidth, Spacing } from '@/constants/theme';

export default function AppTabs() {
  return (
    <Tabs style={styles.root}>
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="home" href="/" asChild>
            <TabButton>Home</TabButton>
          </TabTrigger>
          <TabTrigger name="calendar" href="/calendar" asChild>
            <TabButton>Calendar</TabButton>
          </TabTrigger>
          <TabTrigger name="symptoms" href="/symptoms" asChild>
            <TabButton>Symptoms</TabButton>
          </TabTrigger>
          <TabTrigger name="analytics" href="/analytics" asChild>
            <TabButton>Analytics</TabButton>
          </TabTrigger>
          <TabTrigger name="care" href="/care" asChild>
            <TabButton>Care</TabButton>
          </TabTrigger>
          <TabTrigger name="settings" href="/settings" asChild>
            <TabButton>Settings</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>

      <View style={styles.contentWrapper}>
        <TabSlot style={{ flex: 1, width: '100%' }} />
      </View>
    </Tabs>
  );
}

export function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  return (
    <Pressable {...props} style={({ pressed }) => pressed && styles.pressed}>
      <View
        style={[
          styles.tabButtonView,
          isFocused ? styles.tabButtonActive : styles.tabButtonInactive,
        ]}
      >
        <Text
          style={[
            styles.tabButtonText,
            isFocused ? styles.tabButtonTextActive : styles.tabButtonTextInactive,
          ]}
        >
          {children}
        </Text>
      </View>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const { user } = useAuth();
  const [authVisible, setAuthVisible] = useState(false);

  return (
    <View {...props} style={styles.tabListContainer}>
      <View style={styles.innerContainer}>
        <Text style={styles.brandText}>Period Tracker</Text>
        <View style={styles.navLinks}>{props.children}</View>
        <Pressable
          style={[styles.authBtn, user && styles.authBtnSignedIn]}
          onPress={() => setAuthVisible(true)}
        >
          <Text style={[styles.authBtnText, user && styles.authBtnTextSignedIn]}>
            {user ? user.email?.split('@')[0] || 'Account' : 'Sign In'}
          </Text>
        </Pressable>
      </View>
      <AuthModal visible={authVisible} onClose={() => setAuthVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFF9FA',
  },
  tabListContainer: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#FCE7F3',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
  },
  innerContainer: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  brandText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FF4D6D',
  },
  navLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  contentWrapper: {
    flex: 1,
    width: '100%',
  },
  pressed: {
    opacity: 0.75,
  },
  tabButtonView: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  tabButtonActive: {
    backgroundColor: '#FFE4E6',
  },
  tabButtonInactive: {
    backgroundColor: 'transparent',
  },
  tabButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  tabButtonTextActive: {
    color: '#E11D48',
  },
  tabButtonTextInactive: {
    color: '#4B5563',
  },
  authBtn: {
    backgroundColor: '#FF4D6D',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
  },
  authBtnSignedIn: {
    backgroundColor: '#FFE4E6',
  },
  authBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  authBtnTextSignedIn: {
    color: '#E11D48',
  },
});
