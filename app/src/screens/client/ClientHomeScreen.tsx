import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import { theme } from '../../theme/theme';

const SERVICE_ICONS: any = {
  'Plumbing': 'water',
  'Electrical': 'flash',
  'AC Repair': 'snow',
  'Cleaning': 'color-wand',
  'Carpentry': 'hammer',
  'Painting': 'brush',
};

export default function ClientHomeScreen({ navigation }: any) {
  const { user } = useContext(AuthContext);
  const [services, setServices] = useState([]);
  const [dashboard, setDashboard] = useState<any>(null);
  const [providers, setProviders] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      if (!user) return;
      const [servRes, dashRes, provRes] = await Promise.all([
        apiService.getServices(),
        apiService.getDashboard(user.id, 'user'),
        apiService.getMechanics(),
      ]);
      if (servRes.data.success) setServices(servRes.data.data);
      if (dashRes.data.success) setDashboard(dashRes.data.data);
      if (provRes.data.success) setProviders(provRes.data.data.slice(0, 6));
    } catch (e) {}
  };

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const firstName = user?.name?.split(' ')[0] || 'User';

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}>
      <StatusBar barStyle="light-content" />

      {/* Hero Section */}
      <View style={styles.hero}>
        <View style={styles.heroContent}>
          <Text style={styles.heroGreeting}>Hello, {firstName} 👋</Text>
          <Text style={styles.heroTitle}>What service do you need today?</Text>
        </View>
      </View>

      {/* Active Booking Card */}
      {dashboard && dashboard.active_bookings > 0 && (
        <TouchableOpacity style={styles.activeCard} onPress={() => navigation.navigate('Bookings')}>
          <View style={styles.activeCardLeft}>
            <View style={styles.activeDot} />
            <View>
              <Text style={styles.activeTitle}>Active Booking</Text>
              <Text style={styles.activeSubtitle}>You have {dashboard.active_bookings} active booking(s)</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
      )}

      {/* Services Grid */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Services</Text>
        <View style={styles.servicesGrid}>
          {services.map((s: any) => (
            <TouchableOpacity key={s.id} style={styles.serviceCard} onPress={() => navigation.navigate('CreateBookingScreen', { service: s })}>
              <View style={styles.serviceIconWrap}>
                <Ionicons name={SERVICE_ICONS[s.name] || 'construct'} size={28} color={theme.colors.primary} />
              </View>
              <Text style={styles.serviceCardName}>{s.name}</Text>
              <Text style={styles.serviceCardPrice}>{s.price}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Activity</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="checkmark-circle" size={28} color={theme.colors.success} />
            <Text style={styles.statNumber}>{dashboard?.completed_bookings || 0}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="time" size={28} color={theme.colors.warning} />
            <Text style={styles.statNumber}>{dashboard?.active_bookings || 0}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="heart" size={28} color={theme.colors.danger} />
            <Text style={styles.statNumber}>{dashboard?.saved_mechanics || 0}</Text>
            <Text style={styles.statLabel}>Saved</Text>
          </View>
        </View>
      </View>

      {/* Featured Providers */}
      {providers.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Providers</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Providers')}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {providers.map((p: any) => (
              <View key={p.id} style={styles.providerCard}>
                <View style={styles.providerAvatar}>
                  <Text style={styles.providerInitial}>{p.name?.[0]?.toUpperCase() || 'P'}</Text>
                </View>
                <Text style={styles.providerName} numberOfLines={1}>{p.name}</Text>
                <Text style={styles.providerService} numberOfLines={1}>{p.service_type || 'General'}</Text>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={14} color="#FFC107" />
                  <Text style={styles.ratingText}>{Number(p.rating || 0).toFixed(1)}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  hero: { backgroundColor: theme.colors.primary, paddingTop: 20, paddingBottom: 30, paddingHorizontal: 20, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  heroContent: {},
  heroGreeting: { fontSize: 16, color: 'rgba(255,255,255,0.85)', marginBottom: 6 },
  heroTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  activeCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: theme.colors.card, marginHorizontal: 20, marginTop: -15, padding: 16, borderRadius: theme.borderRadius.lg, ...theme.shadows.medium },
  activeCardLeft: { flexDirection: 'row', alignItems: 'center' },
  activeDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: theme.colors.success, marginRight: 12 },
  activeTitle: { fontSize: 16, fontWeight: 'bold', color: theme.colors.text },
  activeSubtitle: { fontSize: 13, color: theme.colors.textLight, marginTop: 2 },
  section: { marginTop: 24, paddingHorizontal: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 0 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: theme.colors.text, marginBottom: 14 },
  seeAll: { fontSize: 14, color: theme.colors.primary, fontWeight: '600' },
  servicesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  serviceCard: { width: '31%', backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.md, padding: 14, alignItems: 'center', marginBottom: 12, ...theme.shadows.small },
  serviceIconWrap: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,98,0,0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  serviceCardName: { fontSize: 13, fontWeight: '700', color: theme.colors.text, textAlign: 'center' },
  serviceCardPrice: { fontSize: 12, color: theme.colors.textLight, marginTop: 4 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statCard: { flex: 1, backgroundColor: theme.colors.card, padding: 16, borderRadius: theme.borderRadius.md, alignItems: 'center', marginHorizontal: 4, ...theme.shadows.small },
  statNumber: { fontSize: 22, fontWeight: 'bold', color: theme.colors.text, marginTop: 6 },
  statLabel: { fontSize: 12, color: theme.colors.textLight, marginTop: 2 },
  providerCard: { width: 130, backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.md, padding: 14, alignItems: 'center', marginRight: 12, ...theme.shadows.small },
  providerAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  providerInitial: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  providerName: { fontSize: 14, fontWeight: '700', color: theme.colors.text, textAlign: 'center' },
  providerService: { fontSize: 12, color: theme.colors.textLight, marginTop: 2, textAlign: 'center' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  ratingText: { fontSize: 13, color: theme.colors.text, fontWeight: '600', marginLeft: 4 },
});
