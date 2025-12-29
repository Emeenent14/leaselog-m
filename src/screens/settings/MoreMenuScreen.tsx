import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Card } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { MoreStackParamList } from '../../types';

type Props = NativeStackScreenProps<MoreStackParamList, 'MoreMenu'>;

interface MenuItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  description: string;
  screen: keyof MoreStackParamList;
  color: string;
}

const menuItems: MenuItem[] = [
  {
    icon: 'document-text',
    label: 'Leases',
    description: 'Manage lease agreements',
    screen: 'Leases',
    color: colors.primary[600],
  },
  {
    icon: 'receipt',
    label: 'Transactions',
    description: 'Track income and expenses',
    screen: 'Transactions',
    color: colors.success.main,
  },
  {
    icon: 'construct',
    label: 'Maintenance',
    description: 'Manage maintenance requests',
    screen: 'Maintenance',
    color: colors.warning.main,
  },
  {
    icon: 'settings',
    label: 'Settings',
    description: 'App preferences and account',
    screen: 'Settings',
    color: colors.gray[600],
  },
];

export default function MoreMenuScreen({ navigation }: Props) {
  const handlePress = (screen: keyof MoreStackParamList) => {
    navigation.navigate(screen as any);
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.sectionTitle}>Features</Text>
        {menuItems.map((item) => (
          <Card
            key={item.screen}
            style={styles.menuItem}
            onPress={() => handlePress(item.screen)}
          >
            <View style={[styles.iconContainer, { backgroundColor: `${item.color}15` }]}>
              <Ionicons name={item.icon} size={24} color={item.color} />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.menuDescription}>{item.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
          </Card>
        ))}

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('LeaseForm', {})}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.primary[50] }]}>
              <Ionicons name="add-circle" size={24} color={colors.primary[600]} />
            </View>
            <Text style={styles.quickLabel}>New Lease</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('TransactionForm', {})}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.success.light }]}>
              <Ionicons name="add-circle" size={24} color={colors.success.main} />
            </View>
            <Text style={styles.quickLabel}>Add Transaction</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('MaintenanceForm', {})}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.warning.light }]}>
              <Ionicons name="add-circle" size={24} color={colors.warning.main} />
            </View>
            <Text style={styles.quickLabel}>New Request</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>LeaseLog Mobile v1.0.0</Text>
        </View>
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
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.md,
    marginTop: spacing.md,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  menuContent: {
    flex: 1,
  },
  menuLabel: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
  },
  menuDescription: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  quickAction: {
    alignItems: 'center',
    flex: 1,
  },
  quickIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  quickLabel: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  versionContainer: {
    marginTop: spacing.xl,
    alignItems: 'center',
  },
  versionText: {
    fontSize: fontSize.sm,
    color: colors.gray[400],
  },
});
