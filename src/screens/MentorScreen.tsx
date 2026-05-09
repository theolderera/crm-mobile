import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, FlatList,
  SafeAreaView as RNSafeAreaView, StatusBar, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useAuth } from '@/contexts/AuthContext';
import { groupsApi, studentsApi } from '@/api';
import { Group, Student, RootStackParamList } from '@/types';
import { getWeekStart, getWeekDays, navigateWeek, formatDate, formatWeekRange } from '@/lib/dates';
import { formatStudentName } from '@/lib/formatters';
import GroupCard from '@/components/groups/GroupCard';
import GroupForm from '@/components/groups/GroupForm';
import StudentForm from '@/components/students/StudentForm';
import AttendanceGrid from '@/components/attendance/AttendanceGrid';
import FormModal from '@/components/ui/FormModal';
import ConfirmModal from '@/components/ui/ConfirmModal';
import Spinner from '@/components/ui/Spinner';
import Logo from '@/components/Logo';

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, 'Mentor'> };
type ActiveTab = 'groups' | 'attendance' | 'students';

export default function MentorScreen({ navigation }: Props) {
  const { user, logout, loading: authLoading } = useAuth();

  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [weekStart, setWeekStart] = useState<Date>(() => getWeekStart(new Date()));
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('attendance');

  const [groupModal, setGroupModal] = useState<{ open: boolean; editing?: Group }>({ open: false });
  const [studentModal, setStudentModal] = useState<{ open: boolean; editing?: Student }>({ open: false });
  const [deleteGroup, setDeleteGroup] = useState<Group | null>(null);
  const [deleteStudent, setDeleteStudent] = useState<Student | null>(null);
  const [deletingGroup, setDeletingGroup] = useState(false);
  const [deletingStudent, setDeletingStudent] = useState(false);

  useEffect(() => {
    if (!authLoading && (!user || user.role === 'PENDING')) {
      navigation.replace(user?.role === 'PENDING' ? 'Pending' : 'Login');
    }
    if (!authLoading && user?.role === 'ADMIN') {
      navigation.replace('Admin');
    }
  }, [user, authLoading, navigation]);

  const weekDays = useMemo(() => getWeekDays(weekStart), [weekStart]);
  const isCurrentWeek = useMemo(
    () => formatDate(weekStart) === formatDate(getWeekStart(new Date())),
    [weekStart],
  );

  const loadGroups = useCallback(async () => {
    try {
      const data = await groupsApi.getAll();
      setGroups(data);
      if (data.length > 0) setSelectedGroup((prev) => prev ?? data[0]);
    } catch {
      Toast.show({ type: 'error', text1: 'Гурӯҳҳо бор нашуданд' });
    } finally {
      setLoading(false);
    }
  }, []);

  const loadStudents = useCallback(async () => {
    if (!selectedGroup) { setStudents([]); return; }
    try {
      const data = await studentsApi.getByGroup(selectedGroup.id);
      setStudents(data);
    } catch {
      Toast.show({ type: 'error', text1: 'Талабагон бор нашуданд' });
    }
  }, [selectedGroup]);

  useEffect(() => { if (user?.role === 'MENTOR') loadGroups(); }, [loadGroups, user]);
  useEffect(() => { loadStudents(); }, [loadStudents]);

  async function handleCreateGroup(data: { name: string; description?: string }) {
    const group = await groupsApi.create(data);
    setGroups((prev) => [...prev, { ...group, students: [] }]);
    setSelectedGroup(group);
    setGroupModal({ open: false });
    Toast.show({ type: 'success', text1: `"${group.name}" гурӯҳ илова шуд` });
  }

  async function handleUpdateGroup(data: { name: string; description?: string }) {
    if (!groupModal.editing) return;
    const updated = await groupsApi.update(groupModal.editing.id, data);
    setGroups((prev) => prev.map((g) => (g.id === updated.id ? { ...g, ...updated } : g)));
    if (selectedGroup?.id === updated.id)
      setSelectedGroup((prev) => (prev ? { ...prev, ...updated } : prev));
    setGroupModal({ open: false });
    Toast.show({ type: 'success', text1: 'Гурӯҳ нав карда шуд' });
  }

  async function handleDeleteGroup() {
    if (!deleteGroup) return;
    setDeletingGroup(true);
    try {
      await groupsApi.delete(deleteGroup.id);
      const remaining = groups.filter((g) => g.id !== deleteGroup.id);
      setGroups(remaining);
      if (selectedGroup?.id === deleteGroup.id) setSelectedGroup(remaining[0] ?? null);
      setDeleteGroup(null);
      Toast.show({ type: 'success', text1: `"${deleteGroup.name}" ҳазф шуд` });
    } catch {
      Toast.show({ type: 'error', text1: 'Хатогӣ ҳангоми ҳазф' });
    } finally {
      setDeletingGroup(false);
    }
  }

  async function handleCreateStudent(data: { firstName: string; lastName?: string | null; phone?: string | null; groupId: number }) {
    const student = await studentsApi.create(data);
    setStudents((prev) => [...prev, student]);
    setGroups((prev) =>
      prev.map((g) => g.id === data.groupId ? { ...g, students: [...(g.students || []), student] } : g),
    );
    setStudentModal({ open: false });
    Toast.show({ type: 'success', text1: `${formatStudentName(student)} илова шуд` });
  }

  async function handleUpdateStudent(data: { firstName: string; lastName?: string | null; phone?: string | null; groupId: number }) {
    if (!studentModal.editing) return;
    const updated = await studentsApi.update(studentModal.editing.id, data);
    setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    setStudentModal({ open: false });
    Toast.show({ type: 'success', text1: 'Маълумот нав карда шуд' });
  }

  async function handleDeleteStudent() {
    if (!deleteStudent) return;
    setDeletingStudent(true);
    try {
      await studentsApi.delete(deleteStudent.id);
      setStudents((prev) => prev.filter((s) => s.id !== deleteStudent.id));
      setGroups((prev) =>
        prev.map((g) => ({ ...g, students: g.students?.filter((s) => s.id !== deleteStudent.id) || [] })),
      );
      Toast.show({ type: 'success', text1: `${deleteStudent.firstName} ҳазф шуд` });
      setDeleteStudent(null);
    } catch {
      Toast.show({ type: 'error', text1: 'Хатогӣ ҳангоми ҳазф' });
    } finally {
      setDeletingStudent(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigation.replace('Login');
  }

  const totalStudents = useMemo(() => groups.reduce((a, g) => a + (g.students?.length || 0), 0), [groups]);

  if (authLoading || loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Spinner size="lg" />
        <Text style={styles.loadingText}>Бор шуда истодааст...</Text>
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
            <Logo size={28} />
          </View>
          <View>
            <Text style={styles.headerTitle}>Student CRM</Text>
            <Text style={styles.headerSub}>Системаи қайди ҳузур</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.statsChip}>
            <Ionicons name="people-outline" size={12} color="#4F46E5" />
            <Text style={styles.statsText}>{groups.length} гурӯҳ · {totalStudents} талаба</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn} hitSlop={8}>
            <Ionicons name="log-out-outline" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Groups horizontal scroll */}
      <View style={styles.groupsSection}>
        <View style={styles.groupsHeader}>
          <Text style={styles.sectionLabel}>ГУРӮҲҲО</Text>
          <TouchableOpacity
            style={styles.addGroupBtn}
            onPress={() => setGroupModal({ open: true })}
          >
            <Ionicons name="add" size={14} color="#fff" />
            <Text style={styles.addGroupText}>Нав</Text>
          </TouchableOpacity>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.groupsList}
        >
          {groups.length === 0 ? (
            <View style={styles.emptyGroups}>
              <Text style={styles.emptyText}>Гурӯҳ нест — «Нав» тугмаро пахш кунед</Text>
            </View>
          ) : (
            groups.map((g) => (
              <GroupCard
                key={g.id}
                group={g}
                isActive={selectedGroup?.id === g.id}
                onPress={() => setSelectedGroup(g)}
                onEdit={() => setGroupModal({ open: true, editing: g })}
                onDelete={() => setDeleteGroup(g)}
              />
            ))
          )}
        </ScrollView>
      </View>

      {selectedGroup ? (
        <>
          {/* Selected group info + week nav */}
          <View style={styles.groupInfo}>
            <View style={{ flex: 1 }}>
              <Text style={styles.groupName} numberOfLines={1}>{selectedGroup.name}</Text>
              {selectedGroup.description ? (
                <Text style={styles.groupDesc} numberOfLines={1}>{selectedGroup.description}</Text>
              ) : null}
            </View>
          </View>

          {/* Tab bar */}
          <View style={styles.tabBar}>
            {[
              { key: 'attendance', label: 'Ҳузур', icon: 'checkmark-circle-outline' },
              { key: 'students', label: 'Талабагон', icon: 'people-outline' },
            ].map((tab) => (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tabBtn, activeTab === tab.key && styles.activeTabBtn]}
                onPress={() => setActiveTab(tab.key as ActiveTab)}
              >
                <Ionicons
                  name={tab.icon as any}
                  size={16}
                  color={activeTab === tab.key ? '#4F46E5' : '#9CA3AF'}
                />
                <Text style={[styles.tabLabel, activeTab === tab.key && styles.activeTabLabel]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Tab content */}
          {activeTab === 'attendance' && (
            <View style={styles.content}>
              {/* Week navigator */}
              <View style={styles.weekNav}>
                <TouchableOpacity
                  onPress={() => setWeekStart((w) => navigateWeek(w, 'prev'))}
                  style={styles.weekBtn}
                >
                  <Ionicons name="chevron-back" size={20} color="#374151" />
                </TouchableOpacity>
                <Text style={styles.weekLabel}>{formatWeekRange(weekStart)}</Text>
                <TouchableOpacity
                  onPress={() => setWeekStart((w) => navigateWeek(w, 'next'))}
                  style={styles.weekBtn}
                >
                  <Ionicons name="chevron-forward" size={20} color="#374151" />
                </TouchableOpacity>
                {!isCurrentWeek && (
                  <TouchableOpacity
                    onPress={() => setWeekStart(getWeekStart(new Date()))}
                    style={styles.todayBtn}
                  >
                    <Text style={styles.todayText}>Имрӯз</Text>
                  </TouchableOpacity>
                )}
              </View>
              <AttendanceGrid students={students} weekDays={weekDays} groupId={selectedGroup.id} />
            </View>
          )}

          {activeTab === 'students' && (
            <View style={styles.content}>
              <View style={styles.studentsHeader}>
                <Text style={styles.studentsCount}>{students.length} талаба</Text>
                <TouchableOpacity
                  style={styles.addStudentBtn}
                  onPress={() => setStudentModal({ open: true })}
                >
                  <Ionicons name="person-add-outline" size={15} color="#fff" />
                  <Text style={styles.addStudentText}>Илова</Text>
                </TouchableOpacity>
              </View>
              {students.length === 0 ? (
                <View style={styles.emptyStudents}>
                  <Ionicons name="people-outline" size={48} color="#D1D5DB" />
                  <Text style={styles.emptyStudentsText}>Талаба нест</Text>
                </View>
              ) : (
                <FlatList
                  data={students}
                  keyExtractor={(s) => String(s.id)}
                  renderItem={({ item: s }) => (
                    <View style={styles.studentRow}>
                      <View style={styles.studentAvatar}>
                        <Text style={styles.studentAvatarText}>
                          {s.firstName[0]}{s.lastName?.[0] ?? ''}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.studentName}>{formatStudentName(s)}</Text>
                        {s.phone ? <Text style={styles.studentPhone}>{s.phone}</Text> : null}
                      </View>
                      <View style={styles.studentActions}>
                        <TouchableOpacity
                          onPress={() => setStudentModal({ open: true, editing: s })}
                          style={styles.actionBtn}
                          hitSlop={8}
                        >
                          <Ionicons name="pencil-outline" size={16} color="#818CF8" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => setDeleteStudent(s)}
                          style={styles.actionBtn}
                          hitSlop={8}
                        >
                          <Ionicons name="trash-outline" size={16} color="#FCA5A5" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                  contentContainerStyle={{ padding: 12, gap: 8 }}
                  showsVerticalScrollIndicator={false}
                />
              )}
            </View>
          )}
        </>
      ) : (
        <View style={styles.noGroup}>
          <Ionicons name="book-outline" size={56} color="#E5E7EB" />
          <Text style={styles.noGroupText}>Гурӯҳ интихоб нашудааст</Text>
          <Text style={styles.noGroupSub}>Боло аз рӯйхат гурӯҳ интихоб кунед</Text>
        </View>
      )}

      {/* Modals */}
      <FormModal
        visible={groupModal.open}
        title={groupModal.editing ? 'Гурӯҳро тағйир додан' : 'Гурӯҳи нав'}
        onClose={() => setGroupModal({ open: false })}
      >
        <GroupForm
          initial={groupModal.editing}
          onSubmit={groupModal.editing ? handleUpdateGroup : handleCreateGroup}
          onCancel={() => setGroupModal({ open: false })}
        />
      </FormModal>

      <FormModal
        visible={studentModal.open}
        title={studentModal.editing ? 'Маълумотро тағйир додан' : 'Талабаи нав'}
        onClose={() => setStudentModal({ open: false })}
      >
        {selectedGroup && (
          <StudentForm
            initial={studentModal.editing}
            groupId={selectedGroup.id}
            onSubmit={studentModal.editing ? handleUpdateStudent : handleCreateStudent}
            onCancel={() => setStudentModal({ open: false })}
          />
        )}
      </FormModal>

      <ConfirmModal
        visible={!!deleteGroup}
        title="Гурӯҳро ҳазф кардан"
        message={`Оё гурӯҳи "${deleteGroup?.name}" ва ҳамаи талабагонашро ҳазф мекунед?`}
        loading={deletingGroup}
        onConfirm={handleDeleteGroup}
        onCancel={() => setDeleteGroup(null)}
      />

      <ConfirmModal
        visible={!!deleteStudent}
        title="Талабаро ҳазф кардан"
        message={`Оё ${deleteStudent ? formatStudentName(deleteStudent) : ''}-ро ҳазф мекунед?`}
        loading={deletingStudent}
        onConfirm={handleDeleteStudent}
        onCancel={() => setDeleteStudent(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F9FAFB', gap: 12 },
  loadingText: { fontSize: 14, color: '#9CA3AF' },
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
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },
  headerSub: { fontSize: 11, color: '#9CA3AF' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statsChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  statsText: { fontSize: 11, fontWeight: '600', color: '#4F46E5' },
  logoutBtn: { padding: 6 },
  groupsSection: { backgroundColor: '#fff', paddingTop: 10, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  groupsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 8 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: '#9CA3AF', letterSpacing: 0.8 },
  addGroupBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#4F46E5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  addGroupText: { fontSize: 12, fontWeight: '700', color: '#fff' },
  groupsList: { paddingHorizontal: 16, flexDirection: 'row', gap: 8 },
  emptyGroups: { paddingVertical: 4 },
  emptyText: { fontSize: 12, color: '#9CA3AF', fontStyle: 'italic' },
  groupInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  groupName: { fontSize: 16, fontWeight: '700', color: '#111827' },
  groupDesc: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabBtn: { borderBottomColor: '#4F46E5' },
  tabLabel: { fontSize: 13, fontWeight: '600', color: '#9CA3AF' },
  activeTabLabel: { color: '#4F46E5' },
  content: { flex: 1 },
  weekNav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    gap: 8,
  },
  weekBtn: { padding: 4 },
  weekLabel: { flex: 1, textAlign: 'center', fontSize: 14, fontWeight: '600', color: '#374151' },
  todayBtn: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  todayText: { fontSize: 12, fontWeight: '600', color: '#4F46E5' },
  studentsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    backgroundColor: '#fff',
  },
  studentsCount: { fontSize: 14, fontWeight: '600', color: '#374151' },
  addStudentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#4F46E5',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addStudentText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  emptyStudents: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 48, gap: 12 },
  emptyStudentsText: { fontSize: 15, color: '#9CA3AF' },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  studentAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  studentAvatarText: { fontSize: 13, fontWeight: '700', color: '#4F46E5' },
  studentName: { fontSize: 14, fontWeight: '600', color: '#111827' },
  studentPhone: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  studentActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { padding: 6 },
  noGroup: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  noGroupText: { fontSize: 16, fontWeight: '600', color: '#9CA3AF' },
  noGroupSub: { fontSize: 13, color: '#D1D5DB' },
});
