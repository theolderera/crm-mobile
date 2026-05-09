import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Group } from '@/types';

interface Props {
  group: Group;
  isActive: boolean;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function GroupCard({ group, isActive, onPress, onEdit, onDelete }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.card, isActive && styles.activeCard]}
      activeOpacity={0.7}
    >
      <View style={styles.left}>
        <View style={[styles.dot, isActive && styles.activeDot]} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, isActive && styles.activeName]} numberOfLines={1}>
            {group.name}
          </Text>
          <Text style={styles.count}>{group.students?.length ?? 0} талаба</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={onEdit} style={styles.actionBtn} hitSlop={8}>
          <Ionicons name="pencil-outline" size={14} color={isActive ? '#818CF8' : '#9CA3AF'} />
        </TouchableOpacity>
        <TouchableOpacity onPress={onDelete} style={styles.actionBtn} hitSlop={8}>
          <Ionicons name="trash-outline" size={14} color={isActive ? '#FCA5A5' : '#9CA3AF'} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    marginBottom: 6,
  },
  activeCard: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  left: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 10 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#D1D5DB' },
  activeDot: { backgroundColor: '#A5B4FC' },
  name: { fontSize: 14, fontWeight: '600', color: '#374151' },
  activeName: { color: '#fff' },
  count: { fontSize: 11, color: '#9CA3AF', marginTop: 1 },
  actions: { flexDirection: 'row', gap: 6 },
  actionBtn: { padding: 4 },
});
