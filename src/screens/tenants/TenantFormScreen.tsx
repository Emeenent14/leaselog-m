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

import { tenantsApi } from '../../api/endpoints';
import { Button, Input, Card, LoadingState } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { Tenant, TenantsStackParamList } from '../../types';

type Props = NativeStackScreenProps<TenantsStackParamList, 'TenantForm'>;

interface FormData {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  employer_name: string;
  employer_phone: string;
  monthly_income: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  emergency_contact_relationship: string;
  notes: string;
}

const initialFormData: FormData = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  date_of_birth: '',
  employer_name: '',
  employer_phone: '',
  monthly_income: '',
  emergency_contact_name: '',
  emergency_contact_phone: '',
  emergency_contact_relationship: '',
  notes: '',
};

export default function TenantFormScreen({ route, navigation }: Props) {
  const { id } = route.params || {};
  const isEditing = !!id;

  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEditing) {
      fetchTenant();
    }
  }, [id]);

  const fetchTenant = async () => {
    try {
      const response = await tenantsApi.get(id!);
      const tenant = response.data;
      setFormData({
        first_name: tenant.first_name || '',
        last_name: tenant.last_name || '',
        email: tenant.email || '',
        phone: tenant.phone || '',
        date_of_birth: tenant.date_of_birth || '',
        employer_name: tenant.employer_name || '',
        employer_phone: tenant.employer_phone || '',
        monthly_income: tenant.monthly_income?.toString() || '',
        emergency_contact_name: tenant.emergency_contact_name || '',
        emergency_contact_phone: tenant.emergency_contact_phone || '',
        emergency_contact_relationship: tenant.emergency_contact_relationship || '',
        notes: tenant.notes || '',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to load tenant');
      navigation.goBack();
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

    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required';
    }
    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    try {
      const payload: Partial<Tenant> = {
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        date_of_birth: formData.date_of_birth || undefined,
        employer_name: formData.employer_name.trim() || undefined,
        employer_phone: formData.employer_phone.trim() || undefined,
        monthly_income: formData.monthly_income ? parseFloat(formData.monthly_income) : undefined,
        emergency_contact_name: formData.emergency_contact_name.trim() || undefined,
        emergency_contact_phone: formData.emergency_contact_phone.trim() || undefined,
        emergency_contact_relationship: formData.emergency_contact_relationship.trim() || undefined,
        notes: formData.notes.trim() || undefined,
      };

      if (isEditing) {
        await tenantsApi.update(id!, payload);
      } else {
        await tenantsApi.create(payload);
      }

      navigation.goBack();
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.detail || 'Failed to save tenant'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading tenant..." />;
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
          {/* Basic Info */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            <View style={styles.row}>
              <View style={styles.flex1}>
                <Input
                  label="First Name"
                  value={formData.first_name}
                  onChangeText={(v) => updateField('first_name', v)}
                  placeholder="John"
                  autoComplete="given-name"
                  error={errors.first_name}
                  required
                />
              </View>
              <View style={styles.flex1}>
                <Input
                  label="Last Name"
                  value={formData.last_name}
                  onChangeText={(v) => updateField('last_name', v)}
                  placeholder="Doe"
                  autoComplete="family-name"
                  error={errors.last_name}
                  required
                />
              </View>
            </View>
            <Input
              label="Email"
              value={formData.email}
              onChangeText={(v) => updateField('email', v)}
              placeholder="john.doe@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              leftIcon="mail-outline"
              error={errors.email}
              required
            />
            <Input
              label="Phone"
              value={formData.phone}
              onChangeText={(v) => updateField('phone', v)}
              placeholder="(555) 123-4567"
              keyboardType="phone-pad"
              autoComplete="tel"
              leftIcon="call-outline"
              error={errors.phone}
              required
            />
            <Input
              label="Date of Birth"
              value={formData.date_of_birth}
              onChangeText={(v) => updateField('date_of_birth', v)}
              placeholder="YYYY-MM-DD"
              leftIcon="calendar-outline"
            />
          </Card>

          {/* Employment Info */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Employment Information</Text>
            <Input
              label="Employer Name"
              value={formData.employer_name}
              onChangeText={(v) => updateField('employer_name', v)}
              placeholder="Company name"
              leftIcon="business-outline"
            />
            <Input
              label="Employer Phone"
              value={formData.employer_phone}
              onChangeText={(v) => updateField('employer_phone', v)}
              placeholder="(555) 123-4567"
              keyboardType="phone-pad"
              leftIcon="call-outline"
            />
            <Input
              label="Monthly Income"
              value={formData.monthly_income}
              onChangeText={(v) => updateField('monthly_income', v)}
              placeholder="0"
              keyboardType="numeric"
              leftIcon="cash-outline"
            />
          </Card>

          {/* Emergency Contact */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Emergency Contact</Text>
            <Input
              label="Contact Name"
              value={formData.emergency_contact_name}
              onChangeText={(v) => updateField('emergency_contact_name', v)}
              placeholder="Jane Doe"
              leftIcon="person-outline"
            />
            <Input
              label="Contact Phone"
              value={formData.emergency_contact_phone}
              onChangeText={(v) => updateField('emergency_contact_phone', v)}
              placeholder="(555) 123-4567"
              keyboardType="phone-pad"
              leftIcon="call-outline"
            />
            <Input
              label="Relationship"
              value={formData.emergency_contact_relationship}
              onChangeText={(v) => updateField('emergency_contact_relationship', v)}
              placeholder="e.g., Spouse, Parent, Sibling"
              leftIcon="people-outline"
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
            title={isEditing ? 'Update Tenant' : 'Add Tenant'}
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
