import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../../services/api';

export default function BookingScreen({ route, navigation }: any) {
  const { service } = route.params || {};
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);

  useEffect(() => {
    const getUser = async () => {
      const u = await AsyncStorage.getItem('user');
      if (u) {
        setUserId(JSON.parse(u).id);
      }
    };
    getUser();
  }, []);

  const handleBooking = async () => {
    if (!description) {
      Alert.alert('Error', 'Please describe the problem');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/bookings.php?action=create_booking', {
        client_id: userId,
        service_type: service.name,
        problem_description: description
      });

      if (res.data.success) {
        Alert.alert('Success', 'Booking created successfully!');
        navigation.navigate('HistoryScreen');
      } else {
        Alert.alert('Error', res.data.message);
      }
    } catch (e: any) {
      Alert.alert('Network Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Book {service?.name}</Text>
      <Text style={styles.subtitle}>Estimated Price: {service?.price}</Text>

      <Text style={styles.label}>Problem Description:</Text>
      <TextInput
        style={styles.input}
        placeholder="Describe what needs to be fixed..."
        multiline
        numberOfLines={4}
        value={description}
        onChangeText={setDescription}
      />

      <TouchableOpacity style={styles.button} onPress={handleBooking} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Confirm Booking</Text>}
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.cancelBtnText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20, paddingTop: 40 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#f97316', marginBottom: 5 },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 20 },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 15, fontSize: 16, textAlignVertical: 'top', marginBottom: 20 },
  button: { backgroundColor: '#f97316', padding: 15, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  cancelBtn: { marginTop: 15, alignItems: 'center', padding: 15 },
  cancelBtnText: { color: '#666', fontSize: 16, fontWeight: 'bold' }
});
