import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Users,
  Eye,
  Trash2,
  Plus,
  RefreshCw,
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  Building,
  Award,
  Mail,
  Search,
} from 'lucide-react';
import Table from '../components/common/Table';
import SearchInput from '../components/common/SearchInput';
import Pagination from '../components/common/Pagination';
import ConfirmModal from '../components/common/ConfirmModal';
import StatCard from '../components/common/StatCard';
import SeminarModal from '../components/common/SeminarModal';
import {
  getSeminars,
  createSeminar,
  deleteSeminar,
} from '../services/seminarServices';

// Status badge styling
const STATUS_STYLES = {
  UPCOMING: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
  ONGOING: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
  COMPLETED: 'bg-gray-500/15 text-gray-500 border-gray-500/30',
  CANCELLED: 'bg-rose-500/15 text-rose-600 border-rose-500/30',
};

const STATUS_ICONS = {
  UPCOMING: Clock,
  ONGOING: CheckCircle2,
  COMPLETED: CheckCircle2,
  CANCELLED: XCircle,
};

function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.UPCOMING;
  const Icon = STATUS_ICONS[status] || Clock;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style}`}
    >
      <Icon className="h-3 w-3" />
      {status}
    </span>
  );
}

function FlagDot({ enabled, label }) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-medium ${enabled ? 'text-emerald-600' : 'text-gray-500'
        }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${enabled ? 'bg-emerald-400' : 'bg-gray-600'}`}
      />
      {label}
    </span>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

