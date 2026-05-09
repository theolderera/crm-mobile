import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, FlatList,
  TextInput, Alert, ActivityIndicator, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useAuth } from '@/contexts/AuthContext';
import { usersApi } from '@/api';
import { AuthUser, Group, Student, RootStackParamList } from '@/types';
import Spinner from '@/components/ui/Spinner';
import Logo from '@/components/Logo';

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, 'Admin'> };
type AdminTab = 'users' | 'groups' | 'students';

const ROLE_LABELS: Record<string, string> = {
  PENDING: 'Дар интизор',
  MENTOR: 'Ментор',
  ADMIN: 'Админ',
};

const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  PENDING: { bg: '#FEF3C7', text: '#92400E' },
  MENTOR: { bg: '#D1FAE5', text: '#065F46' },
  ADMIN: { bg: '#EEF2FF', text: '#3730A3' },
};

export default function AdminScreen({ navigation }: Props) {
  const { user: currentUser, logout, loading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [groups, setGroups] = useState<(Group & { mentor?: AuthUser })[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [changingRole, setChangingRole] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && (!currentUser || currentUser.role !== 'ADMIN')) {
      navigation.replace('Login');
    }
  }, [currentUser, authLoading, navigation]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === 'users') setUsers(await usersApi.getAll());
      else if (activeTab === 'groups') setGroups(await usersApi.getAllGroups());
      else setStudents(await usersApi.getAllStudents());
    } catch {
      Toast.show({ type: 'error', text1: 'Маълумот бор нашуд' });
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    if (currentUser?.role === 'ADMIN') loadData();
  }, [currentUser, activeTab]);

  async function cycleRole(userId: number, currentRole: string) {
    if (userId === currentUser?.id) {
      Toast.show({ type: 'error', text1: 'Роли худро тағйир дода наметавонед' });
      return;
    }
    const next = currentRole === 'PENDING' ? 'MENTOR' : currentRole === 'MENTOR' ? 'ADMIN' : 'PENDING';
    setChangingRole(userId);
    try {
      const updated = await usersApi.updateRole(userId, next);
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: updated.role } : u)));
      Toast.show({ type: 'success', text1: `Рол → ${ROLE_LABELS[next]}` });
    } catch {
      Toast.show({ type: 'error', text1: 'Хатогӣ' });
    } finally {
      setChangingRole(null);
    }
  }

  function confirmDeleteUser(id: number) {
    if (id === currentUser?.id) {
      Toast.show({ type: 'error', text1: 'Худро нест карда наметавонед' });
      return;
    }
    Alert.alert('Корбарро нест кардан', 'Ҳама маълумот нест мешавад.', [
      { text: 'Бекор', style: 'cancel' },
      {
        text: 'Нест кардан',
        style: 'destructive',
        onPress: async () => {
          try {
            await usersApi.deleteUser(id);
            setUsers((prev) => prev.filter((u) => u.id !== id));
            Toast.show({ type: 'success', text1: 'Корбар нест карда шуд' });
          } catch {
            Toast.show({ type: 'error', text1: 'Хатогӣ' });
          }
        },
      },
    ]);
  }

  function confirmDeleteGroup(id: number, name: string) {
    Alert.alert('Гурӯҳро нест кардан', `"${name}" нест мешавад?`, [
      { text: 'Бекор', style: 'cancel' },
      {
        text: 'Нест',
        style: 'destructive',
        onPress: async () => {
          try {
            await usersApi.deleteGroup(id);
            setGroups((prev) => prev.filter((g) => g.id !== id));
            Toast.show({ type: 'success', text1: 'Гурӯҳ нест шуд' });
          } catch {
            Toast.show({ type: 'error', text1: 'Хатогӣ' });
          }
        },
      },
    ]);
  }

  function confirmDeleteStudent(id: number, name: string) {
    Alert.alert('Донишҷӯро нест кардан', `"${name}" нест мешавад?`, [
      { text: 'Бекор', style: 'cancel' },
      {
        text: 'Нест',
        style: 'destructive',
        onPress: async () => {
          try {
            await usersApi.deleteStudent(id);
            setStudents((prev) => prev.filter((s) => s.id !== id));
            Toast.show({ type: 'success', text1: 'Нест шуд' });
          } catch {
            Toast.show({ type: 'error', text1: 'Хатогӣ' });
          }
        },
      },
    ]);
  }

  async function handleLogout() {
    await logout();
    navigation.replace('Login');
  }

  const q = search.toLowerCase();
  const filteredUsers = users.filter((u) =>
    !q || u.firstName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.phone.includes(q),
  );
  const filteredGroups = groups.filter((g) =>
    !q || g.name.toLowerCase().includes(q) || g.mentor?.firstName.toLowerCase().includes(q),
  );
  const filteredStudents = students.filter((s) =>
    !q || s.firstName.toLowerCase().includes(q) || s.lastName?.toLowerCase().includes(q),
  );

  if (authLoading) {
    return (
      <SafeAreaView style={styles.loadingWrap}>
        <Spinner size="lg" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoSmall}>
            <Logo size={26} />
          </View>
          <View>
            <Text style={styles.headerTitle}>Super Admin</Text>
            <Text style={styles.headerSub}>{currentUser?.firstName} {currentUser?.lastName}</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={loadData} style={styles.refreshBtn} hitSlop={8}>
            {loading ? (
              <ActivityIndicator size="small" color="#4F46E5" />
            ) : (
              <Ionicons name="refresh-outline" size={20} color="#6B7280" />
            )}
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn} hitSlop={8}>
            <Ionicons name="log-out-outline" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats bar */}
      <View style={styles.statsBar}>
        <View style={styles.statChip}>
          <Ionicons name="people-outline" size={14} color="#4F46E5" />
          <Text style={styles.statText}>{users.length} корбар</Text>
        </View>
        <View style={styles.statChip}>
          <Ionicons name="book-outline" size={14} color="#059669" />
          <Text style={[styles.statText, { color: '#059669' }]}>{groups.length} гурӯҳ</Text>
        </View>
        <View style={styles.statChip}>
          <Ionicons name="school-outline" size={14} color="#D97706" />
          <Text style={[styles.statText, { color: '#D97706' }]}>{students.length} донишҷӯ</Text>
        </View>
      </View>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        {[
          { key: 'users', label: 'Корбарон', icon: 'people-outline' },
          { key: 'groups', label: 'Гурӯҳҳо', icon: 'book-outline' },
          { key: 'students', label: 'Донишҷӯён', icon: 'school-outline' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => { setActiveTab(tab.key as AdminTab); setSearch(''); }}
          >
            <Ionicons
              name={tab.icon as any}
              size={15}
              color={activeTab === tab.key ? '#fff' : '#6B7280'}
            />
            <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={16} color="#9CA3AF" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Ҷустуҷӯ..."
          placeholderTextColor="#9CA3AF"
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')} hitSlop={8}>
            <Ionicons name="close-circle" size={16} color="#9CA3AF" />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContent}>
          <Spinner size="lg" />
        </View>
      ) : (
        <>
          {activeTab === 'users' && (
            <FlatList
              data={filteredUsers}
              keyExtractor={(u) => String(u.id)}
              contentContainerStyle={styles.listPadding}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={<EmptyList text="Корбар топилмад" />}
              renderItem={({ item: u }) => {
                const roleColors = ROLE_COLORS[u.role] ?? ROLE_COLORS.PENDING;
                return (
                  <View style={styles.userCard}>
                    <View style={styles.userAvatar}>
                      <Text style={styles.userAvatarText}>
                        {u.firstName[0]}{u.lastName?.[0] ?? ''}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.userName}>{u.firstName} {u.lastName}</Text>
                      <Text style={styles.userContact}>{u.email}</Text>
                      <Text style={styles.userContact}>{u.phone}</Text>
                      <TouchableOpacity
                        style={[styles.roleTag, { backgroundColor: roleColors.bg }]}
                        onPress={() => cycleRole(u.id, u.role)}
                        disabled={changingRole === u.id || u.id === currentUser?.id}
                      >
                        {changingRole === u.id ? (
                          <ActivityIndicator size="small" color={roleColors.text} />
                        ) : (
                          <Text style={[styles.roleText, { color: roleColors.text }]}>
                            {ROLE_LABELS[u.role]} {u.id !== currentUser?.id ? '↻' : ''}
                          </Text>
                        )}
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity
                      onPress={() => confirmDeleteUser(u.id)}
                      disabled={u.id === currentUser?.id}
                      style={[styles.deleteBtn, u.id === currentUser?.id && { opacity: 0.3 }]}
                      hitSlop={8}
                    >
                      <Ionicons name="trash-outline" size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                );
              }}
            />
          )}

          {activeTab === 'groups' && (
            <FlatList
              data={filteredGroups}
              keyExtractor={(g) => String(g.id)}
              contentContainerStyle={styles.listPadding}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={<EmptyList text="Гурӯҳ топилмад" />}
              renderItem={({ item: g }) => (
                <View style={styles.groupCard}>
                  <View style={styles.groupCardIcon}>
                    <Ionicons name="book-outline" size={20} color="#4F46E5" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.groupCardName}>{g.name}</Text>
                    <Text style={styles.groupCardMeta}>
                      {g.mentor ? `${g.mentor.firstName} ${g.mentor.lastName ?? ''}` : 'Бе ментор'}
                      {'  ·  '}
                      {g.students?.length ?? 0} нафар
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => confirmDeleteGroup(g.id, g.name)}
                    style={styles.deleteBtn}
                    hitSlop={8}
                  >
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              )}
            />
          )}

          {activeTab === 'students' && (
            <FlatList
              data={filteredStudents}
              keyExtractor={(s) => String(s.id)}
              contentContainerStyle={styles.listPadding}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={<EmptyList text="Донишҷӯ топилмад" />}
              renderItem={({ item: s }) => (
                <View style={styles.studentCard}>
                  <View style={styles.studentCardAvatar}>
                    <Text style={styles.studentCardAvatarText}>
                      {s.firstName[0]}{s.lastName?.[0] ?? ''}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.studentCardName}>{s.firstName} {s.lastName}</Text>
                    <View style={styles.studentGroupBadge}>
                      <Text style={styles.studentGroupText}>{s.group?.name ?? 'Бе гурӯҳ'}</Text>
                    </View>
                    {s.phone ? <Text style={styles.studentPhone}>{s.phone}</Text> : null}
                  </View>
                  <TouchableOpacity
                    onPress={() => confirmDeleteStudent(s.id, `${s.firstName} ${s.lastName ?? ''}`)}
                    style={styles.deleteBtn}
                    hitSlop={8}
                  >
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              )}
            />
          )}
        </>
      )}
    </SafeAreaView>
  );
}

