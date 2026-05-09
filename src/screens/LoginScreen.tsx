import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useAuth } from '@/contexts/AuthContext';
import { authApi } from '@/api';
import { RootStackParamList } from '@/types';
import Logo from '@/components/Logo';

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, 'Login'> };
type LoginMode = 'phone' | 'email';

export default function LoginScreen({ navigation }: Props) {
  const [mode, setMode] = useState<LoginMode>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  async function handleSubmit() {
    if (loading) return;
    const creds = mode === 'phone' ? { phone: phone.trim(), password } : { email: email.trim(), password };
    if (mode === 'phone' && !phone.trim()) {
      Toast.show({ type: 'error', text1: 'Рақами телефонро ворид кунед' });
      return;
    }
    if (mode === 'email' && !email.trim()) {
      Toast.show({ type: 'error', text1: 'Имейлро ворид кунед' });
      return;
    }
    if (!password) {
      Toast.show({ type: 'error', text1: 'Паролро ворид кунед' });
      return;
    }
    setLoading(true);
    try {
      const { token, user } = await authApi.login(creds);
      await login(token, user);
      Toast.show({ type: 'success', text1: `Хуш омадед, ${user.firstName}!` });
      if (user.role === 'ADMIN') navigation.replace('Admin');
      else if (user.role === 'MENTOR') navigation.replace('Mentor');
      else navigation.replace('Pending');
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Хатогӣ рӯй дод';
      Toast.show({ type: 'error', text1: Array.isArray(msg) ? msg[0] : msg });
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo & title */}
          <View style={styles.hero}>
            <View style={styles.logoWrap}>
              <Logo size={56} />
            </View>
            <Text style={styles.appName}>Student CRM</Text>
            <Text style={styles.subtitle}>Ба системаи худ дохил шавед</Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            {/* Tabs */}
            <View style={styles.tabs}>
              {(['phone', 'email'] as LoginMode[]).map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.tab, mode === m && styles.activeTab]}
                  onPress={() => setMode(m)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={m === 'phone' ? 'call-outline' : 'mail-outline'}
                    size={15}
                    color={mode === m ? '#4F46E5' : '#9CA3AF'}
                  />
                  <Text style={[styles.tabText, mode === m && styles.activeTabText]}>
                    {m === 'phone' ? 'Телефон' : 'Имейл'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Input: phone or email */}
            <View style={styles.field}>
              <Text style={styles.label}>
                {mode === 'phone' ? 'Рақами телефон' : 'Имейл'}
              </Text>
              <View style={styles.inputWrap}>
                <Ionicons
                  name={mode === 'phone' ? 'call-outline' : 'mail-outline'}
                  size={16}
                  color="#9CA3AF"
                  style={styles.inputIcon}
                />
                {mode === 'phone' ? (
                  <TextInput
                    style={styles.input}
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="+992 XX XXX XXXX"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="phone-pad"
                    autoCapitalize="none"
                  />
                ) : (
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="example@mail.com"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                )}
              </View>
            </View>

            {/* Password */}
            <View style={styles.field}>
              <Text style={styles.label}>Парол</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="lock-closed-outline" size={16} color="#9CA3AF" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { paddingRight: 44 }]}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Паролро ворид кунед"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showPass}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowPass((v) => !v)}
                  hitSlop={8}
                >
                  <Ionicons
                    name={showPass ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color="#9CA3AF"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Submit */}
            <TouchableOpacity
              style={[styles.submitBtn, loading && styles.disabledBtn]}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Ionicons name="log-in-outline" size={18} color="#fff" />
                  <Text style={styles.submitText}>Дохил шавед</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Register link */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Ҳисоб надоред? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.link}>Қайд шавед</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F3FF' },
  scroll: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  hero: { alignItems: 'center', marginBottom: 28 },
  logoWrap: {
    width: 80,
    height: 80,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 8,
  },
  appName: { fontSize: 26, fontWeight: '800', color: '#1E1B4B', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: '#7C3AED', marginTop: 4 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
  },
  activeTab: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 13, fontWeight: '600', color: '#9CA3AF' },
  activeTabText: { color: '#4F46E5' },
  field: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    backgroundColor: '#F9FAFB',
  },
  inputIcon: { marginLeft: 14, marginRight: 4 },
  input: {
    flex: 1,
    paddingVertical: 13,
    paddingHorizontal: 10,
    fontSize: 14,
    color: '#111827',
  },
  eyeBtn: { padding: 13 },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#4F46E5',
    borderRadius: 14,
    paddingVertical: 15,
    marginTop: 4,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  disabledBtn: { opacity: 0.6 },
  submitText: { fontSize: 15, fontWeight: '700', color: '#fff' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  footerText: { fontSize: 14, color: '#6B7280' },
  link: { fontSize: 14, fontWeight: '600', color: '#4F46E5' },
});
