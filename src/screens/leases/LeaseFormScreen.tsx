import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { leasesApi, propertiesApi, tenantsApi } from '../../api/endpoints';
import { Button, Input, Card, LoadingState } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { Property, Tenant, MoreStackParamList } from '../../types';

type Props = NativeStackScreenProps<MoreStackParamList, 'LeaseForm'>;

interface FormData {
  property: string;
  tenant: string;
  lease_type: string;
  start_date: string;
  end_date: string;
  rent_amount: string;
  security_deposit: string;
  rent_due_day: string;
  grace_period_days: string;
  late_fee_type: string;
  late_fee_amount: string;
  notes: string;
}

const initialFormData: FormData = {
  property: '',
  tenant: '',
  lease_type: 'fixed',
  start_date: '',
  end_date: '',
  rent_amount: '',
  security_deposit: '',
  rent_due_day: '1',
  grace_period_days: '5',
  late_fee_type: 'fixed',
  late_fee_amount: '50',
  notes: '',
};

export default function LeaseFormScreen({ route, navigation }: Props) {
  const { propertyId, tenantId } = route.params || {};

  const [formData, setFormData] = useState<FormData>({
    ...initialFormData,
    property: propertyId?.toString() || '',
    tenant: tenantId?.toString() || '',
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [properties, setProperties] = useState<Property[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [propertiesRes, tenantsRes] = await Promise.all([
        propertiesApi.list(),
        tenantsApi.list({ status: 'active' }),
      ]);
      setProperties(propertiesRes.data.results);
      setTenants(tenantsRes.data.results);
    } catch (error) {
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<FormData> = {};

    if (!formData.property) {
      newErrors.property = 'Property is required';
    }
    if (!formData.tenant) {
      newErrors.tenant = 'Tenant is required';
    }
    if (!formData.start_date) {
      newErrors.start_date = 'Start date is required';
    }
    if (formData.lease_type === 'fixed' && !formData.end_date) {
      newErrors.end_date = 'End date is required for fixed-term lease';
    }
    if (!formData.rent_amount || parseFloat(formData.rent_amount) <= 0) {
      newErrors.rent_amount = 'Valid rent amount is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    try {
      await leasesApi.create({
        property: parseInt(formData.property),
        tenant: parseInt(formData.tenant),
        lease_type: formData.lease_type as 'fixed' | 'month_to_month',
        start_date: formData.start_date,
        end_date: formData.end_date || undefined,
        rent_amount: parseFloat(formData.rent_amount),
        security_deposit: parseFloat(formData.security_deposit) || 0,
        rent_due_day: parseInt(formData.rent_due_day) || 1,
        grace_period_days: parseInt(formData.grace_period_days) || 5,
        late_fee_type: formData.late_fee_type as 'fixed' | 'percentage' | 'daily',
        late_fee_amount: parseFloat(formData.late_fee_amount) || 0,
        notes: formData.notes.trim() || undefined,
      });

      navigation.goBack();
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.detail || 'Failed to create lease'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading..." />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Property & Tenant */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Property & Tenant</Text>
            <Input
              label="Property"
              value={properties.find(p => p.id.toString() === formData.property)?.name || 'Select Property'}
              editable={false}
              rightIcon="chevron-down"
              error={errors.property}
              required
            />
            <Input
              label="Tenant"
              value={tenants.find(t => t.id.toString() === formData.tenant)
                ? `${tenants.find(t => t.id.toString() === formData.tenant)?.first_name} ${tenants.find(t => t.id.toString() === formData.tenant)?.last_name}`
                : 'Select Tenant'}
              editable={false}
              rightIcon="chevron-down"
              error={errors.tenant}
              required
            />
          </Card>

          {/* Lease Terms */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Lease Terms</Text>
            <Input
              label="Lease Type"
              value={formData.lease_type === 'fixed' ? 'Fixed Term' : 'Month-to-Month'}
              editable={false}
              rightIcon="chevron-down"
            />
            <Input
              label="Start Date"
              value={formData.start_date}
              onChangeText={(v) => updateField('start_date', v)}
              placeholder="YYYY-MM-DD"
              leftIcon="calendar-outline"
              error={errors.start_date}
              required
            />
            <Input
              label="End Date"
              value={formData.end_date}
              onChangeText={(v) => updateField('end_date', v)}
              placeholder="YYYY-MM-DD"
              leftIcon="calendar-outline"
              error={errors.end_date}
              helperText={formData.lease_type === 'month_to_month' ? 'Optional for month-to-month' : undefined}
              required={formData.lease_type === 'fixed'}
            />
          </Card>

          {/* Financial */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Financial Details</Text>
            <View style={styles.row}>
              <View style={styles.flex1}>
                <Input
                  label="Monthly Rent"
                  value={formData.rent_amount}
                  onChangeText={(v) => updateField('rent_amount', v)}
                  placeholder="0"
                  keyboardType="numeric"
                  leftIcon="cash-outline"
                  error={errors.rent_amount}
                  required
                />
              </View>
              <View style={styles.flex1}>
                <Input
                  label="Security Deposit"
                  value={formData.security_deposit}
                  onChangeText={(v) => updateField('security_deposit', v)}
                  placeholder="0"
                  keyboardType="numeric"
                  leftIcon="shield-outline"
                />
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.flex1}>
                <Input
                  label="Rent Due Day"
                  value={formData.rent_due_day}
                  onChangeText={(v) => updateField('rent_due_day', v)}
                  placeholder="1"
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.flex1}>
                <Input
                  label="Grace Period (days)"
                  value={formData.grace_period_days}
                  onChangeText={(v) => updateField('grace_period_days', v)}
                  placeholder="5"
                  keyboardType="numeric"
                />
              </View>
            </View>
          </Card>

          {/* Late Fee */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Late Fee Policy</Text>
            <Input
              label="Late Fee Type"
              value={
                formData.late_fee_type === 'fixed'
                  ? 'Fixed Amount'
                  : formData.late_fee_type === 'percentage'
                  ? 'Percentage'
                  : 'Daily Rate'
              }
              editable={false}
              rightIcon="chevron-down"
            />
            <Input
              label="Late Fee Amount"
              value={formData.late_fee_amount}
              onChangeText={(v) => updateField('late_fee_amount', v)}
              placeholder="0"
              keyboardType="numeric"
              leftIcon={formData.late_fee_type === 'percentage' ? 'trending-up-outline' : 'cash-outline'}
            />
          </Card>

          {/* Notes */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Input
              value={formData.notes}
              onChangeText={(v) => updateField('notes', v)}
              placeholder="Add any additional notes..."
              multiline
              numberOfLines={4}
              style={styles.notesInput}
            />
          </Card>

          {/* Save Button */}
          <Button
            title="Create Lease"
            onPress={handleSave}
            loading={saving}
            fullWidth
            style={styles.saveButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.default,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  section: {
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flex1: {
    flex: 1,
  },
  notesInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  saveButton: {
    marginTop: spacing.md,
  },
});
