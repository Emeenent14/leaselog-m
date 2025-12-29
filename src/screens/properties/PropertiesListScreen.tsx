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

import { propertiesApi } from '../../api/endpoints';
import { Card, Badge, getStatusVariant, formatStatus, EmptyState, LoadingState } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { Property, PropertiesStackParamList } from '../../types';

type Props = NativeStackScreenProps<PropertiesStackParamList, 'PropertiesList'>;

export default function PropertiesListScreen({ navigation }: Props) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProperties = useCallback(async () => {
    try {
      const response = await propertiesApi.list();
      setProperties(response.data.results);
    } catch (error) {
      console.error('Failed to fetch properties:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchProperties();
    });
    return unsubscribe;
  }, [navigation, fetchProperties]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProperties();
  };

  const formatAddress = (property: Property) => {
    return `${property.city}, ${property.state} ${property.zip_code}`;
  };

  const getOccupancyColor = (status: string) => {
    switch (status) {
      case 'occupied':
        return colors.success.main;
      case 'vacant':
        return colors.gray[400];
      case 'partial':
        return colors.warning.main;
      default:
        return colors.gray[400];
    }
  };

  const renderPropertyCard = ({ item }: { item: Property }) => (
    <Card
      style={styles.propertyCard}
      onPress={() => navigation.navigate('PropertyDetail', { id: item.id })}
    >
      <View style={styles.cardHeader}>
        <View style={styles.propertyIcon}>
          <Ionicons name="business" size={24} color={colors.primary[600]} />
        </View>
        <View style={styles.headerContent}>
          <Text style={styles.propertyName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.propertyAddress} numberOfLines={1}>
            {item.address_line1}
          </Text>
          <Text style={styles.propertyCity}>{formatAddress(item)}</Text>
        </View>
        <Badge
          text={formatStatus(item.status)}
          variant={getStatusVariant(item.status)}
          size="sm"
        />
      </View>

      <View style={styles.cardDivider} />

      <View style={styles.cardFooter}>
        <View style={styles.footerItem}>
          <Ionicons name="layers-outline" size={16} color={colors.gray[500]} />
          <Text style={styles.footerText}>
            {item.units_count} {item.units_count === 1 ? 'unit' : 'units'}
          </Text>
        </View>
        <View style={styles.footerItem}>
          <View
            style={[
              styles.occupancyDot,
              { backgroundColor: getOccupancyColor(item.occupancy_status) },
            ]}
          />
          <Text style={styles.footerText}>{formatStatus(item.occupancy_status)}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
      </View>
    </Card>
  );

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('PropertyForm', {})}
          style={styles.headerButton}
        >
          <Ionicons name="add" size={24} color={colors.text.inverse} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  if (loading) {
    return <LoadingState message="Loading properties..." />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={properties}
        renderItem={renderPropertyCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="business-outline"
            title="No Properties Yet"
            description="Add your first property to get started"
            actionLabel="Add Property"
            onAction={() => navigation.navigate('PropertyForm', {})}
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
  propertyCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  propertyIcon: {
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
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
  },
  propertyAddress: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  propertyCity: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
  },
  cardDivider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginVertical: spacing.md,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.lg,
  },
  footerText: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginLeft: spacing.xs,
  },
  occupancyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  headerButton: {
    marginRight: spacing.sm,
    padding: spacing.xs,
  },
});
