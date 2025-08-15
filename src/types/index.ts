export interface Student {
  id: string;
  name: string;
  registrationNumber: string;
  photoUrl?: string;
  department?: string;
  year?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  morningPresent: boolean;
  afternoonPresent: boolean;
  detectionConfidence?: number;
  timestamp: Date;
}

export interface DetectionResult {
  studentId: string;
  confidence: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface ClassSession {
  id: string;
  date: string;
  session: 'morning' | 'afternoon';
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  detectionResults: DetectionResult[];
  photoUrl?: string;
}