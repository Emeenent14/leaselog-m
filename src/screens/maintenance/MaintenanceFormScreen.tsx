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

import { maintenanceApi, propertiesApi } from '../../api/endpoints';
import { Button, Input, Card, LoadingState } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { Property, MoreStackParamList } from '../../types';

type Props = NativeStackScreenProps<MoreStackParamList, 'MaintenanceForm'>;

interface FormData {
  property: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  estimated_cost: string;
  vendor_name: string;
  vendor_phone: string;
  notes: string;
}

const categories = [
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'hvac', label: 'HVAC' },
  { value: 'appliance', label: 'Appliance' },
  { value: 'structural', label: 'Structural' },
  { value: 'pest', label: 'Pest Control' },
  { value: 'landscaping', label: 'Landscaping' },
  { value: 'cleaning', label: 'Cleaning' },
  { value: 'other', label: 'Other' },
];

const priorities = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'emergency', label: 'Emergency' },
];

export default function MaintenanceFormScreen({ route, navigation }: Props) {
  const { id, propertyId } = route.params || {};
  const isEditing = !!id;

  const [formData, setFormData] = useState<FormData>({
    property: propertyId?.toString() || '',
    title: '',
    description: '',
    category: 'other',
    priority: 'medium',
    estimated_cost: '',
    vendor_name: '',
    vendor_phone: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const propertiesRes = await propertiesApi.list();
      setProperties(propertiesRes.data.results);

      if (isEditing) {
        const reqRes = await maintenanceApi.get(id!);
        const req = reqRes.data;
        setFormData({
          property: req.property.toString(),
          title: req.title,
          description: req.description,
          category: req.category,
          priority: req.priority,
          estimated_cost: req.estimated_cost?.toString() || '',
          vendor_name: req.vendor_name || '',
          vendor_phone: req.vendor_phone || '',
          notes: req.notes || '',
        });
      }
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
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        property: parseInt(formData.property),
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category as any,
        priority: formData.priority as any,
        estimated_cost: formData.estimated_cost ? parseFloat(formData.estimated_cost) : undefined,
        vendor_name: formData.vendor_name.trim() || undefined,
        vendor_phone: formData.vendor_phone.trim() || undefined,
        notes: formData.notes.trim() || undefined,
      };

      if (isEditing) {
        await maintenanceApi.update(id!, payload);
      } else {
        await maintenanceApi.create(payload);
      }

      navigation.goBack();
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.detail || 'Failed to save request'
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
          {/* Property */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Location</Text>
            <Input
              label="Property"
              value={properties.find(p => p.id.toString() === formData.property)?.name || 'Select Property'}
              editable={false}
              rightIcon="chevron-down"
              error={errors.property}
              required
            />
          </Card>

          {/* Request Details */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Request Details</Text>
            <Input
              label="Title"
              value={formData.title}
              onChangeText={(v) => updateField('title', v)}
              placeholder="Brief description of the issue"
              error={errors.title}
              required
            />
            <Input
              label="Description"
              value={formData.description}
              onChangeText={(v) => updateField('description', v)}
              placeholder="Detailed description of the issue..."
              multiline
              numberOfLines={4}
              style={styles.descriptionInput}
              error={errors.description}
              required
            />
            <Input
              label="Category"
              value={categories.find(c => c.value === formData.category)?.label || 'Other'}
              editable={false}
              rightIcon="chevron-down"
            />
            <View style={styles.priorityButtons}>
              <Text style={styles.inputLabel}>Priority</Text>
              <View style={styles.buttonRow}>
                {priorities.map((p) => (
                  <Button
                    key={p.value}
                    title={p.label}
                    onPress={() => updateField('priority', p.value)}
                    variant={formData.priority === p.value ? 'primary' : 'outline'}
                    size="sm"
                    style={styles.priorityButton}
                  />
                ))}
              </View>
            </View>
          </Card>

          {/* Vendor & Cost */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Vendor & Cost</Text>
            <Input
              label="Estimated Cost"
              value={formData.estimated_cost}
              onChangeText={(v) => updateField('estimated_cost', v)}
              placeholder="0.00"
              keyboardType="decimal-pad"
              leftIcon="cash-outline"
            />
            <Input
              label="Vendor Name"
              value={formData.vendor_name}
              onChangeText={(v) => updateField('vendor_name', v)}
              placeholder="Contractor or company name"
              leftIcon="person-outline"
            />
            <Input
              label="Vendor Phone"
              value={formData.vendor_phone}
              onChangeText={(v) => updateField('vendor_phone', v)}
              placeholder="(555) 123-4567"
              keyboardType="phone-pad"
              leftIcon="call-outline"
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
              numberOfLines={3}
              style={styles.notesInput}
            />
          </Card>

          {/* Save Button */}
          <Button
            title={isEditing ? 'Update Request' : 'Create Request'}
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
  descriptionInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  priorityButtons: {
    marginBottom: spacing.md,
  },
  inputLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  priorityButton: {
    flex: 1,
  },
  notesInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  saveButton: {
    marginTop: spacing.md,
  },
});