export default function Seminar() {
  const navigate = useNavigate();

  // Data
  const [seminars, setSeminars] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(8);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Create modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [seminarToDelete, setSeminarToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Load data
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getSeminars({
        page: currentPage - 1,
        size: pageSize,
        search: debouncedSearch,
        status: statusFilter,
        sortBy: 'createdAt',
        sortDir: 'DESC',
      });
      setSeminars(res.content || []);
      setTotalPages(res.totalPages || 1);
      setTotalElements(res.totalElements ?? 0);
    } catch (err) {
      console.error('Failed to load seminars:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, debouncedSearch, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Computed stat counts
  const statCounts = seminars.reduce(
    (acc, s) => {
      const st = s.status || 'UPCOMING';
      acc[st] = (acc[st] || 0) + 1;
      acc.total += 1;
      return acc;
    },
    { total: 0, UPCOMING: 0, ONGOING: 0, COMPLETED: 0, CANCELLED: 0 }
  );

  // Handlers
  const handleCreate = async (payload) => {
    setIsCreating(true);
    try {
      await createSeminar(payload);
      setCreateModalOpen(false);
      setCurrentPage(1);
      await loadData();
    } catch (err) {
      console.error('Create seminar failed:', err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteClick = (seminar, e) => {
    e.stopPropagation();
    setSeminarToDelete(seminar);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!seminarToDelete) return;
    setIsDeleting(true);
    try {
      await deleteSeminar(seminarToDelete.id);
      setDeleteModalOpen(false);
      setSeminarToDelete(null);
      if (seminars.length === 1 && currentPage > 1) {
        setCurrentPage((p) => p - 1);
      } else {
        await loadData();
      }
    } catch (err) {
      console.error('Delete seminar failed:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleViewDetail = (seminar) => {
    navigate(`/seminars/${seminar.id}`);
  };

  const columns = [
    {
      key: 'sno',
      title: 'S.No',
      width: '60px',
      render: (_, __, index) => (
        <span className="text-xs font-medium text-gray-500">
          {(currentPage - 1) * pageSize + index + 1}
        </span>
      ),
    },
    {
      key: 'title',
      title: 'Seminar',
      render: (_, seminar) => (
        <div className="min-w-[180px] max-w-xs">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-900 truncate">
              {seminar.title}
            </span>
            {seminar.isActive && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[9px] font-semibold text-emerald-600 flex-shrink-0">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE
              </span>
            )}
          </div>
          {seminar.description && (
            <p className="mt-0.5 text-[11px] text-gray-500 truncate">
              {seminar.description}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'seminarDate',
      title: 'Date & Time',
      render: (_, seminar) => (
        <div className="flex items-center gap-1.5 text-xs text-gray-600">
          <Calendar className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
          <span>{formatDateTime(seminar.seminarDate)}</span>
        </div>
      ),
    },
    {
      key: 'venue',
      title: 'Venue & Organizer',
      render: (_, seminar) => (
        <div className="space-y-0.5 max-w-[220px]">
          <div className="flex items-center gap-1.5 text-xs text-gray-700">
            <MapPin className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
            <span className="truncate">{seminar.venue || '—'}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
            <Building className="h-3 w-3 text-gray-400 flex-shrink-0" />
            <span className="truncate">{seminar.organizer || '—'}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'registrations',
      title: 'Registrations',
      render: (_, seminar) => {
        const registrationCount = seminar.registrationCount ?? seminar.registeredCount ?? 0;
        const fillPercent =
          seminar.maximumRegistrations > 0
            ? Math.min(
                100,
                Math.round((registrationCount / seminar.maximumRegistrations) * 100)
              )
            : 0;
        return (
          <div className="w-32">
            <div className="flex items-center justify-between mb-1 text-[11px]">
              <span className="font-semibold text-gray-700">
                {registrationCount} / {seminar.maximumRegistrations || '—'}
              </span>
              {seminar.maximumRegistrations > 0 && (
                <span className="text-gray-500">({fillPercent}%)</span>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full bg-gray-200">
              <div
                className={`h-1.5 rounded-full transition-all ${
                  fillPercent >= 90
                    ? 'bg-rose-500'
                    : fillPercent >= 70
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                }`}
                style={{ width: `${fillPercent}%` }}
              />
            </div>
          </div>
        );
      },
    },
    {
      key: 'status',
      title: 'Status',
      render: (_, seminar) => <StatusBadge status={seminar.status} />,
    },
    {
      key: 'flags',
      title: 'Features',
      render: (_, seminar) => (
        <div className="flex items-center gap-2.5">
          <FlagDot enabled={seminar.registrationEnabled} label="Reg." />
          <FlagDot enabled={seminar.certificateEnabled} label="Cert." />
          <FlagDot enabled={seminar.emailEnabled} label="Email" />
        </div>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      width: '150px',
      render: (_, seminar) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleViewDetail(seminar);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/20 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 hover:bg-emerald-600/30 hover:text-emerald-700 transition-colors"
          >
            <Eye className="h-3.5 w-3.5" />
            View & Edit
          </button>
          <button
            onClick={(e) => handleDeleteClick(seminar, e)}
            title="Delete Seminar"
            className="inline-flex items-center justify-center rounded-lg bg-rose-500/10 border border-rose-500/20 px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-500/20 hover:text-rose-700 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-screen-xl px-4 py-6 space-y-6">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600/20 border border-emerald-500/30">
                <Calendar className="h-5 w-5 text-emerald-600" />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-gray-900">Seminars</h1>
            </div>
            <p className="text-xs text-gray-500 ml-11">
              Manage all seminar events, registrations, and certification settings
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={() => setCreateModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 shadow-sm transition-colors"
            >
              <Plus className="h-4 w-4" />
              New Seminar
            </button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard
            title="Total Seminars"
            value={totalElements || statCounts.total}
            icon={Calendar}
            color="blue"
          />
          <StatCard
            title="Upcoming"
            value={statCounts.UPCOMING}
            icon={Clock}
            color="cyan"
          />
          <StatCard
            title="Ongoing"
            value={statCounts.ONGOING}
            icon={CheckCircle2}
            color="emerald"
          />
          <StatCard
            title="Completed"
            value={statCounts.COMPLETED}
            icon={Award}
            color="amber"
          />
        </div>

        {/* Filters Bar */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <SearchInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search seminar title, venue, organizer..."
            className="w-full sm:max-w-xs"
          />
          <div className="flex items-center gap-2 flex-wrap">
            {['All', 'UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED'].map((s) => (
              <button
                key={s}
                onClick={() => {
                  setStatusFilter(s);
                  setCurrentPage(1);
                }}
                className={`rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition-colors ${statusFilter === s
                    ? 'bg-emerald-600 border-emerald-500 text-white'
                    : 'border-gray-200 bg-white text-gray-500 hover:text-gray-900 hover:border-gray-300'
                  }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Seminars Table */}
        {!loading && seminars.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white py-20 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 border border-gray-200">
              <Calendar className="h-7 w-7 text-gray-500" />
            </div>
            <h3 className="text-base font-semibold text-gray-700">No seminars found</h3>
            <p className="mt-1 text-xs text-gray-500">
              {searchTerm || statusFilter !== 'All'
                ? 'Try adjusting your search or filter.'
                : 'Create your first seminar event to get started.'}
            </p>
            {!searchTerm && statusFilter === 'All' && (
              <button
                onClick={() => setCreateModalOpen(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Create First Seminar
              </button>
            )}
          </div>
        ) : (
          <Table
            columns={columns}
            data={seminars}
            isLoading={loading}
            emptyMessage="No seminars found"
            onRowClick={handleViewDetail}
          />
        )}

        {/* Pagination */}
        {!loading && seminars.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalElements}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      {/* Create Modal */}
      <SeminarModal
        isOpen={createModalOpen}
        onClose={() => !isCreating && setCreateModalOpen(false)}
        onSubmit={handleCreate}
        mode="create"
        isLoading={isCreating}
      />

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => !isDeleting && setDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Seminar"
        message={
          seminarToDelete
            ? `Are you sure you want to delete "${seminarToDelete.title}"? All related data will be removed. This action cannot be undone.`
            : 'Are you sure you want to delete this seminar?'
        }
        confirmText="Delete Seminar"
        type="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
