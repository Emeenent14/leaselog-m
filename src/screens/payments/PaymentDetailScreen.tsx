import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { format } from 'date-fns';

import { paymentsApi } from '../../api/endpoints';
import { Card, Badge, getStatusVariant, formatStatus, LoadingState, Button } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { RentPayment, PaymentsStackParamList } from '../../types';

type Props = NativeStackScreenProps<PaymentsStackParamList, 'PaymentDetail'>;

export default function PaymentDetailScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const [payment, setPayment] = useState<RentPayment | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPayment = async () => {
    try {
      const response = await paymentsApi.get(id);
      setPayment(response.data);
    } catch (error) {
      console.error('Failed to fetch payment:', error);
      Alert.alert('Error', 'Failed to load payment details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPayment();
  }, [id]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchPayment();
    });
    return unsubscribe;
  }, [navigation]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPayment();
  };

  const handleApplyLateFee = async () => {
    try {
      await paymentsApi.applyLateFee(id);
      fetchPayment();
      Alert.alert('Success', 'Late fee applied');
    } catch (error) {
      Alert.alert('Error', 'Failed to apply late fee');
    }
  };

  const handleWaiveLateFee = async () => {
    Alert.alert(
      'Waive Late Fee',
      'Are you sure you want to waive the late fee?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Waive',
          onPress: async () => {
            try {
              await paymentsApi.waiveLateFee(id);
              fetchPayment();
              Alert.alert('Success', 'Late fee waived');
            } catch (error) {
              Alert.alert('Error', 'Failed to waive late fee');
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
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMMM d, yyyy');
  };

  if (loading) {
    return <LoadingState message="Loading payment..." />;
  }

  if (!payment) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color={colors.error.main} />
        <Text style={styles.errorText}>Payment not found</Text>
      </View>
    );
  }

  const remaining = payment.amount_due - payment.amount_paid;
  const hasLateFee = payment.late_fee_applied > 0;
  const canApplyLateFee = payment.status === 'overdue' && !hasLateFee;
  const canWaiveLateFee = hasLateFee && !payment.late_fee_waived;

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
          <View style={styles.statusRow}>
            <Badge
              text={formatStatus(payment.status)}
              variant={getStatusVariant(payment.status)}
            />
            {payment.late_fee_waived && (
              <Badge text="Late Fee Waived" variant="secondary" />
            )}
          </View>
          <Text style={styles.propertyName}>{payment.property_name}</Text>
          <Text style={styles.tenantName}>{payment.tenant_name}</Text>
          <Text style={styles.dueDate}>Due: {formatDate(payment.due_date)}</Text>
        </Card>

        {/* Amount Summary */}
        <Card style={styles.amountCard}>
          <View style={styles.amountRow}>
            <View style={styles.amountItem}>
              <Text style={styles.amountLabel}>Amount Due</Text>
              <Text style={styles.amountValue}>{formatCurrency(payment.amount_due)}</Text>
            </View>
            <View style={styles.amountDivider} />
            <View style={styles.amountItem}>
              <Text style={styles.amountLabel}>Amount Paid</Text>
              <Text style={[styles.amountValue, { color: colors.success.main }]}>
                {formatCurrency(payment.amount_paid)}
              </Text>
            </View>
          </View>

          {remaining > 0 && (
            <View style={styles.remainingContainer}>
              <Text style={styles.remainingLabel}>Remaining Balance</Text>
              <Text style={styles.remainingValue}>{formatCurrency(remaining)}</Text>
            </View>
          )}

          {hasLateFee && (
            <View style={styles.lateFeeContainer}>
              <Ionicons name="warning" size={18} color={colors.warning.dark} />
              <Text style={styles.lateFeeText}>
                Late Fee: {formatCurrency(payment.late_fee_applied)}
                {payment.late_fee_waived && ' (Waived)'}
              </Text>
            </View>
          )}
        </Card>

        {/* Actions */}
        {payment.status !== 'paid' && (
          <View style={styles.actions}>
            <Button
              title="Record Payment"
              onPress={() => navigation.navigate('RecordPayment', { id })}
              fullWidth
              style={styles.recordButton}
            />

            {canApplyLateFee && (
              <Button
                title="Apply Late Fee"
                onPress={handleApplyLateFee}
                variant="outline"
                fullWidth
              />
            )}

            {canWaiveLateFee && (
              <Button
                title="Waive Late Fee"
                onPress={handleWaiveLateFee}
                variant="ghost"
                fullWidth
              />
            )}
          </View>
        )}

        {/* Notes */}
        {payment.notes && (
          <>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Card style={styles.notesCard}>
              <Text style={styles.notesText}>{payment.notes}</Text>
            </Card>
          </>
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
  statusRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  propertyName: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.text.primary,
  },
  tenantName: {
    fontSize: fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  dueDate: {
    fontSize: fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.sm,
  },
  amountCard: {
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountItem: {
    flex: 1,
    alignItems: 'center',
  },
  amountDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border.light,
  },
  amountLabel: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  amountValue: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.text.primary,
  },
  remainingContainer: {
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    alignItems: 'center',
  },
  remainingLabel: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
  },
  remainingValue: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    color: colors.error.main,
    marginTop: spacing.xs,
  },
  lateFeeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    padding: spacing.sm,
    backgroundColor: colors.warning.light,
    borderRadius: 8,
  },
  lateFeeText: {
    fontSize: fontSize.sm,
    color: colors.warning.dark,
    fontWeight: fontWeight.medium,
    marginLeft: spacing.xs,
  },
  actions: {
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  recordButton: {
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  notesCard: {
    padding: spacing.md,
  },
  notesText: {
    fontSize: fontSize.md,
    color: colors.text.secondary,
    lineHeight: 22,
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
