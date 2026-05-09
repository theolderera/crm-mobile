import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/AuthContext';
import { RootStackParamList } from '@/types';
import Logo from '@/components/Logo';

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, 'Pending'> };

export default function PendingScreen({ navigation }: Props) {
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    navigation.replace('Login');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.logoWrap}>
          <Logo size={64} />
        </View>

        <View style={styles.iconWrap}>
          <Ionicons name="time-outline" size={48} color="#F59E0B" />
        </View>

        <Text style={styles.title}>Дар интизори тасдиқ</Text>
        <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
        <Text style={styles.desc}>
          Ҳисоби шумо ба администратор фиристода шуд.{'\n'}
          Баъд аз тасдиқ дастрасӣ медиҳад.
        </Text>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={16} color="#6B7280" />
            <Text style={styles.infoText}>{user?.email}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={16} color="#6B7280" />
            <Text style={styles.infoText}>{user?.phone}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={18} color="#6B7280" />
          <Text style={styles.logoutText}>Баромадан</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFBEB' },
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  logoWrap: { marginBottom: 24 },
  iconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 22, fontWeight: '800', color: '#92400E', marginBottom: 6 },
  name: { fontSize: 16, fontWeight: '600', color: '#B45309', marginBottom: 12 },
  desc: { fontSize: 14, color: '#78716C', textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    width: '100%',
    gap: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 28,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  infoText: { fontSize: 14, color: '#374151' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  logoutText: { fontSize: 14, fontWeight: '600', color: '#6B7280' },
});
