import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator,
} from 'react-native';
import { Student, WeekDay } from '@/types';
import { attendanceApi } from '@/api';
import { formatDate, getWeekStart } from '@/lib/dates';
import { formatStudentName, getStudentInitials } from '@/lib/formatters';
import Toast from 'react-native-toast-message';

interface Props {
  students: Student[];
  weekDays: WeekDay[];
  groupId: number;
}

type AttendanceMap = Record<string, Record<number, boolean>>;

export default function AttendanceGrid({ students, weekDays, groupId }: Props) {
  const [attendance, setAttendance] = useState<AttendanceMap>({});
  const [loading, setLoading] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);

  const weekStart = weekDays[0]?.date ?? formatDate(getWeekStart(new Date()));

  const loadAttendance = useCallback(async () => {
    if (!groupId || students.length === 0) return;
    setLoading(true);
    try {
      const data = await attendanceApi.getWeekly(groupId, weekStart);
      const map: AttendanceMap = {};
      data.forEach((a) => {
        if (!map[a.date]) map[a.date] = {};
        map[a.date][a.studentId] = a.present;
      });
      setAttendance(map);
    } catch {
      Toast.show({ type: 'error', text1: 'Ҳузур бор нашуд' });
    } finally {
      setLoading(false);
    }
  }, [groupId, weekStart, students.length]);

  useEffect(() => { loadAttendance(); }, [loadAttendance]);

  async function toggle(studentId: number, date: string) {
    const key = `${studentId}-${date}`;
    const current = attendance[date]?.[studentId] ?? false;
    setToggling(key);
    const next = !current;
    setAttendance((prev) => ({
      ...prev,
      [date]: { ...(prev[date] ?? {}), [studentId]: next },
    }));
    try {
      await attendanceApi.upsert({ studentId, date, present: next });
    } catch {
      setAttendance((prev) => ({
        ...prev,
        [date]: { ...(prev[date] ?? {}), [studentId]: current },
      }));
      Toast.show({ type: 'error', text1: 'Хатогӣ' });
    } finally {
      setToggling(null);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#4F46E5" size="large" />
      </View>
    );
  }

  if (students.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Талабагон нестанд</Text>
      </View>
    );
  }

  const COL_W = 44;
  const NAME_W = 130;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View>
        {/* Header row */}
        <View style={styles.headerRow}>
          <View style={[styles.nameCell, { width: NAME_W }]}>
            <Text style={styles.headerText}>Талаба</Text>
          </View>
          {weekDays.map((day) => (
            <View key={day.date} style={[styles.dayCell, { width: COL_W }, day.isToday && styles.todayCell]}>
              <Text style={[styles.dayName, day.isToday && styles.todayText]}>{day.dayName}</Text>
              <Text style={[styles.dayNum, day.isToday && styles.todayText]}>{day.label}</Text>
            </View>
          ))}
          <View style={[styles.dayCell, { width: COL_W }]}>
            <Text style={styles.headerText}>%</Text>
          </View>
        </View>

        {/* Data rows */}
        {students.map((student, idx) => {
          const presentCount = weekDays.filter((d) => attendance[d.date]?.[student.id]).length;
          const pct = Math.round((presentCount / weekDays.length) * 100);

          return (
            <View
              key={student.id}
              style={[styles.dataRow, idx % 2 === 1 && styles.altRow]}
            >
              <View style={[styles.nameCell, { width: NAME_W }]}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{getStudentInitials(student)}</Text>
                </View>
                <Text style={styles.studentName} numberOfLines={1}>
                  {formatStudentName(student)}
                </Text>
              </View>
              {weekDays.map((day) => {
                const present = attendance[day.date]?.[student.id] ?? false;
                const key = `${student.id}-${day.date}`;
                const isBusy = toggling === key;
                return (
                  <TouchableOpacity
                    key={day.date}
                    style={[styles.dayCell, { width: COL_W }, present ? styles.presentCell : styles.absentCell]}
                    onPress={() => toggle(student.id, day.date)}
                    disabled={isBusy}
                    activeOpacity={0.6}
                  >
                    {isBusy ? (
                      <ActivityIndicator size="small" color={present ? '#16A34A' : '#9CA3AF'} />
                    ) : (
                      <Text style={[styles.tick, present ? styles.presentTick : styles.absentTick]}>
                        {present ? '✓' : '–'}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
              <View style={[styles.dayCell, { width: COL_W }]}>
                <Text style={[styles.pct, pct >= 80 ? styles.pctGood : pct >= 60 ? styles.pctMid : styles.pctBad]}>
                  {pct}%
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { padding: 40, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: '#9CA3AF', fontSize: 14 },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  dataRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  altRow: { backgroundColor: '#FAFAFA' },
  nameCell: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
  },
  headerText: { fontSize: 11, fontWeight: '700', color: '#6B7280', textTransform: 'uppercase' },
  dayCell: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRightWidth: 1,
    borderRightColor: '#F3F4F6',
  },
  todayCell: { backgroundColor: '#EEF2FF' },
  dayName: { fontSize: 10, fontWeight: '700', color: '#6B7280' },
  dayNum: { fontSize: 13, fontWeight: '600', color: '#374151' },
  todayText: { color: '#4F46E5' },
  presentCell: { backgroundColor: '#F0FDF4' },
  absentCell: { backgroundColor: '#FAFAFA' },
  tick: { fontSize: 16, fontWeight: '700' },
  presentTick: { color: '#16A34A' },
  absentTick: { color: '#D1D5DB' },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 10, fontWeight: '700', color: '#4F46E5' },
  studentName: { fontSize: 13, fontWeight: '500', color: '#374151', flex: 1 },
  pct: { fontSize: 12, fontWeight: '700' },
  pctGood: { color: '#16A34A' },
  pctMid: { color: '#D97706' },
  pctBad: { color: '#DC2626' },
});
