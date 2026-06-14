import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../../services/api';

export default function ProviderScreen({ navigation }: any) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchBookings();
    });
    return unsubscribe;
  }, [navigation]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const uStr = await AsyncStorage.getItem('user');
      if (uStr) {
        const u = JSON.parse(uStr);
        setUser(u);
        const res = await api.get(`/bookings.php?action=get_bookings&user_id=${u.id}&role=provider`);
        if (res.data.success) {
          setBookings(res.data.data);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (bookingId: number, status: string) => {
    try {
      const res = await api.post('/bookings.php?action=update_status', {
        booking_id: bookingId,
        status: status,
        provider_id: user?.id
      });
      if (res.data.success) {
        Alert.alert('Success', `Status updated to ${status}`);
        fetchBookings();
      } else {
        Alert.alert('Error', res.data.message);
      }
    } catch (e: any) {
      Alert.alert('Network Error', e.message);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('user');
    navigation.replace('LoginScreen');
  };

  const renderBooking = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.service_type}</Text>
        <Text style={styles.statusBadge}>{item.status}</Text>
      </View>
      <Text style={styles.cardDesc}>{item.problem_description}</Text>
      <Text style={styles.clientInfo}>Client: {item.client_name}</Text>
      <Text style={styles.cardDate}>Date: {new Date(item.created_at).toLocaleDateString()}</Text>

      {item.status === 'Requested' && (
        <View style={styles.actionRow}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: 'blue' }]} onPress={() => handleUpdateStatus(item.id, 'Accepted')}>
            <Text style={styles.actionText}>Accept</Text>
          </TouchableOpacity>
        </View>
      )}

      {item.status === 'Accepted' && (
        <View style={styles.actionRow}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: 'purple' }]} onPress={() => handleUpdateStatus(item.id, 'On The Way')}>
            <Text style={styles.actionText}>On The Way</Text>
          </TouchableOpacity>
        </View>
      )}

      {item.status === 'On The Way' && (
        <View style={styles.actionRow}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: 'green' }]} onPress={() => handleUpdateStatus(item.id, 'Completed')}>
            <Text style={styles.actionText}>Complete Job</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Provider Dashboard</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#f97316" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item: any) => item.id.toString()}
          renderItem={renderBooking}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20 }}>No incoming requests.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 15, paddingTop: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  logoutText: { color: 'red', fontWeight: 'bold' },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#f97316' },
  statusBadge: { backgroundColor: '#eee', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 5, fontSize: 12, fontWeight: 'bold', color: '#333' },
  cardDesc: { fontSize: 14, color: '#666', marginBottom: 10 },
  clientInfo: { fontSize: 14, color: '#333', fontWeight: 'bold', marginBottom: 5 },
  cardDate: { fontSize: 12, color: '#999', marginBottom: 10 },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  actionBtn: { flex: 1, padding: 12, borderRadius: 5, alignItems: 'center', marginHorizontal: 5 },
  actionText: { color: '#fff', fontWeight: 'bold' }
});
