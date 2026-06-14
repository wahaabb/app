import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../../services/api';
import { theme } from '../../theme/theme';

const STATUSES = ['Requested', 'Accepted', 'On The Way', 'Completed'];

export default function BookingDetailScreen({ route }: any) {
  const { booking } = route.params;
  const [status] = useState(booking.status);
  const [rated, setRated] = useState(false);

  const currentStep = STATUSES.indexOf(status);

  const handleRate = (stars: number) => {
    Alert.alert('Rate Provider', `Give ${stars} star(s)?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Confirm', onPress: async () => {
        try {
          const res = await apiService.rateMechanic({ booking_id: booking.id, provider_id: booking.provider_id, rating: stars });
          if (res.data.success) { setRated(true); Alert.alert('Thank You!', 'Your rating has been submitted'); }
        } catch (e) {}
      }}
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Service Info */}
      <View style={styles.card}>
        <Text style={styles.serviceName}>{booking.service_type}</Text>
        <Text style={styles.date}>Booked on {new Date(booking.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
        {booking.problem_description && (
          <View style={styles.descBox}>
            <Text style={styles.descLabel}>Description</Text>
            <Text style={styles.descText}>{booking.problem_description}</Text>
          </View>
        )}
      </View>

      {/* Status Tracker */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Booking Status</Text>
        {STATUSES.map((s, i) => {
          const isCompleted = i <= currentStep;
          const isCurrent = i === currentStep;
          return (
            <View key={s} style={styles.trackerRow}>
              <View style={styles.trackerLine}>
                <View style={[styles.trackerDot, isCompleted && styles.trackerDotActive, isCurrent && styles.trackerDotCurrent]} />
                {i < STATUSES.length - 1 && <View style={[styles.trackerConnector, isCompleted && i < currentStep && styles.trackerConnectorActive]} />}
              </View>
              <View style={styles.trackerContent}>
                <Text style={[styles.trackerLabel, isCompleted && styles.trackerLabelActive]}>{s}</Text>
                {isCurrent && <Text style={styles.trackerCurrent}>Current Status</Text>}
              </View>
            </View>
          );
        })}
      </View>

      {/* Actions */}
      {status === 'Completed' && !rated && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Rate Your Experience</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map(s => (
              <TouchableOpacity key={s} onPress={() => handleRate(s)} style={styles.starBtn}>
                <Ionicons name="star" size={36} color="#FFC107" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {rated && (
        <View style={styles.ratedCard}>
          <Ionicons name="checkmark-circle" size={28} color={theme.colors.success} />
          <Text style={styles.ratedText}>Thank you for your rating!</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: 20 },
  card: { backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.lg, padding: 20, marginBottom: 16, ...theme.shadows.small },
  serviceName: { fontSize: 22, fontWeight: 'bold', color: theme.colors.text },
  date: { fontSize: 13, color: theme.colors.textLight, marginTop: 4 },
  descBox: { marginTop: 16, padding: 14, backgroundColor: theme.colors.background, borderRadius: theme.borderRadius.md },
  descLabel: { fontSize: 12, color: theme.colors.textLight, fontWeight: '600', textTransform: 'uppercase', marginBottom: 6 },
  descText: { fontSize: 15, color: theme.colors.text, lineHeight: 22 },
  cardTitle: { fontSize: 17, fontWeight: 'bold', color: theme.colors.text, marginBottom: 20 },
  trackerRow: { flexDirection: 'row', minHeight: 60 },
  trackerLine: { alignItems: 'center', width: 30 },
  trackerDot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: theme.colors.border, backgroundColor: theme.colors.card },
  trackerDotActive: { borderColor: theme.colors.success, backgroundColor: theme.colors.success },
  trackerDotCurrent: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primary, width: 20, height: 20, borderRadius: 10 },
  trackerConnector: { width: 2, flex: 1, backgroundColor: theme.colors.border, marginVertical: 2 },
  trackerConnectorActive: { backgroundColor: theme.colors.success },
  trackerContent: { flex: 1, marginLeft: 14, paddingBottom: 20 },
  trackerLabel: { fontSize: 15, color: theme.colors.textLight, fontWeight: '600' },
  trackerLabelActive: { color: theme.colors.text },
  trackerCurrent: { fontSize: 12, color: theme.colors.primary, fontWeight: '700', marginTop: 4 },
  starsRow: { flexDirection: 'row', justifyContent: 'center' },
  starBtn: { padding: 6 },
  ratedCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.card, padding: 16, borderRadius: theme.borderRadius.lg, ...theme.shadows.small },
  ratedText: { fontSize: 16, color: theme.colors.success, fontWeight: '700', marginLeft: 10 },
});
