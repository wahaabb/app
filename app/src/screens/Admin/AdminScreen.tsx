import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../../services/api';

export default function AdminScreen({ navigation }: any) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin.php?action=get_stats');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('user');
    navigation.replace('LoginScreen');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Admin Dashboard</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#f97316" style={{ marginTop: 20 }} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
          <View style={styles.statCard}>
            <Text style={styles.statTitle}>Total Users</Text>
            <Text style={styles.statValue}>{stats?.total_users}</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statTitle}>Total Bookings</Text>
            <Text style={styles.statValue}>{stats?.total_bookings}</Text>
          </View>

          <Text style={styles.subtitle}>Bookings by Status:</Text>
          {stats?.bookings_by_status?.map((statusObj: any, index: number) => (
            <View key={index} style={styles.statusRow}>
              <Text style={styles.statusName}>{statusObj.status}</Text>
              <Text style={styles.statusCount}>{statusObj.count}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 15, paddingTop: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  logoutText: { color: 'red', fontWeight: 'bold' },
  statCard: { backgroundColor: '#fff', padding: 20, borderRadius: 10, marginBottom: 15, elevation: 2, alignItems: 'center' },
  statTitle: { fontSize: 18, color: '#666', marginBottom: 5 },
  statValue: { fontSize: 32, fontWeight: 'bold', color: '#f97316' },
  subtitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginTop: 10, marginBottom: 10 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#fff', padding: 15, borderRadius: 5, marginBottom: 5 },
  statusName: { fontSize: 16, color: '#333' },
  statusCount: { fontSize: 16, fontWeight: 'bold', color: '#f97316' }
});
