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
import { format } from 'date-fns';

import { transactionsApi, propertiesApi } from '../../api/endpoints';
import { Button, Input, Card, LoadingState } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { Property, TransactionCategory, MoreStackParamList } from '../../types';

type Props = NativeStackScreenProps<MoreStackParamList, 'TransactionForm'>;

interface FormData {
  transaction_type: string;
  amount: string;
  date: string;
  description: string;
  category: string;
  property: string;
  vendor: string;
  payment_method: string;
  reference_number: string;
  notes: string;
}

export default function TransactionFormScreen({ route, navigation }: Props) {
  const { id } = route.params || {};
  const isEditing = !!id;

  const [formData, setFormData] = useState<FormData>({
    transaction_type: 'expense',
    amount: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    description: '',
    category: '',
    property: '',
    vendor: '',
    payment_method: '',
    reference_number: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [properties, setProperties] = useState<Property[]>([]);
  const [categories, setCategories] = useState<TransactionCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [propertiesRes, categoriesRes] = await Promise.all([
        propertiesApi.list(),
        transactionsApi.getCategories(),
      ]);
      setProperties(propertiesRes.data.results);
      setCategories(categoriesRes.data);

      if (isEditing) {
        const txnRes = await transactionsApi.get(id!);
        const txn = txnRes.data;
        setFormData({
          transaction_type: txn.transaction_type,
          amount: txn.amount.toString(),
          date: txn.date,
          description: txn.description,
          category: txn.category.toString(),
          property: txn.property?.toString() || '',
          vendor: txn.vendor || '',
          payment_method: txn.payment_method || '',
          reference_number: txn.reference_number || '',
          notes: txn.notes || '',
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

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Valid amount is required';
    }
    if (!formData.date) {
      newErrors.date = 'Date is required';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        transaction_type: formData.transaction_type as 'income' | 'expense',
        amount: parseFloat(formData.amount),
        date: formData.date,
        description: formData.description.trim(),
        category: parseInt(formData.category),
        property: formData.property ? parseInt(formData.property) : undefined,
        vendor: formData.vendor.trim() || undefined,
        payment_method: formData.payment_method || undefined,
        reference_number: formData.reference_number.trim() || undefined,
        notes: formData.notes.trim() || undefined,
      };

      if (isEditing) {
        await transactionsApi.update(id!, payload);
      } else {
        await transactionsApi.create(payload);
      }

      navigation.goBack();
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.detail || 'Failed to save transaction'
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredCategories = categories.filter(
    (c) => c.transaction_type === formData.transaction_type
  );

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
          {/* Type Selection */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Transaction Type</Text>
            <View style={styles.typeButtons}>
              <Button
                title="Expense"
                onPress={() => updateField('transaction_type', 'expense')}
                variant={formData.transaction_type === 'expense' ? 'primary' : 'outline'}
                style={styles.typeButton}
              />
              <Button
                title="Income"
                onPress={() => updateField('transaction_type', 'income')}
                variant={formData.transaction_type === 'income' ? 'primary' : 'outline'}
                style={styles.typeButton}
              />
            </View>
          </Card>

          {/* Details */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Details</Text>
            <Input
              label="Amount"
              value={formData.amount}
              onChangeText={(v) => updateField('amount', v)}
              placeholder="0.00"
              keyboardType="decimal-pad"
              leftIcon="cash-outline"
              error={errors.amount}
              required
            />
            <Input
              label="Date"
              value={formData.date}
              onChangeText={(v) => updateField('date', v)}
              placeholder="YYYY-MM-DD"
              leftIcon="calendar-outline"
              error={errors.date}
              required
            />
            <Input
              label="Description"
              value={formData.description}
              onChangeText={(v) => updateField('description', v)}
              placeholder="What was this for?"
              leftIcon="document-text-outline"
              error={errors.description}
              required
            />
            <Input
              label="Category"
              value={filteredCategories.find(c => c.id.toString() === formData.category)?.name || 'Select Category'}
              editable={false}
              rightIcon="chevron-down"
              error={errors.category}
              required
            />
            <Input
              label="Property (Optional)"
              value={properties.find(p => p.id.toString() === formData.property)?.name || 'None'}
              editable={false}
              rightIcon="chevron-down"
            />
          </Card>

          {/* Additional Info */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Additional Information</Text>
            <Input
              label="Vendor"
              value={formData.vendor}
              onChangeText={(v) => updateField('vendor', v)}
              placeholder="Company or person paid"
              leftIcon="storefront-outline"
            />
            <Input
              label="Payment Method"
              value={formData.payment_method}
              onChangeText={(v) => updateField('payment_method', v)}
              placeholder="e.g., Credit Card, Check"
              leftIcon="card-outline"
            />
            <Input
              label="Reference Number"
              value={formData.reference_number}
              onChangeText={(v) => updateField('reference_number', v)}
              placeholder="Invoice or receipt number"
              leftIcon="document-outline"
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
            title={isEditing ? 'Update Transaction' : 'Add Transaction'}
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
  typeButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  typeButton: {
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
