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

import { tenantsApi } from '../../api/endpoints';
import { Card, Badge, getStatusVariant, formatStatus, EmptyState, LoadingState } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { Tenant, TenantsStackParamList } from '../../types';

type Props = NativeStackScreenProps<TenantsStackParamList, 'TenantsList'>;

export default function TenantsListScreen({ navigation }: Props) {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTenants = useCallback(async () => {
    try {
      const response = await tenantsApi.list();
      setTenants(response.data.results);
    } catch (error) {
      console.error('Failed to fetch tenants:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTenants();
  }, [fetchTenants]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchTenants();
    });
    return unsubscribe;
  }, [navigation, fetchTenants]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTenants();
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const renderTenantCard = ({ item }: { item: Tenant }) => (
    <Card
      style={styles.tenantCard}
      onPress={() => navigation.navigate('TenantDetail', { id: item.id })}
    >
      <View style={styles.cardContent}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {getInitials(item.first_name, item.last_name)}
          </Text>
        </View>
        <View style={styles.tenantInfo}>
          <Text style={styles.tenantName}>
            {item.first_name} {item.last_name}
          </Text>
          <View style={styles.contactRow}>
            <Ionicons name="mail-outline" size={14} color={colors.gray[500]} />
            <Text style={styles.contactText} numberOfLines={1}>
              {item.email}
            </Text>
          </View>
          <View style={styles.contactRow}>
            <Ionicons name="call-outline" size={14} color={colors.gray[500]} />
            <Text style={styles.contactText}>{item.phone}</Text>
          </View>
        </View>
        <View style={styles.rightContent}>
          <Badge
            text={formatStatus(item.status)}
            variant={getStatusVariant(item.status)}
            size="sm"
          />
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.gray[400]}
            style={styles.chevron}
          />
        </View>
      </View>
    </Card>
  );

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('TenantForm', {})}
          style={styles.headerButton}
        >
          <Ionicons name="add" size={24} color={colors.text.inverse} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  if (loading) {
    return <LoadingState message="Loading tenants..." />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={tenants}
        renderItem={renderTenantCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="people-outline"
            title="No Tenants Yet"
            description="Add your first tenant to get started"
            actionLabel="Add Tenant"
            onAction={() => navigation.navigate('TenantForm', {})}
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
  tenantCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.primary[700],
  },
  tenantInfo: {
    flex: 1,
  },
  tenantName: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: 4,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  contactText: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginLeft: spacing.xs,
    flex: 1,
  },
  rightContent: {
    alignItems: 'flex-end',
  },
  chevron: {
    marginTop: spacing.sm,
  },
  headerButton: {
    marginRight: spacing.sm,
    padding: spacing.xs,
  },
});
