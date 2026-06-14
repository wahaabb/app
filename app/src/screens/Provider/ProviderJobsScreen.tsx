import React, { useEffect, useState, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import { theme } from '../../theme/theme';

export default function ProviderJobsScreen({ navigation }: any) {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => { fetchBookings(); });
    return unsubscribe;
  }, [navigation]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      if (user) {
        const res = await apiService.getBookings(user.id, 'provider');
        if (res.data.success) setBookings(res.data.data);
      }
    } catch (e) {} finally { setLoading(false); }
  };

  const handleUpdateStatus = async (bookingId: number, newStatus: string) => {
    try {
      const res = await apiService.updateBookingStatus({ booking_id: bookingId, status: newStatus, provider_id: user?.id });
      if (res.data.success) {
        Alert.alert('Updated', `Status changed to ${newStatus}`);
        fetchBookings();
      } else { Alert.alert('Error', res.data.message); }
    } catch (e: any) { Alert.alert('Error', e.message); }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Requested': return theme.colors.warning;
      case 'Accepted': return theme.colors.primary;
      case 'On The Way': return '#5856D6';
      case 'Completed': return theme.colors.success;
      default: return theme.colors.textLight;
    }
  };

  const getNextAction = (status: string) => {
    switch (status) {
      case 'Requested': return { label: 'Accept Job', next: 'Accepted', icon: 'checkmark-circle' };
      case 'Accepted': return { label: 'On My Way', next: 'On The Way', icon: 'navigate' };
      case 'On The Way': return { label: 'Complete', next: 'Completed', icon: 'checkmark-done' };
      default: return null;
    }
  };

  const renderBooking = ({ item }: any) => {
    const action = getNextAction(item.status);
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardLeft}>
            <View style={[styles.iconWrap, { backgroundColor: `${getStatusColor(item.status)}20` }]}>
              <Ionicons name="construct" size={22} color={getStatusColor(item.status)} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{item.service_type}</Text>
              <Text style={styles.date}>{new Date(item.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}20` }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
          </View>
        </View>

        {item.problem_description && <Text style={styles.desc} numberOfLines={2}>{item.problem_description}</Text>}

        {action && (
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: getStatusColor(action.next) }]} onPress={() => handleUpdateStatus(item.id, action.next)}>
            <Ionicons name={action.icon as any} size={18} color="#fff" />
            <Text style={styles.actionText}>{action.label}</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {loading ? <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} /> : (
        <FlatList
          data={bookings}
          keyExtractor={(item: any) => item.id.toString()}
          renderItem={renderBooking}
          contentContainerStyle={{ padding: 20, paddingBottom: 30 }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="briefcase-outline" size={60} color={theme.colors.border} />
              <Text style={styles.emptyText}>No jobs assigned yet</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  card: { backgroundColor: theme.colors.card, padding: 16, borderRadius: theme.borderRadius.lg, marginBottom: 14, ...theme.shadows.small },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconWrap: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  title: { fontSize: 16, fontWeight: 'bold', color: theme.colors.text },
  date: { fontSize: 12, color: theme.colors.textLight, marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: theme.borderRadius.round },
  statusText: { fontSize: 12, fontWeight: '700' },
  desc: { fontSize: 13, color: theme.colors.textLight, marginTop: 12, lineHeight: 18 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: theme.borderRadius.md, marginTop: 14 },
  actionText: { color: '#fff', fontWeight: 'bold', fontSize: 15, marginLeft: 8 },
  emptyState: { alignItems: 'center', marginTop: 80 },
  emptyText: { fontSize: 16, color: theme.colors.textLight, marginTop: 16 },
});
