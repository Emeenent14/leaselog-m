import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { format } from 'date-fns';

import { paymentsApi } from '../../api/endpoints';
import { Card, Badge, getStatusVariant, formatStatus, EmptyState, LoadingState } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { RentPayment, PaymentsStackParamList } from '../../types';

type Props = NativeStackScreenProps<PaymentsStackParamList, 'PaymentsList'>;

export default function PaymentsListScreen({ navigation }: Props) {
  const [payments, setPayments] = useState<RentPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPayments = useCallback(async () => {
    try {
      const response = await paymentsApi.list();
      setPayments(response.data.results);
    } catch (error) {
      console.error('Failed to fetch payments:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchPayments();
    });
    return unsubscribe;
  }, [navigation, fetchPayments]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPayments();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM d, yyyy');
  };

  const renderPaymentCard = ({ item }: { item: RentPayment }) => {
    const remaining = item.amount_due - item.amount_paid;
    const hasLateFee = item.late_fee_applied > 0 && !item.late_fee_waived;

    return (
      <Card
        style={styles.paymentCard}
        onPress={() => navigation.navigate('PaymentDetail', { id: item.id })}
      >
        <View style={styles.cardHeader}>
          <View style={styles.paymentIcon}>
            <Ionicons
              name={item.status === 'paid' ? 'checkmark-circle' : 'time'}
              size={24}
              color={item.status === 'paid' ? colors.success.main : colors.warning.main}
            />
          </View>
          <View style={styles.headerContent}>
            <Text style={styles.propertyName} numberOfLines={1}>
              {item.property_name}
            </Text>
            <Text style={styles.tenantName}>{item.tenant_name}</Text>
          </View>
          <Badge
            text={formatStatus(item.status)}
            variant={getStatusVariant(item.status)}
            size="sm"
          />
        </View>

        <View style={styles.cardDivider} />

        <View style={styles.paymentDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Due Date</Text>
            <Text style={styles.detailValue}>{formatDate(item.due_date)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Amount Due</Text>
            <Text style={styles.detailValue}>{formatCurrency(item.amount_due)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Amount Paid</Text>
            <Text style={[styles.detailValue, { color: colors.success.main }]}>
              {formatCurrency(item.amount_paid)}
            </Text>
          </View>
          {remaining > 0 && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Remaining</Text>
              <Text style={[styles.detailValue, { color: colors.error.main }]}>
                {formatCurrency(remaining)}
              </Text>
            </View>
          )}
          {hasLateFee && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Late Fee</Text>
              <Text style={[styles.detailValue, { color: colors.error.main }]}>
                {formatCurrency(item.late_fee_applied)}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.cardFooter}>
          {item.status !== 'paid' && (
            <Text style={styles.recordPaymentText}>Tap to record payment</Text>
          )}
          <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
        </View>
      </Card>
    );
  };

  if (loading) {
    return <LoadingState message="Loading payments..." />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={payments}
        renderItem={renderPaymentCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="cash-outline"
            title="No Payments Yet"
            description="Rent payments will appear here once you create leases"
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.default,
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
  paymentCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  paymentIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  headerContent: {
    flex: 1,
    marginRight: spacing.sm,
  },
  propertyName: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
  },
  tenantName: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  cardDivider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginVertical: spacing.md,
  },
  paymentDetails: {
    gap: spacing.xs,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
  },
  detailValue: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.text.primary,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  recordPaymentText: {
    fontSize: fontSize.sm,
    color: colors.primary[600],
    fontWeight: fontWeight.medium,
  },
});
