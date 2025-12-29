import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { format } from 'date-fns';

import { leasesApi } from '../../api/endpoints';
import { Card, Badge, LoadingState, Button } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { Lease, MoreStackParamList } from '../../types';

type Props = NativeStackScreenProps<MoreStackParamList, 'LeaseDetail'>;

export default function LeaseDetailScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const [lease, setLease] = useState<Lease | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLease = async () => {
    try {
      const response = await leasesApi.get(id);
      setLease(response.data);
    } catch (error) {
      console.error('Failed to fetch lease:', error);
      Alert.alert('Error', 'Failed to load lease details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLease();
  }, [id]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchLease();
  };

  const handleTerminate = () => {
    Alert.alert(
      'Terminate Lease',
      'Are you sure you want to terminate this lease?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Terminate',
          style: 'destructive',
          onPress: async () => {
            try {
              await leasesApi.terminate(id, new Date().toISOString().split('T')[0]);
              fetchLease();
            } catch (error) {
              Alert.alert('Error', 'Failed to terminate lease');
            }
          },
        },
      ]
    );
  };

  const handleRenew = () => {
    Alert.alert(
      'Renew Lease',
      'Extend this lease for another term?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Renew',
          onPress: async () => {
            try {
              await leasesApi.renew(id, {});
              fetchLease();
              Alert.alert('Success', 'Lease renewed successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to renew lease');
            }
          },
        },
      ]
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return format(new Date(dateString), 'MMMM d, yyyy');
  };

  if (loading) {
    return <LoadingState message="Loading lease..." />;
  }

  if (!lease) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color={colors.error.main} />
        <Text style={styles.errorText}>Lease not found</Text>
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
        {/* Header Card */}
        <Card style={styles.headerCard}>
          <View style={styles.headerRow}>
            <View style={styles.leaseIcon}>
              <Ionicons name="document-text" size={32} color={colors.primary[600]} />
            </View>
            <View style={styles.headerInfo}>
              <Text style={styles.propertyName}>
                {lease.property_name}
                {lease.unit_number && ` - Unit ${lease.unit_number}`}
              </Text>
              <Text style={styles.tenantName}>{lease.tenant_name}</Text>
              <Badge
                text={lease.is_active ? 'Active' : 'Inactive'}
                variant={lease.is_active ? 'success' : 'secondary'}
              />
            </View>
          </View>
        </Card>

        {/* Lease Terms */}
        <Text style={styles.sectionTitle}>Lease Terms</Text>
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Lease Type</Text>
              <Text style={styles.infoValue}>
                {lease.lease_type === 'fixed' ? 'Fixed Term' : 'Month-to-Month'}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Auto Renew</Text>
              <Text style={styles.infoValue}>{lease.auto_renew ? 'Yes' : 'No'}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Start Date</Text>
              <Text style={styles.infoValue}>{formatDate(lease.start_date)}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>End Date</Text>
              <Text style={styles.infoValue}>{formatDate(lease.end_date)}</Text>
            </View>
          </View>
        </Card>

        {/* Financial Details */}
        <Text style={styles.sectionTitle}>Financial Details</Text>
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Monthly Rent</Text>
              <Text style={[styles.infoValue, styles.rentAmount]}>
                {formatCurrency(lease.rent_amount)}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Security Deposit</Text>
              <Text style={styles.infoValue}>{formatCurrency(lease.security_deposit)}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Due Day</Text>
              <Text style={styles.infoValue}>Day {lease.rent_due_day}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Grace Period</Text>
              <Text style={styles.infoValue}>{lease.grace_period_days} days</Text>
            </View>
          </View>
        </Card>

        {/* Late Fee Info */}
        <Text style={styles.sectionTitle}>Late Fee Policy</Text>
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Fee Type</Text>
              <Text style={styles.infoValue}>
                {lease.late_fee_type === 'fixed'
                  ? 'Fixed Amount'
                  : lease.late_fee_type === 'percentage'
                  ? 'Percentage'
                  : 'Daily Rate'}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Fee Amount</Text>
              <Text style={styles.infoValue}>
                {lease.late_fee_type === 'percentage'
                  ? `${lease.late_fee_amount}%`
                  : formatCurrency(lease.late_fee_amount)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Additional Tenants */}
        {lease.additional_tenants && lease.additional_tenants.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Additional Tenants</Text>
            <Card style={styles.infoCard}>
              {lease.additional_tenants.map((at) => (
                <View key={at.id} style={styles.additionalTenant}>
                  <Ionicons name="person-outline" size={18} color={colors.gray[500]} />
                  <Text style={styles.additionalTenantName}>{at.tenant_name}</Text>
                </View>
              ))}
            </Card>
          </>
        )}

        {/* Notes */}
        {lease.notes && (
          <>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Card style={styles.notesCard}>
              <Text style={styles.notesText}>{lease.notes}</Text>
            </Card>
          </>
        )}

        {/* Actions */}
        {lease.is_active && (
          <View style={styles.actions}>
            <Button
              title="Renew Lease"
              onPress={handleRenew}
              variant="outline"
              style={styles.actionButton}
            />
            <Button
              title="Terminate Lease"
              onPress={handleTerminate}
              variant="danger"
              style={styles.actionButton}
            />
          </View>
        )}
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
  headerCard: {
    padding: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leaseIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  headerInfo: {
    flex: 1,
  },
  propertyName: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.text.primary,
  },
  tenantName: {
    fontSize: fontSize.md,
    color: colors.text.secondary,
    marginVertical: spacing.xs,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  infoCard: {
    padding: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  infoItem: {
    flex: 1,
  },
  infoLabel: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.text.primary,
  },
  rentAmount: {
    color: colors.primary[600],
    fontSize: fontSize.lg,
  },
  additionalTenant: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  additionalTenantName: {
    fontSize: fontSize.md,
    color: colors.text.primary,
    marginLeft: spacing.sm,
  },
  notesCard: {
    padding: spacing.md,
  },
  notesText: {
    fontSize: fontSize.md,
    color: colors.text.secondary,
    lineHeight: 22,
  },
  actions: {
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  actionButton: {
    width: '100%',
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
  },
});
