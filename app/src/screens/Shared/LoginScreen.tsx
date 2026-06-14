import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, ScrollView, TouchableWithoutFeedback, Keyboard, Platform, Alert, ActivityIndicator } from 'react-native';
import { apiService } from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { theme } from '../../theme/theme';

export default function LoginScreen({ navigation }: any) {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const res = await apiService.login({ email, password });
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
              <Text style={styles.subtitle}>Professional Home Services</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.title}>Welcome Back</Text>
              
              <Text style={styles.label}>Email</Text>
              <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="Enter your email" />
              
              <Text style={styles.label}>Password</Text>
              <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry placeholder="Enter your password" />

              <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Login</Text>}
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.linkButton} onPress={() => navigation.navigate('RegisterScreen')}>
              <Text style={styles.linkText}>Don't have an account? <Text style={{fontWeight: 'bold'}}>Register</Text></Text>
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
  header: { alignItems: 'center', marginBottom: 40 },
  logo: { fontSize: 48, fontWeight: '900', color: theme.colors.primary, letterSpacing: 2 },
  subtitle: { fontSize: 16, color: theme.colors.textLight, marginTop: 5 },
  card: { backgroundColor: theme.colors.card, padding: 20, borderRadius: theme.borderRadius.lg, ...theme.shadows.medium },
  title: { fontSize: 24, fontWeight: 'bold', color: theme.colors.text, marginBottom: 20, textAlign: 'center' },
  label: { fontSize: 14, color: theme.colors.text, marginBottom: 8, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, padding: 15, fontSize: 16, marginBottom: 20, backgroundColor: theme.colors.background },
  button: { backgroundColor: theme.colors.primary, padding: 15, borderRadius: theme.borderRadius.md, alignItems: 'center', marginTop: 10, ...theme.shadows.small },
  buttonText: { color: theme.colors.card, fontSize: 18, fontWeight: 'bold' },
  linkButton: { marginTop: 30, alignItems: 'center' },
  linkText: { color: theme.colors.primary, fontSize: 16 }
});
