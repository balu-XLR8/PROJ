import React, { useState } from 'react';
import { Calendar, Users, TrendingUp, Download, Filter } from 'lucide-react';
import { Student, AttendanceRecord } from '../types';

interface AttendanceReportProps {
  students: Student[];
  attendanceRecords: AttendanceRecord[];
}

export const AttendanceReport: React.FC<AttendanceReportProps> = ({
  students,
  attendanceRecords
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const getAttendanceForDate = (date: string) => {
    return attendanceRecords.filter(record => record.date === date);
  };

  const getStudentAttendanceStatus = (studentId: string, date: string) => {
    const record = attendanceRecords.find(r => r.studentId === studentId && r.date === date);
    if (!record) return { morning: false, afternoon: false };
    return {
      morning: record.morningPresent,
      afternoon: record.afternoonPresent
    };
  };

  const dailyRecords = getAttendanceForDate(selectedDate);
  const presentMorning = dailyRecords.filter(r => r.morningPresent).length;
  const presentAfternoon = dailyRecords.filter(r => r.afternoonPresent).length;
  const morningOnlyPresent = dailyRecords.filter(r => r.morningPresent && !r.afternoonPresent).length;

  const getStatusColor = (morning: boolean, afternoon: boolean) => {
    if (morning && afternoon) return 'bg-green-100 text-green-800 border-green-200';
    if (morning && !afternoon) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    if (!morning && afternoon) return 'bg-blue-100 text-blue-800 border-blue-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  const getStatusText = (morning: boolean, afternoon: boolean) => {
    if (morning && afternoon) return 'Full Day Present';
    if (morning && !afternoon) return 'Morning Only';
    if (!morning && afternoon) return 'Afternoon Only';
    return 'Absent';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Attendance Report</h2>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(['daily', 'weekly', 'monthly'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  viewMode === mode
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Students</p>
              <p className="text-3xl font-bold text-gray-900">{students.length}</p>
            </div>
            <Users size={24} className="text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Morning Present</p>
              <p className="text-3xl font-bold text-green-600">{presentMorning}</p>
            </div>
            <TrendingUp size={24} className="text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Afternoon Present</p>
              <p className="text-3xl font-bold text-blue-600">{presentAfternoon}</p>
            </div>
            <Calendar size={24} className="text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Morning Only</p>
              <p className="text-3xl font-bold text-yellow-600">{morningOnlyPresent}</p>
            </div>
            <Filter size={24} className="text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Detailed Attendance Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            Attendance Details - {new Date(selectedDate).toLocaleDateString()}
          </h3>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
            <Download size={20} />
            Export
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Registration No.
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Morning
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Afternoon
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {students.map((student) => {
                const { morning, afternoon } = getStudentAttendanceStatus(student.id, selectedDate);
                return (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                          {student.photoUrl ? (
                            <img src={student.photoUrl} alt={student.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Users size={20} className="text-gray-400" />
                            </div>
                          )}
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{student.name}</div>
                          <div className="text-sm text-gray-500">{student.department}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.registrationNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        morning ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {morning ? 'Present' : 'Absent'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        afternoon ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {afternoon ? 'Present' : 'Absent'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full border ${
                        getStatusColor(morning, afternoon)
                      }`}>
                        {getStatusText(morning, afternoon)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {students.length === 0 && (
        <div className="text-center py-12">
          <Users size={48} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No students found. Add students to view attendance reports.</p>
        </div>
      )}
    </div>
  );
};