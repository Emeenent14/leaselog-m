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

import { leasesApi } from '../../api/endpoints';
import { Card, Badge, EmptyState, LoadingState } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { Lease, MoreStackParamList } from '../../types';

type Props = NativeStackScreenProps<MoreStackParamList, 'Leases'>;

export default function LeasesListScreen({ navigation }: Props) {
  const [leases, setLeases] = useState<Lease[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLeases = useCallback(async () => {
    try {
      const response = await leasesApi.list();
      setLeases(response.data.results);
    } catch (error) {
      console.error('Failed to fetch leases:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchLeases();
  }, [fetchLeases]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchLeases();
    });
    return unsubscribe;
  }, [navigation, fetchLeases]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchLeases();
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

  const renderLeaseCard = ({ item }: { item: Lease }) => (
    <Card
      style={styles.leaseCard}
      onPress={() => navigation.navigate('LeaseDetail', { id: item.id })}
    >
      <View style={styles.cardHeader}>
        <View style={styles.leaseIcon}>
          <Ionicons name="document-text" size={24} color={colors.primary[600]} />
        </View>
        <View style={styles.headerContent}>
          <Text style={styles.propertyName} numberOfLines={1}>
            {item.property_name}
            {item.unit_number && ` - Unit ${item.unit_number}`}
          </Text>
          <Text style={styles.tenantName}>{item.tenant_name}</Text>
        </View>
        <Badge
          text={item.is_active ? 'Active' : 'Inactive'}
          variant={item.is_active ? 'success' : 'secondary'}
          size="sm"
        />
      </View>

      <View style={styles.cardDivider} />

      <View style={styles.leaseDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.gray[500]} />
          <Text style={styles.detailText}>
            {formatDate(item.start_date)} - {item.end_date ? formatDate(item.end_date) : 'Month-to-Month'}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="cash-outline" size={16} color={colors.gray[500]} />
          <Text style={styles.detailText}>
            {formatCurrency(item.rent_amount)}/month
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="time-outline" size={16} color={colors.gray[500]} />
          <Text style={styles.detailText}>
            Due on day {item.rent_due_day} of each month
          </Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Badge
          text={item.lease_type === 'fixed' ? 'Fixed Term' : 'Month-to-Month'}
          variant="secondary"
          size="sm"
        />
        <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
      </View>
    </Card>
  );

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('LeaseForm', {})}
          style={styles.headerButton}
        >
          <Ionicons name="add" size={24} color={colors.text.inverse} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  if (loading) {
    return <LoadingState message="Loading leases..." />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={leases}
        renderItem={renderLeaseCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="document-text-outline"
            title="No Leases Yet"
            description="Create a lease to start tracking rent"
            actionLabel="Create Lease"
            onAction={() => navigation.navigate('LeaseForm', {})}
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
  leaseCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  leaseIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.primary[50],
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
  leaseDetails: {
    gap: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginLeft: spacing.sm,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  headerButton: {
    marginRight: spacing.sm,
    padding: spacing.xs,
  },
});
