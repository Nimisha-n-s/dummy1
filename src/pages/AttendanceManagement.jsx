import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import {
  Search,
  CheckCircle,
  X,
  Clock,
  Filter,
  Save
} from "lucide-react";
import { motion } from "framer-motion";

const classes = [
  "SOE",
  "Computer Science",
  "Data Science",
  "Artificial Intelligence",
  "Electrical",
  "Electronics",
  "Civil",
  "Robotics",
  "Biomedical",
];

const hours = [1, 2, 3, 4, 5, 6, 7, 8];

export default function AttendanceManagement() {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Filters
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedHour, setSelectedHour] = useState("1");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

  // Attendance state: { studentId: status }
  const [attendanceState, setAttendanceState] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [studentsRes, subjectsRes] = await Promise.all([
        api.getStudents(),
        api.getTeacherSubjects(),
      ]);
      
      const studentsWithAttendance = studentsRes.map(s => ({
        ...s,
        attendance: s.attendance || 0,
      }));

      setStudents(studentsWithAttendance);
      setSubjects(subjectsRes);
      if (subjectsRes.length > 0) {
        setSelectedSubject(subjectsRes[0].id);
      }
      
      // Initialize attendance state to empty, or default to "Present"
      const initialAttendance = {};
      studentsWithAttendance.forEach(s => {
        initialAttendance[s.id] = "Present";
      });
      setAttendanceState(initialAttendance);
      
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (studentId, status) => {
    setAttendanceState(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleSaveAttendance = async () => {
    if (!selectedClass || !selectedSubject || !selectedDate) {
      alert("Please select Class, Subject, and Date.");
      return;
    }

    setSaving(true);
    try {
      // Create a promise for each student in the selected class
      const promises = filteredStudents.map(student => {
        const data = {
          subject_id: selectedSubject,
          date: selectedDate,
          hour: selectedHour,
          status: attendanceState[student.id] || "Present",
          class: selectedClass
        };
        return api.updateAttendance(student.id, data);
      });

      await Promise.all(promises);
      alert("Attendance saved successfully for the class!");
      fetchData(); // Refresh
    } catch (err) {
      alert(err.message || "Failed to save attendance.");
    } finally {
      setSaving(false);
    }
  };

  const filteredStudents = students.filter(
    (s) => s.class === selectedClass
  );

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Attendance Tracker</h1>
        <p className="text-slate-500 mt-1">
          Monitor and log daily attendance for all students
        </p>
      </div>

      {/* Filters Section */}
      <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full -mr-20 -mt-20 blur-3xl opacity-50 pointer-events-none"></div>
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <label className="block text-[11px] font-black text-slate-400 mb-2 uppercase tracking-widest">Class</label>
            <select
              className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-bold shadow-sm hover:border-blue-200 transition-all focus:bg-white cursor-pointer"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              <option value="">Select Class</option>
              {classes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-black text-slate-400 mb-2 uppercase tracking-widest">Subject</label>
            <select
              className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-bold shadow-sm hover:border-blue-200 transition-all focus:bg-white cursor-pointer"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              <option value="">Select Subject</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-black text-slate-400 mb-2 uppercase tracking-widest">Hour / Period</label>
            <select
              className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-bold shadow-sm hover:border-blue-200 transition-all focus:bg-white cursor-pointer"
              value={selectedHour}
              onChange={(e) => setSelectedHour(e.target.value)}
            >
              {hours.map(h => <option key={h} value={h}>Hour {h}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-black text-slate-400 mb-2 uppercase tracking-widest">Date</label>
            <input
              type="date"
              className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-bold shadow-sm hover:border-blue-200 transition-all focus:bg-white cursor-pointer"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
           <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-100 border-t-blue-600"></div>
        </div>
      ) : selectedClass ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                <Filter size={16} />
              </span>
              Students in {selectedClass}
              <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-xs font-bold tracking-widest uppercase">
                {filteredStudents.length} Found
              </span>
            </h2>
            {filteredStudents.length > 0 && (
              <button
                onClick={handleSaveAttendance}
                disabled={saving}
                className="flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black rounded-2xl transition-all shadow-xl shadow-blue-200 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0"
              >
                {saving ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/20 border-t-white"></div>
                ) : (
                  <Save size={18} />
                )}
                {saving ? "Saving..." : "Save Attendance"}
              </button>
            )}
          </div>
          
          <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden ring-1 ring-slate-900/5">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest w-1/3">Student</th>
                    <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest w-1/4">Semester</th>
                    <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.length === 0 ? (
                     <tr>
                       <td colSpan={3} className="px-8 py-20 text-center">
                         <div className="flex flex-col items-center justify-center text-slate-500">
                           <Search className="w-12 h-12 text-slate-200 mb-4" />
                           <p className="font-bold text-slate-600">No students found</p>
                           <p className="text-sm">Try selecting a different class</p>
                         </div>
                       </td>
                     </tr>
                  ) : (
                    filteredStudents.map((student) => (
                      <tr key={student.id} className="hover:bg-blue-50/30 transition-colors group">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-blue-100 text-indigo-600 rounded-xl flex items-center justify-center font-black shadow-inner ring-1 ring-indigo-500/10">
                              {student.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{student.name}</p>
                              <p className="text-[11px] font-medium text-slate-400">@{student.username}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                           <span className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl text-[11px] font-black uppercase tracking-wider">
                             Semester {student.semester}
                           </span>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex items-center justify-center gap-1.5 p-1 bg-slate-50 rounded-2xl w-fit mx-auto border border-slate-100 shadow-inner">
                            <button
                              onClick={() => handleStatusChange(student.id, "Present")}
                              className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-wide transition-all ${
                                attendanceState[student.id] === "Present"
                                  ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 ring-1 ring-emerald-600"
                                  : "text-slate-500 hover:bg-emerald-50 hover:text-emerald-600"
                              }`}
                            >
                              Present
                            </button>
                            <button
                              onClick={() => handleStatusChange(student.id, "Absent")}
                              className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-wide transition-all ${
                                attendanceState[student.id] === "Absent"
                                  ? "bg-red-500 text-white shadow-lg shadow-red-500/30 ring-1 ring-red-600"
                                  : "text-slate-500 hover:bg-red-50 hover:text-red-600"
                              }`}
                            >
                              Absent
                            </button>
                            <button
                              onClick={() => handleStatusChange(student.id, "Late")}
                              className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-wide transition-all ${
                                attendanceState[student.id] === "Late"
                                  ? "bg-orange-500 text-white shadow-lg shadow-orange-500/30 ring-1 ring-orange-600"
                                  : "text-slate-500 hover:bg-orange-50 hover:text-orange-600"
                              }`}
                            >
                              Late
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-24 bg-white rounded-[2rem] border border-slate-200 border-dashed shadow-sm"
        >
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-500">
            <CheckCircle className="h-10 w-10 opacity-50" />
          </div>
          <h3 className="text-xl font-black text-slate-800 tracking-tight">Ready to Check Attendance</h3>
          <p className="text-slate-500 mt-2 font-medium max-w-sm mx-auto">
            Select a class from the filters above to view students and start marking their daily attendance.
          </p>
        </motion.div>
      )}
    </div>
  );
}
