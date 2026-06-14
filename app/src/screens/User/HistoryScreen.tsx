import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../../services/api';

export default function HistoryScreen({ navigation }: any) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchHistory();
    });
    return unsubscribe;
  }, [navigation]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const u = await AsyncStorage.getItem('user');
      if (u) {
        const userId = JSON.parse(u).id;
        const res = await api.get(`/bookings.php?action=get_bookings&user_id=${userId}&role=user`);
        if (res.data.success) setBookings(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Requested': return 'orange';
      case 'Accepted': return 'blue';
      case 'On The Way': return 'purple';
      case 'Completed': return 'green';
      default: return '#666';
    }
  };

  const renderBooking = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.service_type}</Text>
        <Text style={[styles.statusBadge, { color: getStatusColor(item.status), borderColor: getStatusColor(item.status) }]}>
          {item.status}
        </Text>
      </View>
      <Text style={styles.cardDesc}>{item.problem_description}</Text>
      <Text style={styles.cardDate}>Date: {new Date(item.created_at).toLocaleDateString()}</Text>
      {item.provider_name && <Text style={styles.providerInfo}>Provider: {item.provider_name}</Text>}
      
      {item.status === 'Completed' && (
        <TouchableOpacity 
          style={styles.rebookBtn}
          onPress={() => navigation.navigate('BookingScreen', { service: { name: item.service_type, price: 'Variable' } })}
        >
          <Text style={styles.rebookText}>Rebook Service</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('UserHomeScreen')}>
          <Text style={styles.backBtn}>← Home</Text>
        </TouchableOpacity>
        <Text style={styles.title}>My Bookings</Text>
        <View style={{ width: 50 }} />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#f97316" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item: any) => item.id.toString()}
          renderItem={renderBooking}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20 }}>No bookings found.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 15, paddingTop: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  backBtn: { fontSize: 16, color: '#f97316', fontWeight: 'bold' },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  statusBadge: { borderWidth: 1, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 5, fontSize: 12, fontWeight: 'bold' },
  cardDesc: { fontSize: 14, color: '#666', marginBottom: 10 },
  cardDate: { fontSize: 12, color: '#999', marginBottom: 5 },
  providerInfo: { fontSize: 14, color: '#333', fontWeight: 'bold', marginBottom: 5 },
  rebookBtn: { marginTop: 10, backgroundColor: '#f97316', padding: 10, borderRadius: 5, alignItems: 'center' },
  rebookText: { color: '#fff', fontWeight: 'bold' }
});
