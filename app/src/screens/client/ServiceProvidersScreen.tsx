import React, { useEffect, useState, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import { theme } from '../../theme/theme';

export default function ServiceProvidersScreen({ navigation }: any) {
  const { user } = useContext(AuthContext);
  const [providers, setProviders] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { fetchProviders(); }, []);

  useEffect(() => {
    if (search.trim() === '') {
      setFiltered(providers);
    } else {
      const q = search.toLowerCase();
      setFiltered(providers.filter((p: any) =>
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.service_type && p.service_type.toLowerCase().includes(q))
      ));
    }
  }, [search, providers]);

  const fetchProviders = async () => {
    setLoading(true);
    try {
      const res = await apiService.getMechanics();
      if (res.data.success) { setProviders(res.data.data); setFiltered(res.data.data); }
    } catch (e) {} finally { setLoading(false); }
  };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons key={i} name={i <= Math.round(rating) ? 'star' : 'star-outline'} size={14} color="#FFC107" />
      );
    }
    return stars;
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name?.[0]?.toUpperCase() || 'P'}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.serviceType}>{item.service_type || 'General Service'}</Text>
          <View style={styles.ratingRow}>
            {renderStars(Number(item.rating || 0))}
            <Text style={styles.ratingCount}> ({item.total_ratings || 0})</Text>
          </View>
        </View>
      </View>
      <View style={styles.cardFooter}>
        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={14} color={theme.colors.textLight} />
          <Text style={styles.metaText}>{item.service_areas || 'All Areas'}</Text>
        </View>
        <TouchableOpacity style={styles.bookBtn} onPress={() => navigation.navigate('CreateBookingScreen', { service: { name: item.service_type || 'General', price: 'Varies' }, providerId: item.id })}>
          <Text style={styles.bookBtnText}>Book Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={20} color={theme.colors.textLight} style={styles.searchIcon} />
        <TextInput style={styles.searchInput} value={search} onChangeText={setSearch} placeholder="Search by name or service..." placeholderTextColor={theme.colors.textLight} />
      </View>

      {loading ? <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} /> : (
        <FlatList
          data={filtered}
          keyExtractor={(item: any) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={60} color={theme.colors.border} />
              <Text style={styles.emptyText}>No providers found</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  searchWrap: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginTop: 16, marginBottom: 8, backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.md, paddingHorizontal: 14, ...theme.shadows.small },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, paddingVertical: 14, fontSize: 16, color: theme.colors.text },
  card: { backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.lg, padding: 16, marginBottom: 14, ...theme.shadows.small },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  avatarText: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: 'bold', color: theme.colors.text },
  serviceType: { fontSize: 13, color: theme.colors.primary, fontWeight: '600', marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  ratingCount: { fontSize: 12, color: theme.colors.textLight },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: theme.colors.border },
  metaRow: { flexDirection: 'row', alignItems: 'center' },
  metaText: { fontSize: 12, color: theme.colors.textLight, marginLeft: 4 },
  bookBtn: { backgroundColor: theme.colors.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: theme.borderRadius.round },
  bookBtnText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  emptyState: { alignItems: 'center', marginTop: 80 },
  emptyText: { fontSize: 16, color: theme.colors.textLight, marginTop: 16 },
});
