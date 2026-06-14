import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import { theme } from '../../theme/theme';

export default function ProviderDashboardScreen() {
  const { user } = useContext(AuthContext);
  const [dashboard, setDashboard] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      if (user) {
        const res = await apiService.getDashboard(user.id, 'provider');
        if (res.data.success) setDashboard(res.data.data);
      }
    } catch (e) {}
  };

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(<Ionicons key={i} name={i <= Math.round(rating) ? 'star' : 'star-outline'} size={16} color="#FFC107" />);
    }
    return stars;
  };

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}>
      {/* Welcome Header */}
      <View style={styles.hero}>
        <View style={styles.heroRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase() || 'P'}</Text>
          </View>
          <View>
            <Text style={styles.heroGreeting}>Welcome back,</Text>
            <Text style={styles.heroName}>{user?.name || 'Provider'}</Text>
          </View>
        </View>
        <View style={styles.ratingRow}>
          {renderStars(Number(dashboard?.rating || 0))}
          <Text style={styles.ratingText}>{Number(dashboard?.rating || 0).toFixed(1)} ({dashboard?.total_ratings || 0} reviews)</Text>
        </View>
      </View>

      {/* Earnings Card */}
      <View style={styles.earningsCard}>
        <View>
          <Text style={styles.earningsLabel}>Today's Earnings</Text>
          <Text style={styles.earningsAmount}>Rs. {dashboard?.todays_earnings || 0}</Text>
        </View>
        <View style={styles.earningsIcon}>
          <Ionicons name="cash" size={32} color={theme.colors.primary} />
        </View>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { borderLeftColor: theme.colors.warning }]}>
          <Ionicons name="time-outline" size={26} color={theme.colors.warning} />
          <Text style={styles.statNumber}>{dashboard?.pending_jobs || 0}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
        <View style={[styles.statCard, { borderLeftColor: theme.colors.primary }]}>
          <Ionicons name="construct-outline" size={26} color={theme.colors.primary} />
          <Text style={styles.statNumber}>{dashboard?.active_jobs || 0}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={[styles.statCard, { borderLeftColor: theme.colors.success }]}>
          <Ionicons name="checkmark-done-outline" size={26} color={theme.colors.success} />
          <Text style={styles.statNumber}>{dashboard?.completed_jobs || 0}</Text>
          <Text style={styles.statLabel}>Done</Text>
        </View>
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  hero: { backgroundColor: theme.colors.primary, padding: 20, paddingTop: 10, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  heroRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  avatarText: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  heroGreeting: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  heroName: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 14 },
  ratingText: { color: 'rgba(255,255,255,0.9)', fontSize: 14, marginLeft: 8 },
  earningsCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: theme.colors.card, marginHorizontal: 20, marginTop: -15, padding: 20, borderRadius: theme.borderRadius.lg, ...theme.shadows.medium },
  earningsLabel: { fontSize: 14, color: theme.colors.textLight },
  earningsAmount: { fontSize: 30, fontWeight: 'bold', color: theme.colors.primary, marginTop: 4 },
  earningsIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,98,0,0.1)', justifyContent: 'center', alignItems: 'center' },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 20, marginTop: 24 },
  statCard: { flex: 1, backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.md, padding: 16, alignItems: 'center', marginHorizontal: 4, borderLeftWidth: 4, ...theme.shadows.small },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: theme.colors.text, marginTop: 8 },
  statLabel: { fontSize: 12, color: theme.colors.textLight, marginTop: 4 },
});
