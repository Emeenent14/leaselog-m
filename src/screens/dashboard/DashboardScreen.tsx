import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { reportsApi } from '../../api/endpoints';
import { Card, LoadingState, Badge, getStatusVariant } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight, shadows } from '../../utils/theme';
import type { DashboardSummary } from '../../types';

export default function DashboardScreen() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      setError(null);
      const response = await reportsApi.getDashboardSummary();
      setSummary(response.data);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboard();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercent = (value: number) => {
    return `${Math.round(value)}%`;
  };

  if (loading) {
    return <LoadingState message="Loading dashboard..." />;
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color={colors.error.main} />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchDashboard}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Portfolio Overview */}
        <Text style={styles.sectionTitle}>Portfolio Overview</Text>
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Ionicons name="business-outline" size={24} color={colors.primary[600]} />
            <Text style={styles.statValue}>{summary?.total_properties || 0}</Text>
            <Text style={styles.statLabel}>Properties</Text>
          </Card>
          <Card style={styles.statCard}>
            <Ionicons name="layers-outline" size={24} color={colors.primary[600]} />
            <Text style={styles.statValue}>{summary?.total_units || 0}</Text>
            <Text style={styles.statLabel}>Units</Text>
          </Card>
          <Card style={styles.statCard}>
            <Ionicons name="people-outline" size={24} color={colors.primary[600]} />
            <Text style={styles.statValue}>{summary?.total_tenants || 0}</Text>
            <Text style={styles.statLabel}>Tenants</Text>
          </Card>
        </View>

        {/* Occupancy */}
        <Card style={styles.occupancyCard}>
          <View style={styles.occupancyHeader}>
            <Text style={styles.cardTitle}>Occupancy Rate</Text>
            <Badge
              text={formatPercent(summary?.occupancy_rate || 0)}
              variant={
                (summary?.occupancy_rate || 0) >= 90
                  ? 'success'
                  : (summary?.occupancy_rate || 0) >= 70
                  ? 'warning'
                  : 'error'
              }
            />
          </View>
          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressBar,
                { width: `${summary?.occupancy_rate || 0}%` },
              ]}
            />
          </View>
          <Text style={styles.occupancyText}>
            {summary?.occupied_units || 0} of {summary?.total_units || 0} units occupied
          </Text>
        </Card>

        {/* Financial Summary */}
        <Text style={styles.sectionTitle}>Monthly Financials</Text>
        <Card style={styles.financialCard}>
          <View style={styles.financialRow}>
            <View style={styles.financialItem}>
              <View style={[styles.financialIcon, { backgroundColor: colors.success.light }]}>
                <Ionicons name="trending-up" size={20} color={colors.success.dark} />
              </View>
              <View>
                <Text style={styles.financialLabel}>Expected Rent</Text>
                <Text style={styles.financialValue}>
                  {formatCurrency(summary?.monthly_expected_rent || 0)}
                </Text>
              </View>
            </View>
            <View style={styles.financialItem}>
              <View style={[styles.financialIcon, { backgroundColor: colors.info.light }]}>
                <Ionicons name="wallet" size={20} color={colors.info.dark} />
              </View>
              <View>
                <Text style={styles.financialLabel}>Collected</Text>
                <Text style={styles.financialValue}>
                  {formatCurrency(summary?.monthly_collected_rent || 0)}
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.financialDivider} />
          <View style={styles.financialRow}>
            <View style={styles.financialItem}>
              <View style={[styles.financialIcon, { backgroundColor: colors.error.light }]}>
                <Ionicons name="trending-down" size={20} color={colors.error.dark} />
              </View>
              <View>
                <Text style={styles.financialLabel}>Expenses</Text>
                <Text style={styles.financialValue}>
                  {formatCurrency(summary?.monthly_expenses || 0)}
                </Text>
              </View>
            </View>
            <View style={styles.financialItem}>
              <View style={[styles.financialIcon, { backgroundColor: colors.primary[100] }]}>
                <Ionicons name="stats-chart" size={20} color={colors.primary[700]} />
              </View>
              <View>
                <Text style={styles.financialLabel}>Net Income</Text>
                <Text
                  style={[
                    styles.financialValue,
                    { color: (summary?.net_income || 0) >= 0 ? colors.success.main : colors.error.main },
                  ]}
                >
                  {formatCurrency(summary?.net_income || 0)}
                </Text>
              </View>
            </View>
          </View>
        </Card>

        {/* Alerts */}
        <Text style={styles.sectionTitle}>Alerts</Text>
        <View style={styles.alertsContainer}>
          {(summary?.overdue_payments || 0) > 0 && (
            <Card style={styles.alertCard}>
              <View style={[styles.alertIcon, { backgroundColor: colors.error.light }]}>
                <Ionicons name="alert-circle" size={20} color={colors.error.main} />
              </View>
              <View style={styles.alertContent}>
                <Text style={styles.alertTitle}>Overdue Payments</Text>
                <Text style={styles.alertText}>
                  {summary?.overdue_payments} payment(s) are past due
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
            </Card>
          )}

          {(summary?.upcoming_lease_expirations || 0) > 0 && (
            <Card style={styles.alertCard}>
              <View style={[styles.alertIcon, { backgroundColor: colors.warning.light }]}>
                <Ionicons name="calendar" size={20} color={colors.warning.dark} />
              </View>
              <View style={styles.alertContent}>
                <Text style={styles.alertTitle}>Lease Expirations</Text>
                <Text style={styles.alertText}>
                  {summary?.upcoming_lease_expirations} lease(s) expiring soon
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
            </Card>
          )}

          {(summary?.open_maintenance_requests || 0) > 0 && (
            <Card style={styles.alertCard}>
              <View style={[styles.alertIcon, { backgroundColor: colors.info.light }]}>
                <Ionicons name="construct" size={20} color={colors.info.dark} />
              </View>
              <View style={styles.alertContent}>
                <Text style={styles.alertTitle}>Maintenance Requests</Text>
                <Text style={styles.alertText}>
                  {summary?.open_maintenance_requests} open request(s)
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
            </Card>
          )}

          {(summary?.overdue_payments || 0) === 0 &&
            (summary?.upcoming_lease_expirations || 0) === 0 &&
            (summary?.open_maintenance_requests || 0) === 0 && (
              <Card style={styles.noAlertsCard}>
                <Ionicons name="checkmark-circle" size={32} color={colors.success.main} />
                <Text style={styles.noAlertsText}>All caught up! No pending alerts.</Text>
              </Card>
            )}
        </View>

        {/* Collection Rate */}
        <Card style={styles.collectionCard}>
          <Text style={styles.cardTitle}>Collection Rate</Text>
          <View style={styles.collectionContent}>
            <Text style={styles.collectionPercent}>
              {formatPercent(summary?.collection_rate || 0)}
            </Text>
            <Text style={styles.collectionLabel}>of expected rent collected this month</Text>
          </View>
        </Card>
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
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.md,
  },
  statValue: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    color: colors.text.primary,
    marginTop: spacing.sm,
  },
  statLabel: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  occupancyCard: {
    marginTop: spacing.md,
  },
  occupancyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: colors.gray[200],
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: colors.primary[600],
    borderRadius: 4,
  },
  occupancyText: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.sm,
  },
  financialCard: {
    padding: spacing.md,
  },
  financialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  financialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  financialIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  financialLabel: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
  },
  financialValue: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
  },
  financialDivider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginVertical: spacing.md,
  },
  alertsContainer: {
    gap: spacing.sm,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
  },
  alertText: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  noAlertsCard: {
    alignItems: 'center',
    padding: spacing.lg,
  },
  noAlertsText: {
    fontSize: fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.sm,
  },
  collectionCard: {
    marginTop: spacing.md,
    alignItems: 'center',
  },
  collectionContent: {
    alignItems: 'center',
    marginTop: spacing.md,
  },
  collectionPercent: {
    fontSize: 48,
    fontWeight: fontWeight.bold,
    color: colors.primary[600],
  },
  collectionLabel: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  errorText: {
    fontSize: fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary[600],
    borderRadius: 8,
  },
  retryText: {
    color: colors.text.inverse,
    fontWeight: fontWeight.semibold,
  },
});
