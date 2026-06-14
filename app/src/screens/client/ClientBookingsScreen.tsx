import React, { useEffect, useState, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import { theme } from '../../theme/theme';

type TabType = 'active' | 'completed';

export default function ClientBookingsScreen({ navigation }: any) {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabType>('active');

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => { fetchBookings(); });
    return unsubscribe;
  }, [navigation]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      if (user) {
        const res = await apiService.getBookings(user.id, 'user');
        if (res.data.success) setBookings(res.data.data);
      }
    } catch (e) {} finally { setLoading(false); }
  };

  const activeBookings = bookings.filter((b: any) => b.status !== 'Completed');
  const completedBookings = bookings.filter((b: any) => b.status === 'Completed');
  const displayBookings = tab === 'active' ? activeBookings : completedBookings;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Requested': return theme.colors.warning;
      case 'Accepted': return theme.colors.primary;
      case 'On The Way': return '#5856D6';
      case 'Completed': return theme.colors.success;
      default: return theme.colors.textLight;
    }
  };

  const renderItem = ({ item }: any) => (
    <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('BookingDetailScreen', { booking: item })}>
      <View style={styles.cardHeader}>
        <View style={styles.cardLeft}>
          <View style={[styles.iconWrap, { backgroundColor: `${getStatusColor(item.status)}20` }]}>
            <Ionicons name="construct" size={22} color={getStatusColor(item.status)} />
          </View>
          <View>
            <Text style={styles.serviceName}>{item.service_type}</Text>
            <Text style={styles.date}>{new Date(item.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}20` }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
        </View>
      </View>
      {item.problem_description && <Text style={styles.desc} numberOfLines={2}>{item.problem_description}</Text>}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Tab Switcher */}
      <View style={styles.tabContainer}>
        <TouchableOpacity style={[styles.tabBtn, tab === 'active' && styles.tabBtnActive]} onPress={() => setTab('active')}>
          <Text style={[styles.tabText, tab === 'active' && styles.tabTextActive]}>Active ({activeBookings.length})</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tabBtn, tab === 'completed' && styles.tabBtnActive]} onPress={() => setTab('completed')}>
          <Text style={[styles.tabText, tab === 'completed' && styles.tabTextActive]}>Completed ({completedBookings.length})</Text>
        </TouchableOpacity>
      </View>

      {loading ? <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} /> : (
        <FlatList
          data={displayBookings}
          keyExtractor={(item: any) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 20, paddingBottom: 30 }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="document-text-outline" size={60} color={theme.colors.border} />
              <Text style={styles.emptyText}>No {tab} bookings</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  tabContainer: { flexDirection: 'row', marginHorizontal: 20, marginTop: 16, backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.md, padding: 4, ...theme.shadows.small },
  tabBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: theme.borderRadius.sm },
  tabBtnActive: { backgroundColor: theme.colors.primary },
  tabText: { fontSize: 14, fontWeight: '700', color: theme.colors.textLight },
  tabTextActive: { color: '#fff' },
  card: { backgroundColor: theme.colors.card, padding: 16, borderRadius: theme.borderRadius.lg, marginBottom: 14, ...theme.shadows.small },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconWrap: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  serviceName: { fontSize: 16, fontWeight: 'bold', color: theme.colors.text },
  date: { fontSize: 12, color: theme.colors.textLight, marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: theme.borderRadius.round },
  statusText: { fontSize: 12, fontWeight: '700' },
  desc: { fontSize: 13, color: theme.colors.textLight, marginTop: 10, lineHeight: 18 },
  emptyState: { alignItems: 'center', marginTop: 80 },
  emptyText: { fontSize: 16, color: theme.colors.textLight, marginTop: 16 },
});
