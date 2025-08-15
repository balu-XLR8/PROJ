import React, { useState, useEffect } from 'react';
import { Users, Camera, BarChart3, Settings, Brain, BookOpen } from 'lucide-react';
import { StudentManager } from './components/StudentManager';
import { CameraCapture } from './components/CameraCapture';
import { AttendanceReport } from './components/AttendanceReport';
import { Student, AttendanceRecord, ClassSession } from './types';
import { storageService } from './services/storage';
import { aiDetectionService } from './services/aiDetection';

type TabType = 'students' | 'camera' | 'reports' | 'settings';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('students');
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentSession, setCurrentSession] = useState<'morning' | 'afternoon'>('morning');

  useEffect(() => {
    // Load data from storage
    const savedStudents = storageService.getStudents();
    const savedRecords = storageService.getAttendanceRecords();
    setStudents(savedStudents);
    setAttendanceRecords(savedRecords);
    
    // Train AI model with current students
    aiDetectionService.trainModel(savedStudents);
  }, []);

  const handleAddStudent = (student: Student) => {
    const updatedStudents = [...students, student];
    setStudents(updatedStudents);
    storageService.addStudent(student);
    aiDetectionService.trainModel(updatedStudents);
  };

  const handleUpdateStudent = (id: string, updates: Partial<Student>) => {
    const updatedStudents = students.map(s => s.id === id ? { ...s, ...updates } : s);
    setStudents(updatedStudents);
    storageService.updateStudent(id, updates);
    aiDetectionService.trainModel(updatedStudents);
  };

  const handleDeleteStudent = (id: string) => {
    const updatedStudents = students.filter(s => s.id !== id);
    setStudents(updatedStudents);
    storageService.deleteStudent(id);
    aiDetectionService.trainModel(updatedStudents);
  };

  const handlePhotoCapture = async (photoData: string) => {
    setIsProcessing(true);
    console.log('Starting photo capture process...');
    try {
      console.log('Calling AI detection service...');
      const detectionResults = await aiDetectionService.detectStudents(photoData);
      console.log('AI detection returned:', detectionResults.length, 'students');
      
      // Update attendance records
      const today = new Date().toISOString().split('T')[0];
      const updatedRecords = [...attendanceRecords];
      
      // Mark detected students as present
      detectionResults.forEach(result => {
        const existingRecordIndex = updatedRecords.findIndex(
          r => r.studentId === result.studentId && r.date === today
        );
        
        if (existingRecordIndex !== -1) {
          // Update existing record
          if (currentSession === 'morning') {
            updatedRecords[existingRecordIndex].morningPresent = true;
          } else {
            updatedRecords[existingRecordIndex].afternoonPresent = true;
          }
        } else {
          // Create new record
          const newRecord: AttendanceRecord = {
            id: crypto.randomUUID(),
            studentId: result.studentId,
            date: today,
            morningPresent: currentSession === 'morning',
            afternoonPresent: currentSession === 'afternoon',
            detectionConfidence: result.confidence,
            timestamp: new Date()
          };
          updatedRecords.push(newRecord);
        }
        
        storageService.saveAttendanceRecord(updatedRecords[updatedRecords.length - 1] || 
          updatedRecords.find(r => r.studentId === result.studentId && r.date === today)!);
      });
      
      setAttendanceRecords(updatedRecords);
      
      console.log('Attendance records updated');
      
      // Save session data
      const session: ClassSession = {
        id: crypto.randomUUID(),
        date: today,
        session: currentSession,
        totalStudents: students.length,
        presentCount: detectionResults.length,
        absentCount: students.length - detectionResults.length,
        detectionResults,
        photoUrl: photoData
      };
      
      storageService.saveClassSession(session);
      
      return detectionResults;
    } catch (error) {
      console.error('Detection error:', error);
      return [];
    } finally {
      setIsProcessing(false);
    }
  };

  const tabs = [
    { id: 'students' as TabType, name: 'Student Management', icon: Users },
    { id: 'camera' as TabType, name: 'AI Detection', icon: Camera },
    { id: 'reports' as TabType, name: 'Attendance Reports', icon: BarChart3 },
    { id: 'settings' as TabType, name: 'Settings', icon: Settings }
  ];

  const todayStats = storageService.getAttendanceStats(new Date().toISOString().split('T')[0]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Brain size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">AI Attendance System</h1>
                <p className="text-sm text-gray-600">Smart classroom attendance with face recognition</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setCurrentSession('morning')}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    currentSession === 'morning'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Morning
                </button>
                <button
                  onClick={() => setCurrentSession('afternoon')}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    currentSession === 'afternoon'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Afternoon
                </button>
              </div>
              
              <div className="bg-blue-50 px-4 py-2 rounded-lg border border-blue-200">
                <div className="text-xs text-blue-600 font-medium">Today's Attendance</div>
                <div className="text-sm font-bold text-blue-900">
                  {todayStats.morningPresent + todayStats.afternoonPresent} / {todayStats.totalStudents * 2}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon size={20} />
                  {tab.name}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'students' && (
          <StudentManager
            students={students}
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
          />
        )}
        
        {activeTab === 'camera' && (
          <CameraCapture
            onPhotoCapture={handlePhotoCapture}
            isProcessing={isProcessing}
          />
        )}
        
        {activeTab === 'reports' && (
          <AttendanceReport
            students={students}
            attendanceRecords={attendanceRecords}
          />
        )}
        
        {activeTab === 'settings' && (
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">System Settings</h2>
            
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-3">
                  <BookOpen size={20} className="text-blue-600" />
                  <h3 className="font-semibold text-blue-900">AI Model Status</h3>
                </div>
                <p className="text-blue-700 text-sm mb-3">
                  The AI detection system is trained with {students.length} registered students.
                </p>
                <button 
                  onClick={() => aiDetectionService.trainModel(students)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  Retrain AI Model
                </button>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Detection Settings</h4>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" defaultChecked />
                    <span className="ml-2 text-sm text-gray-700">Enable confidence threshold (75%)</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" defaultChecked />
                    <span className="ml-2 text-sm text-gray-700">Auto-save attendance records</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    <span className="ml-2 text-sm text-gray-700">Require manual confirmation for low confidence detections</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;