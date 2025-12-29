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

import { propertiesApi } from '../../api/endpoints';
import { Button, Input, Card, LoadingState } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { Property, PropertiesStackParamList } from '../../types';

type Props = NativeStackScreenProps<PropertiesStackParamList, 'PropertyForm'>;

interface FormData {
  name: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  zip_code: string;
  property_type: string;
  purchase_price: string;
  current_value: string;
  mortgage_payment: string;
  insurance_payment: string;
  hoa_payment: string;
  property_tax: string;
  notes: string;
}

const initialFormData: FormData = {
  name: '',
  address_line1: '',
  address_line2: '',
  city: '',
  state: '',
  zip_code: '',
  property_type: 'single_family',
  purchase_price: '',
  current_value: '',
  mortgage_payment: '',
  insurance_payment: '',
  hoa_payment: '',
  property_tax: '',
  notes: '',
};

const propertyTypes = [
  { value: 'single_family', label: 'Single Family' },
  { value: 'multi_family', label: 'Multi Family' },
  { value: 'condo', label: 'Condo' },
  { value: 'townhouse', label: 'Townhouse' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'other', label: 'Other' },
];

export default function PropertyFormScreen({ route, navigation }: Props) {
  const { id } = route.params || {};
  const isEditing = !!id;

  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEditing) {
      fetchProperty();
    }
  }, [id]);

  const fetchProperty = async () => {
    try {
      const response = await propertiesApi.get(id!);
      const property = response.data;
      setFormData({
        name: property.name || '',
        address_line1: property.address_line1 || '',
        address_line2: property.address_line2 || '',
        city: property.city || '',
        state: property.state || '',
        zip_code: property.zip_code || '',
        property_type: property.property_type || 'single_family',
        purchase_price: property.purchase_price?.toString() || '',
        current_value: property.current_value?.toString() || '',
        mortgage_payment: property.mortgage_payment?.toString() || '',
        insurance_payment: property.insurance_payment?.toString() || '',
        hoa_payment: property.hoa_payment?.toString() || '',
        property_tax: property.property_tax?.toString() || '',
        notes: property.notes || '',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to load property');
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

    if (!formData.name.trim()) {
      newErrors.name = 'Property name is required';
    }
    if (!formData.address_line1.trim()) {
      newErrors.address_line1 = 'Address is required';
    }
    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }
    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    }
    if (!formData.zip_code.trim()) {
      newErrors.zip_code = 'ZIP code is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    try {
      const payload: Partial<Property> = {
        name: formData.name.trim(),
        address_line1: formData.address_line1.trim(),
        address_line2: formData.address_line2.trim() || undefined,
        city: formData.city.trim(),
        state: formData.state.trim(),
        zip_code: formData.zip_code.trim(),
        property_type: formData.property_type as Property['property_type'],
        purchase_price: formData.purchase_price ? parseFloat(formData.purchase_price) : undefined,
        current_value: formData.current_value ? parseFloat(formData.current_value) : undefined,
        mortgage_payment: formData.mortgage_payment ? parseFloat(formData.mortgage_payment) : undefined,
        insurance_payment: formData.insurance_payment ? parseFloat(formData.insurance_payment) : undefined,
        hoa_payment: formData.hoa_payment ? parseFloat(formData.hoa_payment) : undefined,
        property_tax: formData.property_tax ? parseFloat(formData.property_tax) : undefined,
        notes: formData.notes.trim() || undefined,
      };

      if (isEditing) {
        await propertiesApi.update(id!, payload);
      } else {
        await propertiesApi.create(payload);
      }

      navigation.goBack();
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.detail || 'Failed to save property'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading property..." />;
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
            <Text style={styles.sectionTitle}>Basic Information</Text>
            <Input
              label="Property Name"
              value={formData.name}
              onChangeText={(v) => updateField('name', v)}
              placeholder="e.g., Main Street Duplex"
              error={errors.name}
              required
            />
            <Input
              label="Property Type"
              value={propertyTypes.find(t => t.value === formData.property_type)?.label || 'Single Family'}
              editable={false}
              rightIcon="chevron-down"
            />
          </Card>

          {/* Address */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Address</Text>
            <Input
              label="Street Address"
              value={formData.address_line1}
              onChangeText={(v) => updateField('address_line1', v)}
              placeholder="123 Main St"
              error={errors.address_line1}
              required
            />
            <Input
              label="Address Line 2"
              value={formData.address_line2}
              onChangeText={(v) => updateField('address_line2', v)}
              placeholder="Apt, Suite, Unit (optional)"
            />
            <View style={styles.row}>
              <View style={styles.flex2}>
                <Input
                  label="City"
                  value={formData.city}
                  onChangeText={(v) => updateField('city', v)}
                  placeholder="City"
                  error={errors.city}
                  required
                />
              </View>
              <View style={styles.flex1}>
                <Input
                  label="State"
                  value={formData.state}
                  onChangeText={(v) => updateField('state', v)}
                  placeholder="CA"
                  autoCapitalize="characters"
                  maxLength={2}
                  error={errors.state}
                  required
                />
              </View>
            </View>
            <Input
              label="ZIP Code"
              value={formData.zip_code}
              onChangeText={(v) => updateField('zip_code', v)}
              placeholder="12345"
              keyboardType="number-pad"
              maxLength={10}
              error={errors.zip_code}
              required
            />
          </Card>

          {/* Financial Info */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Financial Information</Text>
            <View style={styles.row}>
              <View style={styles.flex1}>
                <Input
                  label="Purchase Price"
                  value={formData.purchase_price}
                  onChangeText={(v) => updateField('purchase_price', v)}
                  placeholder="0"
                  keyboardType="numeric"
                  leftIcon="cash-outline"
                />
              </View>
              <View style={styles.flex1}>
                <Input
                  label="Current Value"
                  value={formData.current_value}
                  onChangeText={(v) => updateField('current_value', v)}
                  placeholder="0"
                  keyboardType="numeric"
                  leftIcon="trending-up-outline"
                />
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.flex1}>
                <Input
                  label="Mortgage (monthly)"
                  value={formData.mortgage_payment}
                  onChangeText={(v) => updateField('mortgage_payment', v)}
                  placeholder="0"
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.flex1}>
                <Input
                  label="Insurance (monthly)"
                  value={formData.insurance_payment}
                  onChangeText={(v) => updateField('insurance_payment', v)}
                  placeholder="0"
                  keyboardType="numeric"
                />
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.flex1}>
                <Input
                  label="HOA (monthly)"
                  value={formData.hoa_payment}
                  onChangeText={(v) => updateField('hoa_payment', v)}
                  placeholder="0"
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.flex1}>
                <Input
                  label="Property Tax (yearly)"
                  value={formData.property_tax}
                  onChangeText={(v) => updateField('property_tax', v)}
                  placeholder="0"
                  keyboardType="numeric"
                />
              </View>
            </View>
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
            title={isEditing ? 'Update Property' : 'Create Property'}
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
  flex2: {
    flex: 2,
  },
  notesInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  saveButton: {
    marginTop: spacing.md,
  },
});
