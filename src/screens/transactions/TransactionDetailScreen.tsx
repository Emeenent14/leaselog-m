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

import { transactionsApi } from '../../api/endpoints';
import { Card, Badge, LoadingState } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { Transaction, MoreStackParamList } from '../../types';

type Props = NativeStackScreenProps<MoreStackParamList, 'TransactionDetail'>;

export default function TransactionDetailScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTransaction = async () => {
    try {
      const response = await transactionsApi.get(id);
      setTransaction(response.data);
    } catch (error) {
      console.error('Failed to fetch transaction:', error);
      Alert.alert('Error', 'Failed to load transaction details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTransaction();
  }, [id]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTransaction();
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await transactionsApi.delete(id);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete transaction');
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

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity
            onPress={() => navigation.navigate('TransactionForm', { id })}
            style={styles.headerButton}
          >
            <Ionicons name="create-outline" size={22} color={colors.text.inverse} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.headerButton}>
            <Ionicons name="trash-outline" size={22} color={colors.text.inverse} />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, id]);

  if (loading) {
    return <LoadingState message="Loading transaction..." />;
  }

  if (!transaction) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color={colors.error.main} />
        <Text style={styles.errorText}>Transaction not found</Text>
      </View>
    );
  }

  const isIncome = transaction.transaction_type === 'income';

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
            <View
              style={[
                styles.typeIcon,
                { backgroundColor: isIncome ? colors.success.light : colors.error.light },
              ]}
            >
              <Ionicons
                name={isIncome ? 'trending-up' : 'trending-down'}
                size={28}
                color={isIncome ? colors.success.dark : colors.error.dark}
              />
            </View>
            <View style={styles.headerInfo}>
              <Badge
                text={isIncome ? 'Income' : 'Expense'}
                variant={isIncome ? 'success' : 'error'}
              />
              <Text
                style={[
                  styles.amount,
                  { color: isIncome ? colors.success.main : colors.error.main },
                ]}
              >
                {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
              </Text>
            </View>
          </View>
          <Text style={styles.description}>{transaction.description}</Text>
          <Text style={styles.date}>{formatDate(transaction.date)}</Text>
        </Card>

        {/* Details */}
        <Text style={styles.sectionTitle}>Details</Text>
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="pricetag-outline" size={20} color={colors.gray[500]} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Category</Text>
              <Text style={styles.infoValue}>{transaction.category_name}</Text>
            </View>
          </View>
          {transaction.property_name && (
            <View style={styles.infoRow}>
              <Ionicons name="business-outline" size={20} color={colors.gray[500]} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Property</Text>
                <Text style={styles.infoValue}>{transaction.property_name}</Text>
              </View>
            </View>
          )}
          {transaction.vendor && (
            <View style={styles.infoRow}>
              <Ionicons name="storefront-outline" size={20} color={colors.gray[500]} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Vendor</Text>
                <Text style={styles.infoValue}>{transaction.vendor}</Text>
              </View>
            </View>
          )}
          {transaction.payment_method && (
            <View style={styles.infoRow}>
              <Ionicons name="card-outline" size={20} color={colors.gray[500]} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Payment Method</Text>
                <Text style={styles.infoValue}>{transaction.payment_method}</Text>
              </View>
            </View>
          )}
          {transaction.reference_number && (
            <View style={styles.infoRow}>
              <Ionicons name="document-text-outline" size={20} color={colors.gray[500]} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Reference</Text>
                <Text style={styles.infoValue}>{transaction.reference_number}</Text>
              </View>
            </View>
          )}
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={20} color={colors.gray[500]} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Tax Year</Text>
              <Text style={styles.infoValue}>{transaction.tax_year}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="checkbox-outline" size={20} color={colors.gray[500]} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Tax Deductible</Text>
              <Text style={styles.infoValue}>
                {transaction.is_tax_deductible ? 'Yes' : 'No'}
              </Text>
            </View>
          </View>
        </Card>

        {/* Notes */}
        {transaction.notes && (
          <>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Card style={styles.notesCard}>
              <Text style={styles.notesText}>{transaction.notes}</Text>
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
  headerButtons: {
    flexDirection: 'row',
  },
  headerButton: {
    marginLeft: spacing.md,
    padding: spacing.xs,
  },
  headerCard: {
    padding: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  typeIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  headerInfo: {
    flex: 1,
  },
  amount: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    marginTop: spacing.xs,
  },
  description: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
  },
  date: {
    fontSize: fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.xs,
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
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  infoContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  infoLabel: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
  },
  infoValue: {
    fontSize: fontSize.md,
    color: colors.text.primary,
    marginTop: 2,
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
