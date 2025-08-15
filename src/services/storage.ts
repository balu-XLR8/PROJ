import { Student, AttendanceRecord, ClassSession } from '../types';

const STORAGE_KEYS = {
  STUDENTS: 'attendance_students',
  RECORDS: 'attendance_records',
  SESSIONS: 'attendance_sessions'
};

export class StorageService {
  // Student management
  getStudents(): Student[] {
    const data = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    return data ? JSON.parse(data) : [];
  }

  saveStudents(students: Student[]) {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  }

  addStudent(student: Student) {
    const students = this.getStudents();
    students.push(student);
    this.saveStudents(students);
  }

  updateStudent(studentId: string, updates: Partial<Student>) {
    const students = this.getStudents();
    const index = students.findIndex(s => s.id === studentId);
    if (index !== -1) {
      students[index] = { ...students[index], ...updates };
      this.saveStudents(students);
    }
  }

  deleteStudent(studentId: string) {
    const students = this.getStudents().filter(s => s.id !== studentId);
    this.saveStudents(students);
  }

  // Attendance records
  getAttendanceRecords(): AttendanceRecord[] {
    const data = localStorage.getItem(STORAGE_KEYS.RECORDS);
    return data ? JSON.parse(data) : [];
  }

  saveAttendanceRecord(record: AttendanceRecord) {
    const records = this.getAttendanceRecords();
    const existingIndex = records.findIndex(
      r => r.studentId === record.studentId && r.date === record.date
    );
    
    if (existingIndex !== -1) {
      records[existingIndex] = record;
    } else {
      records.push(record);
    }
    
    localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
  }

  // Class sessions
  getClassSessions(): ClassSession[] {
    const data = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    return data ? JSON.parse(data) : [];
  }

  saveClassSession(session: ClassSession) {
    const sessions = this.getClassSessions();
    sessions.push(session);
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
  }

  // Analytics
  getAttendanceStats(date?: string) {
    const records = this.getAttendanceRecords();
    const students = this.getStudents();
    
    const filteredRecords = date 
      ? records.filter(r => r.date === date)
      : records;

    const totalStudents = students.length;
    const morningPresent = filteredRecords.filter(r => r.morningPresent).length;
    const afternoonPresent = filteredRecords.filter(r => r.afternoonPresent).length;
    const presentBothSessions = filteredRecords.filter(r => r.morningPresent && r.afternoonPresent).length;
    const morningOnlyPresent = filteredRecords.filter(r => r.morningPresent && !r.afternoonPresent).length;

    return {
      totalStudents,
      morningPresent,
      afternoonPresent,
      presentBothSessions,
      morningOnlyPresent,
      morningAbsent: totalStudents - morningPresent,
      afternoonAbsent: totalStudents - afternoonPresent
    };
  }
}

export const storageService = new StorageService();