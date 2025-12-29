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

import { propertiesApi } from '../../api/endpoints';
import { Card, Badge, getStatusVariant, formatStatus, LoadingState, Button } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { Property, Unit, PropertiesStackParamList } from '../../types';

type Props = NativeStackScreenProps<PropertiesStackParamList, 'PropertyDetail'>;

export default function PropertyDetailScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const [property, setProperty] = useState<Property | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProperty = async () => {
    try {
      const [propertyRes, unitsRes] = await Promise.all([
        propertiesApi.get(id),
        propertiesApi.listUnits(id),
      ]);
      setProperty(propertyRes.data);
      setUnits(unitsRes.data);
    } catch (error) {
      console.error('Failed to fetch property:', error);
      Alert.alert('Error', 'Failed to load property details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProperty();
  }, [id]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProperty();
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Property',
      'Are you sure you want to delete this property? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await propertiesApi.delete(id);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete property');
            }
          },
        },
      ]
    );
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity
            onPress={() => navigation.navigate('PropertyForm', { id })}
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
    return <LoadingState message="Loading property..." />;
  }

  if (!property) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color={colors.error.main} />
        <Text style={styles.errorText}>Property not found</Text>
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
            <View style={styles.propertyIcon}>
              <Ionicons name="business" size={32} color={colors.primary[600]} />
            </View>
            <View style={styles.headerInfo}>
              <Text style={styles.propertyName}>{property.name}</Text>
              <Badge
                text={formatStatus(property.status)}
                variant={getStatusVariant(property.status)}
              />
            </View>
          </View>
          <View style={styles.addressContainer}>
            <Ionicons name="location-outline" size={18} color={colors.gray[500]} />
            <Text style={styles.addressText}>
              {property.address_line1}
              {property.address_line2 && `, ${property.address_line2}`}
            </Text>
          </View>
          <Text style={styles.cityText}>
            {property.city}, {property.state} {property.zip_code}
          </Text>
        </Card>

        {/* Property Info */}
        <Text style={styles.sectionTitle}>Property Information</Text>
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Type</Text>
              <Text style={styles.infoValue}>{formatStatus(property.property_type)}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Units</Text>
              <Text style={styles.infoValue}>{property.units_count}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Occupancy</Text>
              <Text style={styles.infoValue}>{formatStatus(property.occupancy_status)}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Current Value</Text>
              <Text style={styles.infoValue}>{formatCurrency(property.current_value)}</Text>
            </View>
          </View>
        </Card>

        {/* Financial Info */}
        <Text style={styles.sectionTitle}>Financial Details</Text>
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Purchase Price</Text>
              <Text style={styles.infoValue}>{formatCurrency(property.purchase_price)}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Purchase Date</Text>
              <Text style={styles.infoValue}>{property.purchase_date || '-'}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Mortgage</Text>
              <Text style={styles.infoValue}>{formatCurrency(property.mortgage_payment)}/mo</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Insurance</Text>
              <Text style={styles.infoValue}>{formatCurrency(property.insurance_payment)}/mo</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>HOA</Text>
              <Text style={styles.infoValue}>{formatCurrency(property.hoa_payment)}/mo</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Property Tax</Text>
              <Text style={styles.infoValue}>{formatCurrency(property.property_tax)}/yr</Text>
            </View>
          </View>
        </Card>

        {/* Units */}
        <Text style={styles.sectionTitle}>Units ({units.length})</Text>
        {units.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="layers-outline" size={32} color={colors.gray[400]} />
            <Text style={styles.emptyText}>No units added yet</Text>
          </Card>
        ) : (
          units.map((unit) => (
            <Card key={unit.id} style={styles.unitCard}>
              <View style={styles.unitHeader}>
                <Text style={styles.unitNumber}>Unit {unit.unit_number}</Text>
                <Badge
                  text={unit.is_occupied ? 'Occupied' : 'Vacant'}
                  variant={unit.is_occupied ? 'success' : 'secondary'}
                  size="sm"
                />
              </View>
              <View style={styles.unitDetails}>
                <View style={styles.unitDetail}>
                  <Ionicons name="bed-outline" size={16} color={colors.gray[500]} />
                  <Text style={styles.unitDetailText}>{unit.bedrooms} bed</Text>
                </View>
                <View style={styles.unitDetail}>
                  <Ionicons name="water-outline" size={16} color={colors.gray[500]} />
                  <Text style={styles.unitDetailText}>{unit.bathrooms} bath</Text>
                </View>
                {unit.square_feet && (
                  <View style={styles.unitDetail}>
                    <Ionicons name="resize-outline" size={16} color={colors.gray[500]} />
                    <Text style={styles.unitDetailText}>{unit.square_feet} sqft</Text>
                  </View>
                )}
                <Text style={styles.unitRent}>{formatCurrency(unit.rent_amount)}/mo</Text>
              </View>
            </Card>
          ))
        )}

        {/* Notes */}
        {property.notes && (
          <>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Card style={styles.notesCard}>
              <Text style={styles.notesText}>{property.notes}</Text>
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
  propertyIcon: {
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
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addressText: {
    fontSize: fontSize.md,
    color: colors.text.secondary,
    marginLeft: spacing.xs,
  },
  cityText: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginLeft: spacing.lg + 2,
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
  unitCard: {
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  unitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  unitNumber: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
  },
  unitDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  unitDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  unitDetailText: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginLeft: spacing.xs,
  },
  unitRent: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.primary[600],
    marginLeft: 'auto',
  },
  emptyCard: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.sm,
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
