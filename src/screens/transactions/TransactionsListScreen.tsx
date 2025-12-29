import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { format } from 'date-fns';

import { transactionsApi } from '../../api/endpoints';
import { Card, Badge, EmptyState, LoadingState } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { Transaction, MoreStackParamList } from '../../types';

type Props = NativeStackScreenProps<MoreStackParamList, 'Transactions'>;

export default function TransactionsListScreen({ navigation }: Props) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTransactions = useCallback(async () => {
    try {
      const response = await transactionsApi.list();
      setTransactions(response.data.results);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchTransactions();
    });
    return unsubscribe;
  }, [navigation, fetchTransactions]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTransactions();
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

  const renderTransactionCard = ({ item }: { item: Transaction }) => {
    const isIncome = item.transaction_type === 'income';

    return (
      <Card
        style={styles.transactionCard}
        onPress={() => navigation.navigate('TransactionDetail', { id: item.id })}
      >
        <View style={styles.cardContent}>
          <View
            style={[
              styles.typeIcon,
              { backgroundColor: isIncome ? colors.success.light : colors.error.light },
            ]}
          >
            <Ionicons
              name={isIncome ? 'trending-up' : 'trending-down'}
              size={20}
              color={isIncome ? colors.success.dark : colors.error.dark}
            />
          </View>
          <View style={styles.transactionInfo}>
            <Text style={styles.description} numberOfLines={1}>
              {item.description}
            </Text>
            <Text style={styles.category}>{item.category_name}</Text>
            <Text style={styles.date}>{formatDate(item.date)}</Text>
          </View>
          <View style={styles.amountContainer}>
            <Text
              style={[
                styles.amount,
                { color: isIncome ? colors.success.main : colors.error.main },
              ]}
            >
              {isIncome ? '+' : '-'}{formatCurrency(item.amount)}
            </Text>
            {item.property_name && (
              <Text style={styles.propertyName} numberOfLines={1}>
                {item.property_name}
              </Text>
            )}
          </View>
        </View>
      </Card>
    );
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('TransactionForm', {})}
          style={styles.headerButton}
        >
          <Ionicons name="add" size={24} color={colors.text.inverse} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  if (loading) {
    return <LoadingState message="Loading transactions..." />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={transactions}
        renderItem={renderTransactionCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="receipt-outline"
            title="No Transactions Yet"
            description="Add income and expenses to track your finances"
            actionLabel="Add Transaction"
            onAction={() => navigation.navigate('TransactionForm', {})}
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
  transactionCard: {
    marginBottom: spacing.sm,
    padding: spacing.md,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  transactionInfo: {
    flex: 1,
  },
  description: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.text.primary,
  },
  category: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  date: {
    fontSize: fontSize.xs,
    color: colors.gray[400],
    marginTop: 2,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  propertyName: {
    fontSize: fontSize.xs,
    color: colors.text.secondary,
    marginTop: 2,
    maxWidth: 100,
  },
  headerButton: {
    marginRight: spacing.sm,
    padding: spacing.xs,
  },
});
