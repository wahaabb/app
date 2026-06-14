import React, { useEffect, useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import { theme } from '../../theme/theme';

export default function ProviderEarningsScreen() {
  const { user } = useContext(AuthContext);
  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchEarnings(); }, []);

  const fetchEarnings = async () => {
    setLoading(true);
    try {
      if (user) {
        const res = await apiService.getDashboard(user.id, 'provider');
        if (res.data.success) setDashboard(res.data.data);
      }
    } catch (e) {} finally { setLoading(false); }
  };

  if (loading) {
    return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={theme.colors.primary} /></View>;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryIcon}>
            <Ionicons name="wallet" size={28} color="#fff" />
          </View>
          <View>
            <Text style={styles.summaryLabel}>Today's Earnings</Text>
            <Text style={styles.summaryAmount}>Rs. {dashboard?.todays_earnings || 0}</Text>
          </View>
        </View>
      </View>

      {/* Breakdown */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Earnings Breakdown</Text>

        <View style={styles.breakdownRow}>
          <View style={styles.breakdownLeft}>
            <View style={[styles.breakdownDot, { backgroundColor: theme.colors.success }]} />
            <Text style={styles.breakdownLabel}>Completed Jobs</Text>
          </View>
          <Text style={styles.breakdownValue}>{dashboard?.completed_jobs || 0}</Text>
        </View>

        <View style={styles.breakdownRow}>
          <View style={styles.breakdownLeft}>
            <View style={[styles.breakdownDot, { backgroundColor: theme.colors.primary }]} />
            <Text style={styles.breakdownLabel}>Active Jobs</Text>
          </View>
          <Text style={styles.breakdownValue}>{dashboard?.active_jobs || 0}</Text>
        </View>

        <View style={styles.breakdownRow}>
          <View style={styles.breakdownLeft}>
            <View style={[styles.breakdownDot, { backgroundColor: theme.colors.warning }]} />
            <Text style={styles.breakdownLabel}>Pending Jobs</Text>
          </View>
          <Text style={styles.breakdownValue}>{dashboard?.pending_jobs || 0}</Text>
        </View>
      </View>

      {/* Performance */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Performance</Text>
        <View style={styles.perfRow}>
          <View style={styles.perfItem}>
            <Ionicons name="star" size={28} color="#FFC107" />
            <Text style={styles.perfValue}>{Number(dashboard?.rating || 0).toFixed(1)}</Text>
            <Text style={styles.perfLabel}>Rating</Text>
          </View>
          <View style={styles.perfDivider} />
          <View style={styles.perfItem}>
            <Ionicons name="people" size={28} color={theme.colors.primary} />
            <Text style={styles.perfValue}>{dashboard?.total_ratings || 0}</Text>
            <Text style={styles.perfLabel}>Reviews</Text>
          </View>
          <View style={styles.perfDivider} />
          <View style={styles.perfItem}>
            <Ionicons name="checkmark-done" size={28} color={theme.colors.success} />
            <Text style={styles.perfValue}>{dashboard?.completed_jobs || 0}</Text>
            <Text style={styles.perfLabel}>Total Done</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: 20 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background },
  summaryCard: { backgroundColor: theme.colors.primary, borderRadius: theme.borderRadius.lg, padding: 24, marginBottom: 20 },
  summaryRow: { flexDirection: 'row', alignItems: 'center' },
  summaryIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  summaryLabel: { fontSize: 14, color: 'rgba(255,255,255,0.85)' },
  summaryAmount: { fontSize: 34, fontWeight: 'bold', color: '#fff', marginTop: 4 },
  card: { backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.lg, padding: 20, marginBottom: 16, ...theme.shadows.small },
  cardTitle: { fontSize: 17, fontWeight: 'bold', color: theme.colors.text, marginBottom: 20 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  breakdownLeft: { flexDirection: 'row', alignItems: 'center' },
  breakdownDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  breakdownLabel: { fontSize: 15, color: theme.colors.text },
  breakdownValue: { fontSize: 18, fontWeight: 'bold', color: theme.colors.text },
  perfRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  perfItem: { alignItems: 'center' },
  perfValue: { fontSize: 22, fontWeight: 'bold', color: theme.colors.text, marginTop: 8 },
  perfLabel: { fontSize: 12, color: theme.colors.textLight, marginTop: 4 },
  perfDivider: { width: 1, height: 50, backgroundColor: theme.colors.border },
});
