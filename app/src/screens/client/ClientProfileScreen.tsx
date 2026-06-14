import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, ScrollView, TouchableWithoutFeedback, Keyboard, Platform, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import { theme } from '../../theme/theme';

export default function ClientProfileScreen() {
  const { user, logout, updateUser } = useContext(AuthContext);
  const [form, setForm] = useState({ name: '', phone: '', address: '', email: '' });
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
          setForm({ name: d.name || '', phone: d.phone || '', address: d.address || '', email: d.email || '' });
        } else {
          // Fallback to local user data
          setForm({ name: user.name || '', phone: user.phone || '', address: user.address || '', email: user.email || '' });
        }
      }
    } catch (e) {
      // Fallback to local user data
      if (user) setForm({ name: user.name || '', phone: user.phone || '', address: user.address || '', email: user.email || '' });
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
      } else {
        Alert.alert('Error', res.data.message || 'Failed to update');
      }
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Network error');
    } finally { setLoading(false); }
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
              <Text style={styles.avatarText}>{form.name?.[0]?.toUpperCase() || 'U'}</Text>
            </View>
            <Text style={styles.profileName}>{form.name || 'User'}</Text>
            <Text style={styles.profileEmail}>{form.email}</Text>
          </View>

          {/* Info Card */}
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
            <TextInput style={[styles.input, !isEditing && styles.inputDisabled]} value={form.phone} onChangeText={t => setForm({...form, phone: t})} editable={isEditing} keyboardType="phone-pad" placeholder="Add phone number" />

            <Text style={styles.label}>Address</Text>
            <TextInput style={[styles.input, !isEditing && styles.inputDisabled]} value={form.address} onChangeText={t => setForm({...form, address: t})} editable={isEditing} multiline placeholder="Add your address" />

            {isEditing && (
              <TouchableOpacity style={styles.saveBtn} onPress={handleUpdate} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Changes</Text>}
              </TouchableOpacity>
            )}
          </View>

          {/* Settings Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Settings</Text>
            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="notifications-outline" size={22} color={theme.colors.text} />
              <Text style={styles.menuText}>Notifications</Text>
              <Ionicons name="chevron-forward" size={20} color={theme.colors.textLight} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="shield-checkmark-outline" size={22} color={theme.colors.text} />
              <Text style={styles.menuText}>Privacy & Security</Text>
              <Ionicons name="chevron-forward" size={20} color={theme.colors.textLight} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="help-circle-outline" size={22} color={theme.colors.text} />
              <Text style={styles.menuText}>Help & Support</Text>
              <Ionicons name="chevron-forward" size={20} color={theme.colors.textLight} />
            </TouchableOpacity>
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
  card: { backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.lg, padding: 20, marginBottom: 16, ...theme.shadows.small },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cardTitle: { fontSize: 17, fontWeight: 'bold', color: theme.colors.text },
  editBtn: { fontSize: 15, color: theme.colors.primary, fontWeight: '700' },
  label: { fontSize: 13, color: theme.colors.textLight, marginBottom: 6, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, padding: 14, fontSize: 16, marginBottom: 16, backgroundColor: theme.colors.background, color: theme.colors.text },
  inputDisabled: { backgroundColor: '#F0F0F5', color: theme.colors.textLight },
  saveBtn: { backgroundColor: theme.colors.primary, padding: 15, borderRadius: theme.borderRadius.md, alignItems: 'center', marginTop: 8 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  menuText: { flex: 1, fontSize: 16, color: theme.colors.text, marginLeft: 14 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.lg, padding: 16, marginTop: 4, ...theme.shadows.small },
  logoutText: { fontSize: 16, fontWeight: 'bold', color: theme.colors.danger, marginLeft: 10 },
});
