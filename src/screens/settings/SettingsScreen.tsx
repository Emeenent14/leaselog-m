import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useAuthStore } from '../../stores/auth';
import { Card, Button } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { MoreStackParamList } from '../../types';

type Props = NativeStackScreenProps<MoreStackParamList, 'Settings'>;

export default function SettingsScreen({ navigation }: Props) {
  const { user, logout } = useAuthStore();
  const [notifications, setNotifications] = useState({
    rentReminders: true,
    latePayments: true,
    leaseExpiry: true,
    maintenance: true,
  });

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  const getInitials = () => {
    if (!user) return 'U';
    return `${user.first_name?.charAt(0) || ''}${user.last_name?.charAt(0) || ''}`.toUpperCase() || 'U';
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Profile Section */}
        <Card style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials()}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>
              {user?.first_name} {user?.last_name}
            </Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
          </View>
          <TouchableOpacity style={styles.editButton}>
            <Ionicons name="create-outline" size={20} color={colors.primary[600]} />
          </TouchableOpacity>
        </Card>

        {/* Notifications */}
        <Text style={styles.sectionTitle}>Notifications</Text>
        <Card style={styles.settingsCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="notifications-outline" size={20} color={colors.gray[600]} />
              <Text style={styles.settingLabel}>Rent Reminders</Text>
            </View>
            <Switch
              value={notifications.rentReminders}
              onValueChange={(value) => setNotifications(prev => ({ ...prev, rentReminders: value }))}
              trackColor={{ false: colors.gray[300], true: colors.primary[300] }}
              thumbColor={notifications.rentReminders ? colors.primary[600] : colors.gray[100]}
            />
          </View>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="alert-circle-outline" size={20} color={colors.gray[600]} />
              <Text style={styles.settingLabel}>Late Payment Alerts</Text>
            </View>
            <Switch
              value={notifications.latePayments}
              onValueChange={(value) => setNotifications(prev => ({ ...prev, latePayments: value }))}
              trackColor={{ false: colors.gray[300], true: colors.primary[300] }}
              thumbColor={notifications.latePayments ? colors.primary[600] : colors.gray[100]}
            />
          </View>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="calendar-outline" size={20} color={colors.gray[600]} />
              <Text style={styles.settingLabel}>Lease Expiry Reminders</Text>
            </View>
            <Switch
              value={notifications.leaseExpiry}
              onValueChange={(value) => setNotifications(prev => ({ ...prev, leaseExpiry: value }))}
              trackColor={{ false: colors.gray[300], true: colors.primary[300] }}
              thumbColor={notifications.leaseExpiry ? colors.primary[600] : colors.gray[100]}
            />
          </View>
          <View style={[styles.settingRow, styles.lastRow]}>
            <View style={styles.settingInfo}>
              <Ionicons name="construct-outline" size={20} color={colors.gray[600]} />
              <Text style={styles.settingLabel}>Maintenance Updates</Text>
            </View>
            <Switch
              value={notifications.maintenance}
              onValueChange={(value) => setNotifications(prev => ({ ...prev, maintenance: value }))}
              trackColor={{ false: colors.gray[300], true: colors.primary[300] }}
              thumbColor={notifications.maintenance ? colors.primary[600] : colors.gray[100]}
            />
          </View>
        </Card>

        {/* Account Settings */}
        <Text style={styles.sectionTitle}>Account</Text>
        <Card style={styles.settingsCard}>
          <TouchableOpacity style={styles.menuRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.gray[600]} />
              <Text style={styles.settingLabel}>Change Password</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="card-outline" size={20} color={colors.gray[600]} />
              <Text style={styles.settingLabel}>Subscription</Text>
            </View>
            <View style={styles.subscriptionBadge}>
              <Text style={styles.subscriptionText}>
                {user?.subscription_tier?.toUpperCase() || 'FREE'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.menuRow, styles.lastRow]}>
            <View style={styles.settingInfo}>
              <Ionicons name="download-outline" size={20} color={colors.gray[600]} />
              <Text style={styles.settingLabel}>Export Data</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
          </TouchableOpacity>
        </Card>

        {/* Support */}
        <Text style={styles.sectionTitle}>Support</Text>
        <Card style={styles.settingsCard}>
          <TouchableOpacity style={styles.menuRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="help-circle-outline" size={20} color={colors.gray[600]} />
              <Text style={styles.settingLabel}>Help Center</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="chatbubble-outline" size={20} color={colors.gray[600]} />
              <Text style={styles.settingLabel}>Contact Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.menuRow, styles.lastRow]}>
            <View style={styles.settingInfo}>
              <Ionicons name="document-text-outline" size={20} color={colors.gray[600]} />
              <Text style={styles.settingLabel}>Privacy Policy</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
          </TouchableOpacity>
        </Card>

        {/* Logout Button */}
        <Button
          title="Logout"
          onPress={handleLogout}
          variant="danger"
          fullWidth
          style={styles.logoutButton}
        />

        <Text style={styles.versionText}>Version 1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.default,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.primary[700],
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
  },
  profileEmail: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  editButton: {
    padding: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  settingsCard: {
    padding: 0,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingLabel: {
    fontSize: fontSize.md,
    color: colors.text.primary,
    marginLeft: spacing.md,
  },
  subscriptionBadge: {
    backgroundColor: colors.primary[100],
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  subscriptionText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    color: colors.primary[700],
  },
  logoutButton: {
    marginTop: spacing.xl,
  },
  versionText: {
    textAlign: 'center',
    fontSize: fontSize.sm,
    color: colors.gray[400],
    marginTop: spacing.lg,
  },
});
