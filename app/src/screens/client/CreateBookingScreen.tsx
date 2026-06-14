import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, ScrollView, TouchableWithoutFeedback, Keyboard, Platform, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import { theme } from '../../theme/theme';

export default function CreateBookingScreen({ route, navigation }: any) {
  const { user } = useContext(AuthContext);
  const { service } = route.params;
  const [desc, setDesc] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBooking = async () => {
    if (!desc) { Alert.alert('Error', 'Please describe your problem'); return; }
    setLoading(true);
    try {
      if (user) {
        const res = await apiService.createBooking({
          client_id: user.id,
          service_type: service.name,
          problem_description: desc
        });
        if (res.data.success) {
          Alert.alert('Success', 'Booking created!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
        } else { Alert.alert('Error', res.data.message); }
      }
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {/* Service Info Card */}
          <View style={styles.serviceCard}>
            <View style={styles.iconWrap}>
              <Ionicons name="construct" size={28} color={theme.colors.primary} />
            </View>
            <View>
              <Text style={styles.serviceName}>{service.name}</Text>
              <Text style={styles.servicePrice}>Starting at {service.price}</Text>
            </View>
          </View>

          {/* Booking Form */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Describe Your Issue</Text>
            <TextInput
              style={styles.textArea}
              value={desc}
              onChangeText={setDesc}
              multiline
              numberOfLines={5}
              placeholder="Explain the problem in detail (e.g., leaking pipe in kitchen, AC not cooling)..."
              placeholderTextColor={theme.colors.textLight}
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity style={styles.button} onPress={handleBooking} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : (
              <View style={styles.btnContent}>
                <Ionicons name="checkmark-circle" size={22} color="#fff" />
                <Text style={styles.buttonText}>Confirm Booking</Text>
              </View>
            )}
          </TouchableOpacity>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, padding: 20, backgroundColor: theme.colors.background },
  serviceCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.card, padding: 18, borderRadius: theme.borderRadius.lg, marginBottom: 16, ...theme.shadows.small },
  iconWrap: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,98,0,0.1)', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  serviceName: { fontSize: 20, fontWeight: 'bold', color: theme.colors.text },
  servicePrice: { fontSize: 14, color: theme.colors.primary, fontWeight: '600', marginTop: 4 },
  card: { backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.lg, padding: 20, marginBottom: 20, ...theme.shadows.small },
  cardTitle: { fontSize: 17, fontWeight: 'bold', color: theme.colors.text, marginBottom: 14 },
  textArea: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, padding: 16, fontSize: 16, minHeight: 120, backgroundColor: theme.colors.background, color: theme.colors.text },
  button: { backgroundColor: theme.colors.primary, padding: 16, borderRadius: theme.borderRadius.md, alignItems: 'center', ...theme.shadows.small },
  btnContent: { flexDirection: 'row', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginLeft: 10 },
});
