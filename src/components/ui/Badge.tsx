import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../../utils/theme';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'secondary';

interface BadgeProps {
  text: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

const variantColors: Record<BadgeVariant, { bg: string; text: string }> = {
  default: { bg: colors.gray[100], text: colors.gray[700] },
  success: { bg: colors.success.light, text: colors.success.dark },
  warning: { bg: colors.warning.light, text: colors.warning.dark },
  error: { bg: colors.error.light, text: colors.error.dark },
  info: { bg: colors.info.light, text: colors.info.dark },
  secondary: { bg: colors.gray[200], text: colors.gray[600] },
};

export default function Badge({ text, variant = 'default', size = 'md', style }: BadgeProps) {
  const colorScheme = variantColors[variant];

  return (
    <View
      style={[
        styles.base,
        styles[`size_${size}`],
        { backgroundColor: colorScheme.bg },
        style,
      ]}
    >
      <Text style={[styles.text, styles[`textSize_${size}`], { color: colorScheme.text }]}>
        {text}
      </Text>
    </View>
  );
}

// Helper function to get status badge variant
export function getStatusVariant(status: string): BadgeVariant {
  const statusMap: Record<string, BadgeVariant> = {
    // Payment status
    paid: 'success',
    partial: 'warning',
    pending: 'warning',
    overdue: 'error',
    waived: 'secondary',
    // Property status
    active: 'success',
    vacant: 'secondary',
    maintenance: 'warning',
    listed: 'info',
    sold: 'default',
    // Tenant status
    applicant: 'info',
    approved: 'success',
    past: 'secondary',
    rejected: 'error',
    // Maintenance status
    open: 'warning',
    in_progress: 'info',
    pending_parts: 'warning',
    scheduled: 'info',
    completed: 'success',
    canceled: 'secondary',
    // Maintenance priority
    low: 'secondary',
    medium: 'warning',
    high: 'error',
    emergency: 'error',
    // Occupancy
    occupied: 'success',
  };

  return statusMap[status.toLowerCase()] || 'default';
}

// Helper function to format status text
export function formatStatus(status: string): string {
  return status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderRadius: borderRadius.full,
  },
  size_sm: {
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
  },
  size_md: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
  },
  text: {
    fontWeight: fontWeight.medium,
  },
  textSize_sm: {
    fontSize: fontSize.xs,
  },
  textSize_md: {
    fontSize: fontSize.sm,
  },
});