function EmptyList({ text }: { text: string }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 60 }}>
      <Ionicons name="search-outline" size={40} color="#E5E7EB" />
      <Text style={{ fontSize: 14, color: '#9CA3AF', marginTop: 12 }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F9FAFB' },
  loadingContent: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoSmall: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },
  headerSub: { fontSize: 11, color: '#9CA3AF' },
  headerActions: { flexDirection: 'row', gap: 4 },
  refreshBtn: { padding: 8 },
  logoutBtn: { padding: 8 },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  statText: { fontSize: 12, fontWeight: '600', color: '#4F46E5' },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
  },
  activeTab: { backgroundColor: '#4F46E5' },
  tabText: { fontSize: 12, fontWeight: '600', color: '#6B7280' },
  activeTabText: { color: '#fff' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 12,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 11, fontSize: 14, color: '#111827' },
  listPadding: { paddingHorizontal: 12, paddingBottom: 24, gap: 8 },
  userCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarText: { fontSize: 14, fontWeight: '700', color: '#4F46E5' },
  userName: { fontSize: 14, fontWeight: '700', color: '#111827', marginBottom: 2 },
  userContact: { fontSize: 12, color: '#9CA3AF' },
  roleTag: { marginTop: 6, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  roleText: { fontSize: 12, fontWeight: '700' },
  deleteBtn: { padding: 4 },
  groupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  groupCardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupCardName: { fontSize: 14, fontWeight: '700', color: '#111827' },
  groupCardMeta: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  studentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  studentCardAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  studentCardAvatarText: { fontSize: 13, fontWeight: '700', color: '#4F46E5' },
  studentCardName: { fontSize: 14, fontWeight: '600', color: '#111827' },
  studentGroupBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 3,
  },
  studentGroupText: { fontSize: 11, fontWeight: '700', color: '#4F46E5' },
  studentPhone: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
});
