import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, ScrollView, TouchableWithoutFeedback, Keyboard, Platform, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import { theme } from '../../theme/theme';

export default function ProviderProfileScreen() {
  const { user, logout, updateUser } = useContext(AuthContext);
  const [form, setForm] = useState({ name: '', phone: '', address: '', email: '', service_type: '', years_of_experience: '', service_areas: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => { loadProfile(); }, []);

  const loadProfile = async () => {
    setFetching(true);
    try {
      if (user) {
        const res = await apiService.getProfile(user.id);
        if (res.data.success) {
          const d = res.data.data;
          setForm({
            name: d.name || '', phone: d.phone || '', address: d.address || '', email: d.email || '',
            service_type: d.service_type || '', years_of_experience: String(d.years_of_experience || ''),
            service_areas: d.service_areas || ''
          });
        } else {
          setForm({ name: user.name || '', phone: user.phone || '', address: user.address || '', email: user.email || '', service_type: '', years_of_experience: '', service_areas: '' });
        }
      }
    } catch (e) {
      if (user) setForm({ name: user.name || '', phone: user.phone || '', address: user.address || '', email: user.email || '', service_type: '', years_of_experience: '', service_areas: '' });
    } finally { setFetching(false); }
  };

  const handleUpdate = async () => {
    if (!form.name.trim()) { Alert.alert('Error', 'Name is required'); return; }
    setLoading(true);
    try {
      const res = await apiService.updateProfile({ user_id: user?.id, ...form });
      if (res.data.success) {
        await updateUser({ name: form.name, phone: form.phone, address: form.address });
        setIsEditing(false);
        Alert.alert('Success', 'Profile updated successfully');
      } else { Alert.alert('Error', res.data.message || 'Failed to update'); }
    } catch (e: any) { Alert.alert('Error', e.message || 'Network error'); }
    finally { setLoading(false); }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => logout() }
    ]);
  };

  if (fetching) {
    return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={theme.colors.primary} /></View>;
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {/* Profile Header */}
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{form.name?.[0]?.toUpperCase() || 'P'}</Text>
            </View>
            <Text style={styles.profileName}>{form.name || 'Provider'}</Text>
            <Text style={styles.profileEmail}>{form.email}</Text>
            {form.service_type ? <View style={styles.badge}><Text style={styles.badgeText}>{form.service_type}</Text></View> : null}
          </View>

          {/* Personal Info */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Personal Information</Text>
              <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
                <Text style={styles.editBtn}>{isEditing ? 'Cancel' : 'Edit'}</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Full Name</Text>
            <TextInput style={[styles.input, !isEditing && styles.inputDisabled]} value={form.name} onChangeText={t => setForm({...form, name: t})} editable={isEditing} />

            <Text style={styles.label}>Email</Text>
            <TextInput style={[styles.input, styles.inputDisabled]} value={form.email} editable={false} />

            <Text style={styles.label}>Phone</Text>
            <TextInput style={[styles.input, !isEditing && styles.inputDisabled]} value={form.phone} onChangeText={t => setForm({...form, phone: t})} editable={isEditing} keyboardType="phone-pad" placeholder="Add phone" />

            <Text style={styles.label}>Address</Text>
            <TextInput style={[styles.input, !isEditing && styles.inputDisabled]} value={form.address} onChangeText={t => setForm({...form, address: t})} editable={isEditing} multiline placeholder="Add address" />
          </View>

          {/* Business Info */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Business Information</Text>

            <Text style={styles.label}>Service Type</Text>
            <TextInput style={[styles.input, !isEditing && styles.inputDisabled]} value={form.service_type} onChangeText={t => setForm({...form, service_type: t})} editable={isEditing} placeholder="e.g. Plumber, Electrician" />

            <Text style={styles.label}>Years of Experience</Text>
            <TextInput style={[styles.input, !isEditing && styles.inputDisabled]} value={form.years_of_experience} onChangeText={t => setForm({...form, years_of_experience: t})} editable={isEditing} keyboardType="number-pad" placeholder="e.g. 5" />

            <Text style={styles.label}>Service Areas</Text>
            <TextInput style={[styles.input, !isEditing && styles.inputDisabled]} value={form.service_areas} onChangeText={t => setForm({...form, service_areas: t})} editable={isEditing} placeholder="e.g. Downtown, Uptown" />

            {isEditing && (
              <TouchableOpacity style={styles.saveBtn} onPress={handleUpdate} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Changes</Text>}
              </TouchableOpacity>
            )}
          </View>

          {/* Logout */}
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color={theme.colors.danger} />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>

          <View style={{ height: 30 }} />
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background },
  scrollContent: { padding: 20, backgroundColor: theme.colors.background },
  profileHeader: { alignItems: 'center', marginBottom: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { color: '#fff', fontSize: 34, fontWeight: 'bold' },
  profileName: { fontSize: 22, fontWeight: 'bold', color: theme.colors.text },
  profileEmail: { fontSize: 14, color: theme.colors.textLight, marginTop: 4 },
  badge: { backgroundColor: `${theme.colors.primary}20`, paddingHorizontal: 14, paddingVertical: 6, borderRadius: theme.borderRadius.round, marginTop: 10 },
  badgeText: { color: theme.colors.primary, fontWeight: '700', fontSize: 13 },
  card: { backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.lg, padding: 20, marginBottom: 16, ...theme.shadows.small },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cardTitle: { fontSize: 17, fontWeight: 'bold', color: theme.colors.text, marginBottom: 4 },
  editBtn: { fontSize: 15, color: theme.colors.primary, fontWeight: '700' },
  label: { fontSize: 13, color: theme.colors.textLight, marginBottom: 6, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, padding: 14, fontSize: 16, marginBottom: 16, backgroundColor: theme.colors.background, color: theme.colors.text },
  inputDisabled: { backgroundColor: '#F0F0F5', color: theme.colors.textLight },
  saveBtn: { backgroundColor: theme.colors.primary, padding: 15, borderRadius: theme.borderRadius.md, alignItems: 'center', marginTop: 8 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.lg, padding: 16, marginTop: 4, ...theme.shadows.small },
  logoutText: { fontSize: 16, fontWeight: 'bold', color: theme.colors.danger, marginLeft: 10 },
});
