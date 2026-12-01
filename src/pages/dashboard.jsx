import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Award,
  BookOpen,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Sparkles,
  MapPin,
  CheckCircle2,
  Clock,
  School,
  ExternalLink,
} from 'lucide-react';
import StatCard from '../components/common/StatCard';
import CertificateModal from '../components/common/CertificateModal';
import { getStudents, getActiveSeminar } from '../services/studentServices';

export default function Dashboard() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [seminar, setSeminar] = useState(null);
  const [loading, setLoading] = useState(true);

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [certModalOpen, setCertModalOpen] = useState(false);

  useEffect(() => {
    async function init() {
      setLoading(true);
      try {
        const [studentList, activeSem] = await Promise.all([
          getStudents(),
          getActiveSeminar(),
        ]);
        setStudents(studentList);
        setSeminar(activeSem);
      } catch (err) {
        console.error('Dashboard init error:', err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  // Compute stats
  const totalStudents = students.length;
  const certsIssued = students.filter((s) => s.certificateGenerated).length;
  const deliveryRate = totalStudents > 0 ? Math.round((certsIssued / totalStudents) * 100) : 100;

  // Stream counts
  const streamCounts = useMemo(() => {
    const counts = {};
    students.forEach((s) => {
      const stream = s.course || 'OTHER';
      counts[stream] = (counts[stream] || 0) + 1;
    });
    return counts;
  }, [students]);

  // Board counts
  const boardCounts = useMemo(() => {
    const counts = {};
    students.forEach((s) => {
      const board = s.board || 'OTHER';
      counts[board] = (counts[board] || 0) + 1;
    });
    return counts;
  }, [students]);

  // City counts
  const cityCounts = useMemo(() => {
    const counts = {};
    students.forEach((s) => {
      const city = s.city || 'Other';
      counts[city] = (counts[city] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  }, [students]);

  const recentRegistrations = useMemo(() => {
    return [...students].slice(0, 5);
  }, [students]);

  const handleOpenCert = (student) => {
    setSelectedStudent(student);
    setCertModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Administrative Dashboard
          </h1>
          <p className="text-xs text-gray-700">
            Real-time monitoring of student registrations and automated certificate issuance workflow.
          </p>
        </div>
        <div className="flex items-center space-x-2 text-xs text-gray-700 bg-white px-3.5 py-1.5 rounded-xl border border-gray-200">
          <Calendar className="h-4 w-4 text-emerald-600" />
          <span>Academic Term 2026-2027</span>
        </div>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Student Registrations"
          value={totalStudents}
          change="+100% Verified"
          changeType="positive"
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Certificates Granted"
          value={certsIssued}
          change={`${deliveryRate}% Issuance`}
          changeType="positive"
          icon={Award}
          color="emerald"
        />
        <StatCard
          title="Active Live Seminar"
          value={seminar?.title || 'FUTURE UNLOCKED'}
          change="Campus Event"
          changeType="positive"
          icon={Sparkles}
          color="cyan"
        />
        <StatCard
          title="Certificate Success Rate"
          value={`${deliveryRate}%`}
          change="Automated PDF"
          changeType="positive"
          icon={TrendingUp}
          color="amber"
        />
      </div>

      {/* Active Seminar Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-emerald-50/60 p-6 shadow-xs relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Current Registered Seminar Program
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
              {seminar?.title || 'FUTURE UNLOCKED'}{' '}
              <span className="text-sm font-normal text-emerald-600">
                — {seminar?.slug || 'From Dreams to Direction'}
              </span>
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-xs text-gray-700 pt-1">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-emerald-600" />
                <span>{seminar?.venue || 'Renaissance University Campus, Indore'}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <School className="h-4 w-4 text-emerald-600" />
                <span>{seminar?.organizer || 'Renaissance University, Indore (M.P.)'}</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate('/students')}
              className="flex items-center space-x-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-emerald-900/30 hover:bg-emerald-700 transition-colors"
            >
              <span>Manage Registrations</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => navigate('/certificates')}
              className="flex items-center space-x-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              <Award className="h-4 w-4 text-emerald-600" />
              <span>Verify Certificates</span>
            </button>
          </div>
        </div>
      </div>

      {/* Analytics Breakdown Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Stream Breakdown */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
              Students by Stream
            </h3>
            <span className="text-xs text-emerald-600 font-semibold">12th Courses</span>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Science (PCM)', key: 'PCM', color: 'bg-emerald-500' },
              { label: 'Science (PCB)', key: 'PCB', color: 'bg-emerald-500' },
              { label: 'Commerce', key: 'COMMERCE', color: 'bg-cyan-500' },
              { label: 'Arts / Humanities', key: 'ARTS', color: 'bg-amber-500' },
              { label: 'Agriculture', key: 'AGRICULTURE', color: 'bg-teal-500' },
            ].map((item) => {
              const count = streamCounts[item.key] || 0;
              const pct = totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
              return (
                <div key={item.key} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-700 font-medium">{item.label}</span>
                    <span className="font-semibold text-gray-900">
                      {count} <span className="text-gray-500 font-normal">({pct}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                    <div
                      className={`${item.color} h-full rounded-full transition-all duration-300`}
                      style={{ width: `${Math.max(pct, 5)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Board Breakdown */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
              Education Boards
            </h3>
            <span className="text-xs text-emerald-600 font-semibold">Affiliations</span>
          </div>
          <div className="space-y-3">
            {[
              { label: 'CBSE Board', key: 'CBSE', count: boardCounts['CBSE'] || 0 },
              { label: 'MP Board', key: 'MP_BOARD', count: boardCounts['MP_BOARD'] || 0 },
              { label: 'ICSE Board', key: 'ICSE', count: boardCounts['ICSE'] || 0 },
              { label: 'Other State Boards', key: 'OTHER', count: boardCounts['OTHER'] || 0 },
            ].map((b) => (
              <div
                key={b.key}
                className="flex items-center justify-between rounded-xl bg-white p-3 text-xs"
              >
                <span className="text-gray-800 font-medium">{b.label}</span>
                <span className="font-mono font-bold text-emerald-600">{b.count} Students</span>
              </div>
            ))}
          </div>
        </div>

        {/* Geographic Distribution */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
              Top Student Cities
            </h3>
            <span className="text-xs text-cyan-400 font-semibold">Geographic</span>
          </div>
          <div className="space-y-3">
            {cityCounts.map(([city, count]) => (
              <div
                key={city}
                className="flex items-center justify-between rounded-xl bg-white p-3 text-xs"
              >
                <div className="flex items-center space-x-2">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-gray-800 font-medium">{city}</span>
                </div>
                <span className="font-semibold text-emerald-600">{count} Registered</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Student Registrations & Issued Certificates */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-gray-900">
              Recent Student Registrations & Issuances
            </h3>
            <p className="text-xs text-gray-500">
              Live updates collected directly from the Student Frontend registration form.
            </p>
          </div>
          <button
            onClick={() => navigate('/students')}
            className="flex items-center space-x-1 text-xs text-emerald-600 hover:text-emerald-700 font-semibold"
          >
            <span>View All Records</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-200 text-gray-500 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-3">Student Name</th>
                <th className="py-3 px-3">School / Institution</th>
                <th className="py-3 px-3">Course</th>
                <th className="py-3 px-3">Location</th>
                <th className="py-3 px-3">Certificate ID</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentRegistrations.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="py-3 px-3 font-semibold text-gray-900">
                    {student.fullName}
                    <span className="block text-[11px] text-gray-500 font-normal">
                      {student.email}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-gray-700 max-w-xs truncate">
                    {student.schoolName}
                  </td>
                  <td className="py-3 px-3">
                    <span className="rounded bg-gray-100 px-2 py-0.5 font-semibold text-emerald-600 border border-gray-200">
                      {student.course}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-gray-700">
                    {student.city}, {student.state}
                  </td>
                  <td className="py-3 px-3">
                    {student.certificateGenerated ? (
                      <span className="font-mono font-semibold text-emerald-600">
                        {student.certificateId}
                      </span>
                    ) : (
                      <span className="text-amber-600 font-medium">Pending Issue</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => handleOpenCert(student)}
                      className="inline-flex items-center space-x-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                    >
                      <Award className="h-3.5 w-3.5" />
                      <span>Certificate</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Certificate Modal */}
      <CertificateModal
        isOpen={certModalOpen}
        onClose={() => setCertModalOpen(false)}
        student={selectedStudent}
        onCertificateUpdated={(updated) => {
          setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        }}
      />
    </div>
  );
}
