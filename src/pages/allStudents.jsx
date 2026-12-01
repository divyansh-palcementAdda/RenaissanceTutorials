import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Users,
  Award,
  BookOpen,
  MapPin,
  Plus,
  Download,
  Eye,
  Edit2,
  Trash2,
  RefreshCw,
  FileCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  Loader2,
  FileSpreadsheet,
} from 'lucide-react';
import Table from '../components/common/Table';
import SearchInput from '../components/common/SearchInput';
import ConfirmModal from '../components/common/ConfirmModal';
import Pagination from '../components/common/Pagination';
import StatCard from '../components/common/StatCard';
import StudentModal from '../components/common/StudentModal';
import CertificateModal from '../components/common/CertificateModal';
import {
  getRegistrations,
  getStudents,
  registerStudent,
  updateStudent,
  deleteStudent,
  issueCertificateForStudent,
  exportStudentsToCSV,
  exportStudentsToExcel,
  fetchAllRegistrations,
} from '../services/studentServices';

export default function AllStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);

  // Pagination & API state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [streamFilter, setStreamFilter] = useState('All');
  const [boardFilter, setBoardFilter] = useState('All');
  const [certFilter, setCertFilter] = useState('All');

  // Modals state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' | 'edit' | 'view'
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [certModalOpen, setCertModalOpen] = useState(false);
  const [certStudent, setCertStudent] = useState(null);

  // Debounce search input to avoid hitting API on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch paginated data from API (${API_BASE_URL}/registrations)
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getRegistrations({
        page: currentPage - 1, // API is 0-indexed
        size: pageSize,
        search: debouncedSearch,
        sortBy: 'createdAt',
        sortDir: 'DESC',
      });

      setStudents(res.content || []);
      setTotalPages(res.totalPages || 1);
      setTotalElements(res.totalElements ?? (res.content ? res.content.length : 0));
    } catch (err) {
      console.error('Failed to load registrations:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, debouncedSearch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Overall and current page stats
  const stats = useMemo(() => {
    const total = totalElements;
    const certIssued = students.filter((s) => s.certificateGenerated).length;
    const certPending = students.filter((s) => !s.certificateGenerated).length;
    const mpStudents = students.filter(
      (s) =>
        s.state?.toLowerCase().includes('madhya pradesh') ||
        s.city?.toLowerCase().includes('indore')
    ).length;
    return { total, certIssued, certPending, mpStudents };
  }, [students, totalElements]);

  // Optional secondary client filtering if stream/board/certificate filters are set
  const displayedStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesStream = streamFilter === 'All' ? true : s.course === streamFilter;
      const matchesBoard = boardFilter === 'All' ? true : s.board === boardFilter;
      const matchesCert =
        certFilter === 'All'
          ? true
          : certFilter === 'Issued'
            ? s.certificateGenerated
            : !s.certificateGenerated;

      return matchesStream && matchesBoard && matchesCert;
    });
  }, [students, streamFilter, boardFilter, certFilter]);

  // Handlers
  const handleOpenAdd = () => {
    setSelectedStudent(null);
    setModalMode('add');
    setStudentModalOpen(true);
  };

  const handleOpenEdit = (student) => {
    setSelectedStudent(student);
    setModalMode('edit');
    setStudentModalOpen(true);
  };

  const handleOpenView = (student) => {
    setSelectedStudent(student);
    setModalMode('view');
    setStudentModalOpen(true);
  };

  const handleOpenCertificate = (student) => {
    setCertStudent(student);
    setCertModalOpen(true);
  };

  const handleSaveStudent = async (formData) => {
    try {
      if (modalMode === 'add') {
        await registerStudent(formData);
      } else if (modalMode === 'edit') {
        await updateStudent(selectedStudent.id, formData);
      }
      setStudentModalOpen(false);
      loadData();
    } catch (err) {
      alert('Error saving student: ' + err.message);
    }
  };

  const handleDeleteClick = (student) => {
    setStudentToDelete(student);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!studentToDelete) return;
    setIsDeleting(true);
    try {
      await deleteStudent(studentToDelete.id);
      setDeleteModalOpen(false);
      setStudentToDelete(null);
      loadData();
    } catch (err) {
      alert('Failed to delete student: ' + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleQuickIssue = async (student) => {
    try {
      const updated = await issueCertificateForStudent(student.id);
      setStudents((prev) => prev.map((s) => (s.id === student.id ? updated : s)));
    } catch (err) {
      alert('Failed to issue certificate: ' + err.message);
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setDebouncedSearch('');
    setStreamFilter('All');
    setBoardFilter('All');
    setCertFilter('All');
    setCurrentPage(1);
  };

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const allRecords = await fetchAllRegistrations();
      exportStudentsToCSV(allRecords && allRecords.length > 0 ? allRecords : displayedStudents);
    } catch (err) {
      console.error('Export error, fallback to displayed:', err);
      exportStudentsToCSV(displayedStudents);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportExcel = async () => {
    setIsExportingExcel(true);
    try {
      // Fetch all student registrations across all pages from API
      const allRecords = await fetchAllRegistrations();
      const recordsToExport =
        allRecords && allRecords.length > 0
          ? allRecords
          : students.length > 0
            ? students
            : displayedStudents;

      exportStudentsToExcel(recordsToExport, 'All_Students_Registrations');
    } catch (err) {
      console.error('Export Excel error, fallback to displayed:', err);
      exportStudentsToExcel(
        students.length > 0 ? students : displayedStudents,
        'Students_Registrations'
      );
    } finally {
      setIsExportingExcel(false);
    }
  };

  // Table Columns with S.No
  const columns = [
    {
      key: 'serialNo',
      title: 'S.No',
      width: '70px',
      className: 'text-center',
      render: (_, __, index) => {
        const serialNo = (currentPage - 1) * pageSize + index + 1;
        return (
          <span className="inline-block min-w-[32px] rounded-md border border-gray-200 bg-gray-100/80 px-2 py-1 text-center font-mono text-xs font-semibold text-gray-700">
            {serialNo}
          </span>
        );
      },
    },
    {
      key: 'student',
      title: 'Student Details',
      render: (_, row) => (
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600/20 text-emerald-600 font-bold text-xs border border-emerald-500/30">
            {(row.fullName || 'S').charAt(0).toUpperCase()}
          </div>
          <div>
            <span className="font-semibold text-gray-900 block">{row.fullName}</span>
            <span className="block text-xs text-gray-500">{row.email}</span>
            <span className="text-[11px] text-gray-500 font-mono">
              📞 {row.mobileNumber}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'school',
      title: 'School & Location',
      render: (_, row) => (
        <div>
          <span className="text-xs font-medium text-gray-800 block truncate max-w-xs" title={row.schoolName}>
            {row.schoolName}
          </span>
          <span className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
            <MapPin className="h-3 w-3 text-emerald-600 flex-shrink-0" />
            <span>
              {row.city || 'Indore'}, {row.state || 'Madhya Pradesh'}
            </span>
          </span>
        </div>
      ),
    },
    {
      key: 'course',
      title: 'Stream & Board',
      render: (_, row) => (
        <div className="space-y-1">
          <span className="inline-block rounded-md bg-gray-100 px-2 py-0.5 text-xs font-semibold text-emerald-600 border border-gray-200">
            {row.course || 'GENERAL'}
          </span>
          <span className="block text-[11px] text-gray-500 font-medium">
            {row.board || 'MP_BOARD'}
          </span>
        </div>
      ),
    },
    {
      key: 'certificate',
      title: 'Certificate Issuance',
      render: (_, row) => (
        <div>
          {row.certificateGenerated ? (
            <div className="space-y-1">
              <span className="inline-flex items-center space-x-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600">
                <CheckCircle2 className="h-3 w-3" />
                <span>Issued</span>
              </span>
              <span className="block font-mono text-[11px] text-emerald-600 font-medium">
                {row.certificateId}
              </span>
            </div>
          ) : (
            <div className="space-y-1">
              <span className="inline-flex items-center space-x-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600">
                <Clock className="h-3 w-3" />
                <span>Pending</span>
              </span>
              <button
                onClick={() => handleQuickIssue(row)}
                className="text-[11px] text-emerald-600 hover:text-emerald-700 font-semibold underline block cursor-pointer"
              >
                Issue Now
              </button>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'date',
      title: 'Registered On',
      render: (_, row) => (
        <span className="text-xs text-gray-500">
          {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'N/A'}
        </span>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      width: '140px',
      render: (_, row) => (
        <div className="flex items-center space-x-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => handleOpenView(row)}
            title="View Full Profile"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-emerald-600 transition-colors"
          >
            <Eye className="h-4 w-4" />
          </button>

          <button
            onClick={() => handleOpenCertificate(row)}
            title="Preview & Download Certificate"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-emerald-600 transition-colors"
          >
            <Award className="h-4 w-4" />
          </button>

          <button
            onClick={() => handleOpenEdit(row)}
            title="Edit Details"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-cyan-400 transition-colors"
          >
            <Edit2 className="h-4 w-4" />
          </button>

          <button
            onClick={() => handleDeleteClick(row)}
            title="Delete Record"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-2.5">
            <span>Student Registration Records</span>
            <span className="rounded-full bg-emerald-950/80 text-emerald-600 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold">
              Live API ({totalElements})
            </span>
          </h1>
          <p className="mt-1 text-xs text-gray-700">
            Manage student registrations from API, track certificate issuance, and generate certificates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportExcel}
            disabled={isExportingExcel}
            title="Download all registrations in Excel format (.xlsx)"
            className="flex items-center space-x-2 rounded-xl border border-emerald-600/50 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-900/60 hover:text-emerald-100 hover:border-emerald-500 transition-colors disabled:opacity-50 cursor-pointer shadow-sm shadow-emerald-950/40"
          >
            {isExportingExcel ? (
              <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
            ) : (
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            )}
            <span>{isExportingExcel ? 'Downloading Excel...' : 'Download Excel'}</span>
          </button>

          <button
            onClick={handleExportCSV}
            disabled={isExporting}
            title="Export registrations as CSV"
            className="flex items-center space-x-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-100 hover:text-gray-900 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isExporting ? <Loader2 className="h-4 w-4 animate-spin text-emerald-600" /> : <Download className="h-4 w-4" />}
            <span>{isExporting ? 'Exporting...' : 'Export CSV'}</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="flex items-center space-x-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-900/30 hover:bg-emerald-700 active:bg-emerald-800 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Register Student</span>
          </button>
        </div>
      </div>

      {/* Metrics Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Registered Students"
          value={stats.total}
          change="Live from API"
          changeType="positive"
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Certificates Issued"
          value={stats.certIssued}
          change="Current Page"
          changeType="positive"
          icon={Award}
          color="emerald"
        />
        <StatCard
          title="Pending Issuance"
          value={stats.certPending}
          change={stats.certPending === 0 ? 'All cleared' : 'Action required'}
          changeType={stats.certPending === 0 ? 'positive' : 'negative'}
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="MP Region Participants"
          value={stats.mpStudents}
          change="Indore Region"
          changeType="positive"
          icon={MapPin}
          color="cyan"
        />
      </div>

      {/* Control Bar: Search, Filters, and Page Size */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="w-full lg:max-w-md">
            <SearchInput
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by student name, school, email, phone, or certificate ID..."
            />
          </div>

          {/* Filters & Page Size */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Stream */}
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-500">Stream:</span>
              <select
                value={streamFilter}
                onChange={(e) => setStreamFilter(e.target.value)}
                className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 focus:border-emerald-500 focus:outline-none"
              >
                <option value="All">All Streams</option>
                <option value="PCM">Science (PCM)</option>
                <option value="PCB">Science (PCB)</option>
                <option value="COMMERCE">Commerce</option>
                <option value="ARTS">Arts / Humanities</option>
                <option value="AGRICULTURE">Agriculture</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            {/* Board */}
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-500">Board:</span>
              <select
                value={boardFilter}
                onChange={(e) => setBoardFilter(e.target.value)}
                className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 focus:border-emerald-500 focus:outline-none"
              >
                <option value="All">All Boards</option>
                <option value="CBSE">CBSE</option>
                <option value="MP_BOARD">MP Board</option>
                <option value="ICSE">ICSE</option>
                <option value="UP_BOARD">UP Board</option>
                <option value="RBSE">Rajasthan (RBSE)</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            {/* Certificate Status */}
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-500">Certificate:</span>
              <select
                value={certFilter}
                onChange={(e) => setCertFilter(e.target.value)}
                className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 focus:border-emerald-500 focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Issued">Issued</option>
                <option value="Pending">Pending</option>
              </select>
            </div>

            {/* Page Size */}
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-500">Rows:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-900 focus:border-emerald-500 focus:outline-none"
              >
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>

            {(searchTerm || streamFilter !== 'All' || boardFilter !== 'All' || certFilter !== 'All') && (
              <button
                onClick={handleResetFilters}
                className="flex items-center space-x-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors"
                title="Reset all filters"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <Table
        columns={columns}
        data={displayedStudents}
        isLoading={loading}
        emptyMessage="No students match the selected criteria."
      />

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalElements}
        pageSize={pageSize}
        onPageChange={(page) => setCurrentPage(page)}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => {
          if (!isDeleting) setDeleteModalOpen(false);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Student Registration"
        message={`Are you sure you want to permanently remove "${studentToDelete?.fullName}" (${studentToDelete?.email})? Their issued certificate (${studentToDelete?.certificateId}) will be invalidated.`}
        confirmText="Confirm Delete"
        cancelText="Cancel"
        type="danger"
        isLoading={isDeleting}
      />

      {/* Student Form Modal (Add / Edit / View) */}
      <StudentModal
        isOpen={studentModalOpen}
        onClose={() => setStudentModalOpen(false)}
        onSubmit={handleSaveStudent}
        initialData={selectedStudent}
        mode={modalMode}
      />

      {/* Certificate Preview and Management Modal */}
      <CertificateModal
        isOpen={certModalOpen}
        onClose={() => setCertModalOpen(false)}
        student={certStudent}
        onCertificateUpdated={(updated) => {
          setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        }}
      />
    </div>
  );
}
