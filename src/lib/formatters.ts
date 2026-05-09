import { Student } from '@/types';

export function formatStudentName(s: Student): string {
  return s.lastName ? `${s.firstName} ${s.lastName}` : s.firstName;
}

export function getStudentInitials(s: Student): string {
  const last = s.lastName?.[0] ?? '';
  return `${s.firstName[0]}${last}`.toUpperCase();
}
