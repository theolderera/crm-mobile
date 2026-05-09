import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Student } from '@/types';

interface Props {
  initial?: Student;
  groupId: number;
  onSubmit: (data: { firstName: string; lastName?: string | null; phone?: string | null; groupId: number }) => Promise<void>;
  onCancel: () => void;
}

export default function StudentForm({ initial, groupId, onSubmit, onCancel }: Props) {
  const [firstName, setFirstName] = useState(initial?.firstName ?? '');
  const [lastName, setLastName] = useState(initial?.lastName ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFirstName(initial?.firstName ?? '');
    setLastName(initial?.lastName ?? '');
    setPhone(initial?.phone ?? '');
  }, [initial]);

  async function handleSubmit() {
    if (!firstName.trim()) return;
    setLoading(true);
    try {
      await onSubmit({
        firstName: firstName.trim(),
        lastName: lastName.trim() || null,
        phone: phone.trim() || null,
        groupId,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <View>
      <View style={styles.field}>
        <Text style={styles.label}>Ном *</Text>
        <TextInput
          style={styles.input}
          value={firstName}
          onChangeText={setFirstName}
          placeholder="Ном"
          placeholderTextColor="#9CA3AF"
        />
      </View>
      <View style={styles.field}>
        <Text style={styles.label}>Насаб</Text>
        <TextInput
          style={styles.input}
          value={lastName}
          onChangeText={setLastName}
          placeholder="Насаб (ихтиёрӣ)"
          placeholderTextColor="#9CA3AF"
        />
      </View>
      <View style={styles.field}>
        <Text style={styles.label}>Рақами телефон</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          placeholder="+992 XX XXX XXXX"
          placeholderTextColor="#9CA3AF"
          keyboardType="phone-pad"
        />
      </View>
      <View style={styles.row}>
        <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
          <Text style={styles.cancelText}>Бекор</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.submitBtn, !firstName.trim() && styles.disabledBtn]}
          onPress={handleSubmit}
          disabled={loading || !firstName.trim()}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.submitText}>{initial ? 'Нав кардан' : 'Илова'}</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },
  row: { flexDirection: 'row', gap: 12, marginTop: 4 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  cancelText: { fontSize: 14, fontWeight: '600', color: '#374151' },
  submitBtn: {
    flex: 2,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
  },
  disabledBtn: { opacity: 0.5 },
  submitText: { fontSize: 14, fontWeight: '700', color: '#fff' },
});
