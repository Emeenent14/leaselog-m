import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { tenantsApi } from '../../api/endpoints';
import { Card, Badge, getStatusVariant, formatStatus, LoadingState, Button } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { Tenant, TenantsStackParamList } from '../../types';

type Props = NativeStackScreenProps<TenantsStackParamList, 'TenantDetail'>;

export default function TenantDetailScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTenant = async () => {
    try {
      const response = await tenantsApi.get(id);
      setTenant(response.data);
    } catch (error) {
      console.error('Failed to fetch tenant:', error);
      Alert.alert('Error', 'Failed to load tenant details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTenant();
  }, [id]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTenant();
  };

  const handleCall = () => {
    if (tenant?.phone) {
      Linking.openURL(`tel:${tenant.phone}`);
    }
  };

  const handleEmail = () => {
    if (tenant?.email) {
      Linking.openURL(`mailto:${tenant.email}`);
    }
  };

  const handleInvite = async () => {
    try {
      const response = await tenantsApi.invite(id);
      Alert.alert(
        'Portal Invite Sent',
        `Portal URL: ${response.data.portal_url}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to generate portal invite');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Tenant',
      'Are you sure you want to delete this tenant? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await tenantsApi.delete(id);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete tenant');
            }
          },
        },
      ]
    );
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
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
            onPress={() => navigation.navigate('TenantForm', { id })}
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
    return <LoadingState message="Loading tenant..." />;
  }

  if (!tenant) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color={colors.error.main} />
        <Text style={styles.errorText}>Tenant not found</Text>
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
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {getInitials(tenant.first_name, tenant.last_name)}
              </Text>
            </View>
            <View style={styles.headerInfo}>
              <Text style={styles.tenantName}>
                {tenant.first_name} {tenant.last_name}
              </Text>
              <Badge
                text={formatStatus(tenant.status)}
                variant={getStatusVariant(tenant.status)}
              />
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
              <View style={[styles.actionIcon, { backgroundColor: colors.success.light }]}>
                <Ionicons name="call" size={20} color={colors.success.dark} />
              </View>
              <Text style={styles.actionLabel}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={handleEmail}>
              <View style={[styles.actionIcon, { backgroundColor: colors.info.light }]}>
                <Ionicons name="mail" size={20} color={colors.info.dark} />
              </View>
              <Text style={styles.actionLabel}>Email</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={handleInvite}>
              <View style={[styles.actionIcon, { backgroundColor: colors.primary[100] }]}>
                <Ionicons name="link" size={20} color={colors.primary[700]} />
              </View>
              <Text style={styles.actionLabel}>Portal</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Contact Information */}
        <Text style={styles.sectionTitle}>Contact Information</Text>
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={20} color={colors.gray[500]} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{tenant.email}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={20} color={colors.gray[500]} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{tenant.phone}</Text>
            </View>
          </View>
          {tenant.date_of_birth && (
            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={20} color={colors.gray[500]} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Date of Birth</Text>
                <Text style={styles.infoValue}>{tenant.date_of_birth}</Text>
              </View>
            </View>
          )}
        </Card>

        {/* Employment Info */}
        {(tenant.employer_name || tenant.monthly_income) && (
          <>
            <Text style={styles.sectionTitle}>Employment</Text>
            <Card style={styles.infoCard}>
              {tenant.employer_name && (
                <View style={styles.infoRow}>
                  <Ionicons name="business-outline" size={20} color={colors.gray[500]} />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Employer</Text>
                    <Text style={styles.infoValue}>{tenant.employer_name}</Text>
                  </View>
                </View>
              )}
              {tenant.employer_phone && (
                <View style={styles.infoRow}>
                  <Ionicons name="call-outline" size={20} color={colors.gray[500]} />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Employer Phone</Text>
                    <Text style={styles.infoValue}>{tenant.employer_phone}</Text>
                  </View>
                </View>
              )}
              {tenant.monthly_income && (
                <View style={styles.infoRow}>
                  <Ionicons name="cash-outline" size={20} color={colors.gray[500]} />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Monthly Income</Text>
                    <Text style={styles.infoValue}>{formatCurrency(tenant.monthly_income)}</Text>
                  </View>
                </View>
              )}
            </Card>
          </>
        )}

        {/* Emergency Contact */}
        {tenant.emergency_contact_name && (
          <>
            <Text style={styles.sectionTitle}>Emergency Contact</Text>
            <Card style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Ionicons name="person-outline" size={20} color={colors.gray[500]} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Name</Text>
                  <Text style={styles.infoValue}>{tenant.emergency_contact_name}</Text>
                </View>
              </View>
              {tenant.emergency_contact_phone && (
                <View style={styles.infoRow}>
                  <Ionicons name="call-outline" size={20} color={colors.gray[500]} />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Phone</Text>
                    <Text style={styles.infoValue}>{tenant.emergency_contact_phone}</Text>
                  </View>
                </View>
              )}
              {tenant.emergency_contact_relationship && (
                <View style={styles.infoRow}>
                  <Ionicons name="people-outline" size={20} color={colors.gray[500]} />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Relationship</Text>
                    <Text style={styles.infoValue}>{tenant.emergency_contact_relationship}</Text>
                  </View>
                </View>
              )}
            </Card>
          </>
        )}

        {/* Notes */}
        {tenant.notes && (
          <>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Card style={styles.notesCard}>
              <Text style={styles.notesText}>{tenant.notes}</Text>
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
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    color: colors.primary[700],
  },
  headerInfo: {
    flex: 1,
  },
  tenantName: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  actionButton: {
    alignItems: 'center',
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  actionLabel: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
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
