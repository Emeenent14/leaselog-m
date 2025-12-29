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

import { maintenanceApi } from '../../api/endpoints';
import { Card, Badge, getStatusVariant, formatStatus, EmptyState, LoadingState } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { MaintenanceRequest, MoreStackParamList } from '../../types';

type Props = NativeStackScreenProps<MoreStackParamList, 'Maintenance'>;

export default function MaintenanceListScreen({ navigation }: Props) {
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRequests = useCallback(async () => {
    try {
      const response = await maintenanceApi.list();
      setRequests(response.data.results);
    } catch (error) {
      console.error('Failed to fetch maintenance requests:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchRequests();
    });
    return unsubscribe;
  }, [navigation, fetchRequests]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchRequests();
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM d, yyyy');
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'emergency':
        return { name: 'alert-circle', color: colors.error.main };
      case 'high':
        return { name: 'arrow-up-circle', color: colors.error.main };
      case 'medium':
        return { name: 'remove-circle', color: colors.warning.main };
      case 'low':
        return { name: 'arrow-down-circle', color: colors.gray[400] };
      default:
        return { name: 'help-circle', color: colors.gray[400] };
    }
  };

  const renderRequestCard = ({ item }: { item: MaintenanceRequest }) => {
    const priorityIcon = getPriorityIcon(item.priority);

    return (
      <Card
        style={styles.requestCard}
        onPress={() => navigation.navigate('MaintenanceDetail', { id: item.id })}
      >
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <Ionicons
              name={priorityIcon.name as any}
              size={20}
              color={priorityIcon.color}
            />
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
          </View>
          <Badge
            text={formatStatus(item.status)}
            variant={getStatusVariant(item.status)}
            size="sm"
          />
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.cardFooter}>
          <View style={styles.footerItem}>
            <Ionicons name="business-outline" size={14} color={colors.gray[500]} />
            <Text style={styles.footerText} numberOfLines={1}>
              {item.property_name}
              {item.unit_number && ` - Unit ${item.unit_number}`}
            </Text>
          </View>
          <View style={styles.footerItem}>
            <Ionicons name="pricetag-outline" size={14} color={colors.gray[500]} />
            <Text style={styles.footerText}>{formatStatus(item.category)}</Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <Badge
            text={formatStatus(item.priority)}
            variant={getStatusVariant(item.priority)}
            size="sm"
          />
          <Text style={styles.dateText}>{formatDate(item.created_at)}</Text>
        </View>
      </Card>
    );
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('MaintenanceForm', {})}
          style={styles.headerButton}
        >
          <Ionicons name="add" size={24} color={colors.text.inverse} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  if (loading) {
    return <LoadingState message="Loading requests..." />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={requests}
        renderItem={renderRequestCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="construct-outline"
            title="No Maintenance Requests"
            description="Create a request to track maintenance issues"
            actionLabel="New Request"
            onAction={() => navigation.navigate('MaintenanceForm', {})}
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
  requestCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
    marginLeft: spacing.xs,
    flex: 1,
  },
  description: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  cardFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginLeft: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  dateText: {
    fontSize: fontSize.xs,
    color: colors.gray[400],
  },
  headerButton: {
    marginRight: spacing.sm,
    padding: spacing.xs,
  },
});
