import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  RefreshControl,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { format } from 'date-fns';

import { maintenanceApi } from '../../api/endpoints';
import { Card, Badge, getStatusVariant, formatStatus, LoadingState, Button } from '../../components/ui';
import { colors, spacing, fontSize, fontWeight } from '../../utils/theme';
import type { MaintenanceRequest, MoreStackParamList } from '../../types';

type Props = NativeStackScreenProps<MoreStackParamList, 'MaintenanceDetail'>;

export default function MaintenanceDetailScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const [request, setRequest] = useState<MaintenanceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchRequest = async () => {
    try {
      const response = await maintenanceApi.get(id);
      setRequest(response.data);
    } catch (error) {
      console.error('Failed to fetch request:', error);
      Alert.alert('Error', 'Failed to load maintenance request');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRequest();
  }, [id]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchRequest();
  };

  const handleStatusUpdate = (newStatus: MaintenanceRequest['status']) => {
    Alert.alert(
      'Update Status',
      `Change status to "${formatStatus(newStatus)}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Update',
          onPress: async () => {
            try {
              await maintenanceApi.updateStatus(id, newStatus);
              fetchRequest();
            } catch (error) {
              Alert.alert('Error', 'Failed to update status');
            }
          },
        },
      ]
    );
  };

  const handleComplete = () => {
    Alert.alert(
      'Complete Request',
      'Mark this maintenance request as completed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            try {
              await maintenanceApi.complete(id, {});
              fetchRequest();
            } catch (error) {
              Alert.alert('Error', 'Failed to complete request');
            }
          },
        },
      ]
    );
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      await maintenanceApi.addComment(id, newComment.trim());
      setNewComment('');
      fetchRequest();
    } catch (error) {
      Alert.alert('Error', 'Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM d, yyyy h:mm a');
  };

  if (loading) {
    return <LoadingState message="Loading request..." />;
  }

  if (!request) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color={colors.error.main} />
        <Text style={styles.errorText}>Request not found</Text>
      </View>
    );
  }

  const isOpen = request.status !== 'completed' && request.status !== 'canceled';

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <Card style={styles.headerCard}>
          <View style={styles.statusRow}>
            <Badge
              text={formatStatus(request.status)}
              variant={getStatusVariant(request.status)}
            />
            <Badge
              text={formatStatus(request.priority)}
              variant={getStatusVariant(request.priority)}
            />
          </View>
          <Text style={styles.title}>{request.title}</Text>
          <Text style={styles.location}>
            {request.property_name}
            {request.unit_number && ` - Unit ${request.unit_number}`}
          </Text>
          {request.tenant_name && (
            <Text style={styles.tenant}>Submitted by: {request.tenant_name}</Text>
          )}
        </Card>

        {/* Description */}
        <Text style={styles.sectionTitle}>Description</Text>
        <Card style={styles.descriptionCard}>
          <Text style={styles.description}>{request.description}</Text>
        </Card>

        {/* Details */}
        <Text style={styles.sectionTitle}>Details</Text>
        <Card style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Category</Text>
            <Text style={styles.detailValue}>{formatStatus(request.category)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Created</Text>
            <Text style={styles.detailValue}>{formatDate(request.created_at)}</Text>
          </View>
          {request.scheduled_date && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Scheduled</Text>
              <Text style={styles.detailValue}>{request.scheduled_date}</Text>
            </View>
          )}
          {request.completed_date && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Completed</Text>
              <Text style={styles.detailValue}>{request.completed_date}</Text>
            </View>
          )}
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Estimated Cost</Text>
            <Text style={styles.detailValue}>{formatCurrency(request.estimated_cost)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Actual Cost</Text>
            <Text style={styles.detailValue}>{formatCurrency(request.actual_cost)}</Text>
          </View>
          {request.vendor_name && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Vendor</Text>
              <Text style={styles.detailValue}>{request.vendor_name}</Text>
            </View>
          )}
        </Card>

        {/* Comments */}
        <Text style={styles.sectionTitle}>Comments</Text>
        {request.comments && request.comments.length > 0 ? (
          request.comments.map((comment) => (
            <Card
              key={comment.id}
              style={[
                styles.commentCard,
                comment.is_internal && styles.internalComment,
              ]}
            >
              <View style={styles.commentHeader}>
                <Text style={styles.commentAuthor}>{comment.author_name}</Text>
                {comment.is_internal && (
                  <Badge text="Internal" variant="secondary" size="sm" />
                )}
              </View>
              <Text style={styles.commentText}>{comment.content}</Text>
              <Text style={styles.commentDate}>{formatDate(comment.created_at)}</Text>
            </Card>
          ))
        ) : (
          <Card style={styles.noComments}>
            <Text style={styles.noCommentsText}>No comments yet</Text>
          </Card>
        )}

        {/* Add Comment */}
        {isOpen && (
          <Card style={styles.addCommentCard}>
            <TextInput
              style={styles.commentInput}
              placeholder="Add a comment..."
              value={newComment}
              onChangeText={setNewComment}
              multiline
              placeholderTextColor={colors.gray[400]}
            />
            <Button
              title="Add Comment"
              onPress={handleAddComment}
              loading={submitting}
              disabled={!newComment.trim()}
              size="sm"
            />
          </Card>
        )}

        {/* Actions */}
        {isOpen && (
          <View style={styles.actions}>
            {request.status !== 'in_progress' && (
              <Button
                title="Start Work"
                onPress={() => handleStatusUpdate('in_progress')}
                variant="outline"
                fullWidth
              />
            )}
            <Button
              title="Mark Complete"
              onPress={handleComplete}
              fullWidth
            />
          </View>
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
  headerCard: {
    padding: spacing.lg,
  },
  statusRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.text.primary,
  },
  location: {
    fontSize: fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  tenant: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  descriptionCard: {
    padding: spacing.md,
  },
  description: {
    fontSize: fontSize.md,
    color: colors.text.primary,
    lineHeight: 22,
  },
  detailsCard: {
    padding: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  detailLabel: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
  },
  detailValue: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.text.primary,
  },
  commentCard: {
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  internalComment: {
    backgroundColor: colors.warning.light,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  commentAuthor: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.text.primary,
  },
  commentText: {
    fontSize: fontSize.md,
    color: colors.text.primary,
  },
  commentDate: {
    fontSize: fontSize.xs,
    color: colors.gray[400],
    marginTop: spacing.xs,
  },
  noComments: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  noCommentsText: {
    fontSize: fontSize.md,
    color: colors.text.secondary,
  },
  addCommentCard: {
    padding: spacing.md,
    marginTop: spacing.md,
  },
  commentInput: {
    borderWidth: 1,
    borderColor: colors.border.main,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: fontSize.md,
    color: colors.text.primary,
    minHeight: 80,
    marginBottom: spacing.md,
    textAlignVertical: 'top',
  },
  actions: {
    marginTop: spacing.lg,
    gap: spacing.md,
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
