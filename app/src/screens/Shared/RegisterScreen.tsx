import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, ScrollView, TouchableWithoutFeedback, Keyboard, Platform, Alert, ActivityIndicator } from 'react-native';
import { apiService } from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { theme } from '../../theme/theme';

export default function RegisterScreen({ navigation }: any) {
  const { login } = useContext(AuthContext);
  const [form, setForm] = useState({ 
    name: '', email: '', password: '', phone: '', address: '', role: 'user',
    service_type: '', years_of_experience: '', service_areas: ''
  });
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password) {
      Alert.alert('Error', 'Name, email, and password are required');
      return;
    }
    setLoading(true);
    try {
      const res = await apiService.register(form);
      if (res.data.success) {
        await login(res.data.data);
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
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.container}>
            <View style={styles.header}>
              <Text style={styles.logo}>Fixo</Text>
              <Text style={styles.subtitle}>Join Our Network</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.title}>Create Account</Text>

              <View style={styles.roleContainer}>
                <TouchableOpacity style={[styles.roleBtn, form.role === 'user' && styles.roleBtnActive]} onPress={() => setForm({...form, role: 'user'})}>
                  <Text style={[styles.roleText, form.role === 'user' && styles.roleTextActive]}>Client</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.roleBtn, form.role === 'provider' && styles.roleBtnActive]} onPress={() => setForm({...form, role: 'provider'})}>
                  <Text style={[styles.roleText, form.role === 'provider' && styles.roleTextActive]}>Provider</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Name *</Text>
              <TextInput style={styles.input} value={form.name} onChangeText={t => setForm({...form, name: t})} placeholder="John Doe" />

              <Text style={styles.label}>Email *</Text>
              <TextInput style={styles.input} value={form.email} onChangeText={t => setForm({...form, email: t})} keyboardType="email-address" autoCapitalize="none" placeholder="john@example.com" />

              <Text style={styles.label}>Password *</Text>
              <TextInput style={styles.input} value={form.password} onChangeText={t => setForm({...form, password: t})} secureTextEntry placeholder="Minimum 6 characters" />

              <Text style={styles.label}>Phone</Text>
              <TextInput style={styles.input} value={form.phone} onChangeText={t => setForm({...form, phone: t})} keyboardType="phone-pad" placeholder="e.g. +1234567890" />

              <Text style={styles.label}>Address</Text>
              <TextInput style={styles.input} value={form.address} onChangeText={t => setForm({...form, address: t})} multiline placeholder="Your physical address" />

              {form.role === 'provider' && (
                <View style={styles.providerSection}>
                  <Text style={styles.sectionTitle}>Provider Details</Text>
                  
                  <Text style={styles.label}>Service Type</Text>
                  <TextInput style={styles.input} value={form.service_type} onChangeText={t => setForm({...form, service_type: t})} placeholder="e.g. Plumber, Electrician" />

                  <Text style={styles.label}>Years of Experience</Text>
                  <TextInput style={styles.input} value={form.years_of_experience} onChangeText={t => setForm({...form, years_of_experience: t})} keyboardType="number-pad" placeholder="e.g. 5" />

                  <Text style={styles.label}>Service Areas</Text>
                  <TextInput style={styles.input} value={form.service_areas} onChangeText={t => setForm({...form, service_areas: t})} placeholder="e.g. Downtown, Uptown" />
                </View>
              )}

              <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Register</Text>}
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.linkButton} onPress={() => navigation.goBack()}>
              <Text style={styles.linkText}>Already have an account? <Text style={{fontWeight: 'bold'}}>Login</Text></Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, padding: 20, justifyContent: 'center', backgroundColor: theme.colors.background },
  container: { width: '100%' },
  header: { alignItems: 'center', marginBottom: 30, marginTop: 40 },
  logo: { fontSize: 40, fontWeight: '900', color: theme.colors.primary, letterSpacing: 2 },
  subtitle: { fontSize: 16, color: theme.colors.textLight, marginTop: 5 },
  card: { backgroundColor: theme.colors.card, padding: 20, borderRadius: theme.borderRadius.lg, ...theme.shadows.medium },
  title: { fontSize: 24, fontWeight: 'bold', color: theme.colors.text, marginBottom: 20, textAlign: 'center' },
  roleContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  roleBtn: { flex: 1, padding: 12, borderWidth: 1, borderColor: theme.colors.primary, borderRadius: theme.borderRadius.md, alignItems: 'center', marginHorizontal: 5 },
  roleBtnActive: { backgroundColor: theme.colors.primary },
  roleText: { color: theme.colors.primary, fontSize: 16, fontWeight: 'bold' },
  roleTextActive: { color: theme.colors.card },
  label: { fontSize: 14, color: theme.colors.text, marginBottom: 8, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, padding: 15, fontSize: 16, marginBottom: 15, backgroundColor: theme.colors.background },
  providerSection: { marginTop: 10, padding: 15, backgroundColor: theme.colors.background, borderRadius: theme.borderRadius.md, marginBottom: 15, borderWidth: 1, borderColor: theme.colors.border },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: theme.colors.primary, marginBottom: 15 },
  button: { backgroundColor: theme.colors.primary, padding: 15, borderRadius: theme.borderRadius.md, alignItems: 'center', marginTop: 10, ...theme.shadows.small },
  buttonText: { color: theme.colors.card, fontSize: 18, fontWeight: 'bold' },
  linkButton: { marginTop: 30, marginBottom: 30, alignItems: 'center' },
  linkText: { color: theme.colors.primary, fontSize: 16 }
});
