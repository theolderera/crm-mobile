import axios from 'axios';
import { Platform } from 'react-native';
import { storage } from '@/lib/storage';
import { AuthUser, Group, Student, Attendance } from '@/types';

const getBaseUrl = () => {
  if (Platform.OS === 'web') return 'http://localhost:4000/api';
  if (Platform.OS === 'android') return 'http://10.0.2.2:4000/api';
  return 'http://localhost:4000/api'; // iOS or default
};

const BASE_URL = getBaseUrl();

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

api.interceptors.request.use(async (config) => {
  const token = await storage.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authApi = {
  register: (data: { firstName: string; lastName?: string; email: string; phone: string; password: string }) =>
    api.post<{ token: string; user: AuthUser }>('/auth/register', data).then((r) => r.data),

  login: (data: { phone?: string; email?: string; password: string }) =>
    api.post<{ token: string; user: AuthUser }>('/auth/login', data).then((r) => r.data),

  me: () => api.get<AuthUser>('/auth/me').then((r) => r.data),
};

export const usersApi = {
  getAll: () => api.get<AuthUser[]>('/users').then((r) => r.data),
  updateRole: (id: number, role: string) =>
    api.patch<AuthUser>(`/users/${id}/role`, { role }).then((r) => r.data),
  deleteUser: (id: number) => api.delete(`/users/${id}`).then((r) => r.data),
  getAllGroups: () =>
    api.get<(Group & { mentor?: AuthUser })[]>('/users/admin/groups').then((r) => r.data),
  getAllStudents: () => api.get<Student[]>('/users/admin/students').then((r) => r.data),
  deleteStudent: (id: number) => api.delete(`/users/admin/students/${id}`).then((r) => r.data),
  deleteGroup: (id: number) => api.delete(`/users/admin/groups/${id}`).then((r) => r.data),
};

export const groupsApi = {
  getAll: () => api.get<Group[]>('/groups').then((r) => r.data),
  create: (data: { name: string; description?: string }) =>
    api.post<Group>('/groups', data).then((r) => r.data),
  update: (id: number, data: { name?: string; description?: string }) =>
    api.patch<Group>(`/groups/${id}`, data).then((r) => r.data),
  delete: (id: number) => api.delete(`/groups/${id}`),
};

export const studentsApi = {
  getByGroup: (groupId: number) =>
    api.get<Student[]>(`/students?groupId=${groupId}`).then((r) => r.data),
  create: (data: { firstName: string; lastName?: string | null; phone?: string | null; groupId: number }) =>
    api.post<Student>('/students', data).then((r) => r.data),
  update: (id: number, data: Partial<{ firstName: string; lastName?: string | null; phone: string | null; groupId: number }>) =>
    api.patch<Student>(`/students/${id}`, data).then((r) => r.data),
  delete: (id: number) => api.delete(`/students/${id}`),
};

export const attendanceApi = {
  getWeekly: (groupId: number, weekStart: string) =>
    api.get<Attendance[]>(`/attendance/weekly?groupId=${groupId}&weekStart=${weekStart}`).then((r) => r.data),
  bulkUpsert: (data: { date: string; records: { studentId: number; present: boolean }[] }) =>
    api.post('/attendance/bulk', data),
  upsert: (data: { studentId: number; date: string; present: boolean }) =>
    api.post<Attendance>('/attendance', data).then((r) => r.data),
};
