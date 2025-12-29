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

import { paymentsApi } from '../../api/endpoints';
import { Button, Input, Card, LoadingState } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { RentPayment, PaymentsStackParamList } from '../../types';

type Props = NativeStackScreenProps<PaymentsStackParamList, 'RecordPayment'>;

interface FormData {
  amount: string;
  payment_date: string;
  payment_method: string;
  reference_number: string;
  notes: string;
}

const paymentMethods = [
  { value: 'cash', label: 'Cash' },
  { value: 'check', label: 'Check' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'online', label: 'Online Payment' },
  { value: 'other', label: 'Other' },
];

export default function RecordPaymentScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const [payment, setPayment] = useState<RentPayment | null>(null);
  const [formData, setFormData] = useState<FormData>({
    amount: '',
    payment_date: format(new Date(), 'yyyy-MM-dd'),
    payment_method: 'bank_transfer',
    reference_number: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPayment();
  }, [id]);

  const fetchPayment = async () => {
    try {
      const response = await paymentsApi.get(id);
      setPayment(response.data);
      // Set default amount to remaining balance
      const remaining = response.data.amount_due - response.data.amount_paid;
      setFormData((prev) => ({ ...prev, amount: remaining.toString() }));
    } catch (error) {
      Alert.alert('Error', 'Failed to load payment');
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

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Valid amount is required';
    }
    if (!formData.payment_date) {
      newErrors.payment_date = 'Payment date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    try {
      await paymentsApi.recordPayment(id, {
        amount: parseFloat(formData.amount),
        payment_date: formData.payment_date,
        payment_method: formData.payment_method as any,
        reference_number: formData.reference_number.trim() || undefined,
        notes: formData.notes.trim() || undefined,
      });

      Alert.alert('Success', 'Payment recorded successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.detail || 'Failed to record payment'
      );
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  if (loading) {
    return <LoadingState message="Loading..." />;
  }

  if (!payment) {
    return null;
  }

  const remaining = payment.amount_due - payment.amount_paid;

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
          {/* Payment Summary */}
          <Card style={styles.summaryCard}>
            <Text style={styles.propertyName}>{payment.property_name}</Text>
            <Text style={styles.tenantName}>{payment.tenant_name}</Text>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Amount Due</Text>
                <Text style={styles.summaryValue}>{formatCurrency(payment.amount_due)}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Already Paid</Text>
                <Text style={[styles.summaryValue, { color: colors.success.main }]}>
                  {formatCurrency(payment.amount_paid)}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Remaining</Text>
                <Text style={[styles.summaryValue, { color: colors.error.main }]}>
                  {formatCurrency(remaining)}
                </Text>
              </View>
            </View>
          </Card>

          {/* Payment Form */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Details</Text>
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
              label="Payment Date"
              value={formData.payment_date}
              onChangeText={(v) => updateField('payment_date', v)}
              placeholder="YYYY-MM-DD"
              leftIcon="calendar-outline"
              error={errors.payment_date}
              required
            />
            <Input
              label="Payment Method"
              value={paymentMethods.find(m => m.value === formData.payment_method)?.label || 'Bank Transfer'}
              editable={false}
              rightIcon="chevron-down"
            />
            <Input
              label="Reference Number"
              value={formData.reference_number}
              onChangeText={(v) => updateField('reference_number', v)}
              placeholder="Check number, transaction ID, etc."
              leftIcon="document-text-outline"
            />
            <Input
              label="Notes"
              value={formData.notes}
              onChangeText={(v) => updateField('notes', v)}
              placeholder="Add any notes..."
              multiline
              numberOfLines={3}
              style={styles.notesInput}
            />
          </Card>

          {/* Quick Amount Buttons */}
          <View style={styles.quickAmounts}>
            <Button
              title="Full Amount"
              onPress={() => updateField('amount', remaining.toString())}
              variant={formData.amount === remaining.toString() ? 'primary' : 'outline'}
              size="sm"
              style={styles.quickButton}
            />
            <Button
              title="Half"
              onPress={() => updateField('amount', (remaining / 2).toFixed(2))}
              variant="outline"
              size="sm"
              style={styles.quickButton}
            />
            <Button
              title="Custom"
              onPress={() => updateField('amount', '')}
              variant="outline"
              size="sm"
              style={styles.quickButton}
            />
          </View>

          {/* Save Button */}
          <Button
            title="Record Payment"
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
  summaryCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  propertyName: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.text.primary,
  },
  tenantName: {
    fontSize: fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: fontSize.xs,
    color: colors.text.secondary,
  },
  summaryValue: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
    marginTop: 2,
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
  notesInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  quickAmounts: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  quickButton: {
    flex: 1,
  },
  saveButton: {
    marginTop: spacing.md,
  },
});
