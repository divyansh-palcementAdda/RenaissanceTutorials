import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Building,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Edit2,
  Save,
  RefreshCw,
  Award,
  Mail,
  Image as ImageIcon,
  FileText,
  Sliders,
  Loader2,
  AlertCircle,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import ConfirmModal from '../components/common/ConfirmModal';
import SeminarModal from '../components/common/SeminarModal';
import { getSeminarById, updateSeminar, deleteSeminar } from '../services/seminarServices';

// Status config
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
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${style}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {status}
    </span>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-gray-200/50 last:border-0">
      <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 mt-0.5">
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">{label}</p>
        <p className="mt-0.5 text-sm text-gray-800 break-words">{value || '—'}</p>
      </div>
    </div>
  );
}

function FlagRow({ icon: Icon, label, sublabel, enabled }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-200/50 last:border-0">
      <div className="flex items-center gap-2.5">
        <div
          className={`flex h-7 w-7 items-center justify-center rounded-lg ${
            enabled ? 'bg-emerald-500/15 text-emerald-600' : 'bg-gray-100 text-gray-500'
          }`}
        >
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-900">{label}</p>
          <p className="text-[10px] text-gray-500">{sublabel}</p>
        </div>
      </div>
      <span
        className={`text-xs font-bold ${
          enabled ? 'text-emerald-600' : 'text-gray-500'
        }`}
      >
        {enabled ? 'ON' : 'OFF'}
      </span>
    </div>
  );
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

export default function SeminarDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [seminar, setSeminar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Edit modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadSeminar = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getSeminarById(id);
      setSeminar(data);
    } catch (err) {
      setError(err.message || 'Failed to load seminar details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadSeminar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleUpdate = async (payload) => {
    setIsUpdating(true);
    try {
      const updated = await updateSeminar(id, payload);
      setSeminar(updated);
      setEditModalOpen(false);
    } catch (err) {
      console.error('Update failed:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteSeminar(id);
      navigate('/seminars', { replace: true });
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const fillPercent =
    seminar && seminar.maximumRegistrations > 0
      ? Math.min(
          100,
          Math.round(
            ((seminar.registrationCount ?? seminar.registeredCount ?? 0) /
              seminar.maximumRegistrations) *
              100
          )
        )
      : 0;

  const registrationCount = seminar ? (seminar.registrationCount ?? seminar.registeredCount ?? 0) : 0;

  // ─── Loading State ───────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-emerald-600" />
          <p className="text-sm text-gray-500">Loading seminar details...</p>
        </div>
      </div>
    );
  }

  // ─── Error State ─────────────────────────────────────────────────────────────
  if (error || !seminar) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50 text-center px-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 border border-rose-500/20">
          <AlertCircle className="h-7 w-7 text-rose-600" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Seminar Not Found</h2>
          <p className="mt-1 text-xs text-gray-500">{error || 'The requested seminar could not be loaded.'}</p>
        </div>
        <button
          onClick={() => navigate('/seminars')}
          className="mt-2 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Seminars
        </button>
      </div>
    );
  }

  // ─── Main Detail View ────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-screen-lg px-4 py-6 space-y-6">

        {/* Back + Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <button
              onClick={() => navigate('/seminars')}
              className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg font-bold text-gray-900 leading-tight">{seminar.title}</h1>
                <StatusBadge status={seminar.status} />
                {seminar.isActive && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    ACTIVE
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-gray-500">
                ID: <span className="font-mono text-gray-700">{seminar.id}</span>
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={loadSeminar}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setEditModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 shadow-sm transition-colors"
            >
              <Edit2 className="h-3.5 w-3.5" />
              Edit Seminar
            </button>
            <button
              onClick={() => setDeleteModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-800/50 bg-rose-950/30 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-950/50 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Banner */}
        {seminar.bannerImage && (
          <div className="h-48 w-full overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
            <img
              src={seminar.bannerImage}
              alt={seminar.title}
              onError={(e) => {
                e.target.parentElement.style.display = 'none';
              }}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        {/* Registration Progress */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Registration Capacity</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-gray-900">{registrationCount.toLocaleString()}</span>
                <span className="text-sm text-gray-500">/ {seminar.maximumRegistrations?.toLocaleString() || '—'} seats</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500 font-medium">Fill Rate</p>
              <p
                className={`text-2xl font-bold mt-0.5 ${
                  fillPercent >= 90
                    ? 'text-rose-600'
                    : fillPercent >= 70
                    ? 'text-amber-600'
                    : 'text-emerald-600'
                }`}
              >
                {fillPercent}%
              </p>
            </div>
          </div>
          <div className="h-2.5 w-full rounded-full bg-neutral-700">
            <div
              className={`h-2.5 rounded-full transition-all ${
                fillPercent >= 90 ? 'bg-rose-500' : fillPercent >= 70 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${fillPercent}%` }}
            />
          </div>
          {fillPercent >= 90 && (
            <p className="mt-2 text-[11px] text-rose-600 font-medium">
              ⚠ Seminar is nearly full. Consider increasing capacity or closing registrations.
            </p>
          )}
        </div>

        {/* Two column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* Left column – Details */}
          <div className="lg:col-span-2 space-y-5">

            {/* Basic Details */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-3 flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" />
                Seminar Information
              </h2>
              {seminar.description && (
                <p className="text-sm text-gray-700 leading-relaxed mb-3 pb-3 border-b border-gray-200/50">
                  {seminar.description}
                </p>
              )}
              <div>
                <InfoRow icon={Building} label="Organizer" value={seminar.organizer} />
                <InfoRow icon={MapPin} label="Venue" value={seminar.venue} />
                <InfoRow icon={Calendar} label="Seminar Date & Time" value={formatDateTime(seminar.seminarDate)} />
                <InfoRow icon={Clock} label="Registration Start" value={formatDateTime(seminar.registrationStartDate)} />
                <InfoRow icon={Clock} label="Registration End" value={formatDateTime(seminar.registrationEndDate)} />
                {seminar.certificateTemplate && (
                  <InfoRow icon={FileText} label="Certificate Template" value={seminar.certificateTemplate} />
                )}
              </div>
            </div>

            {/* Timeline */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-4 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                Record Timeline
              </h2>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 rounded-xl border border-gray-200/70 bg-white p-3.5">
                  <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">Created</p>
                  <p className="mt-1 text-xs font-medium text-gray-800">{formatDateTime(seminar.createdAt)}</p>
                </div>
                <div className="flex-1 rounded-xl border border-gray-200/70 bg-white p-3.5">
                  <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">Last Updated</p>
                  <p className="mt-1 text-xs font-medium text-gray-800">{formatDateTime(seminar.updatedAt)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right column – Flags & Config */}
          <div className="space-y-5">

            {/* Event Flags */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-3 flex items-center gap-1.5">
                <Sliders className="h-3.5 w-3.5" />
                Event Flags
              </h2>
              <FlagRow
                icon={Users}
                label="Registration"
                sublabel="Allow new registrations"
                enabled={seminar.registrationEnabled}
              />
              <FlagRow
                icon={Award}
                label="Certificates"
                sublabel="Issue on completion"
                enabled={seminar.certificateEnabled}
              />
              <FlagRow
                icon={Mail}
                label="Email Dispatch"
                sublabel="Confirmation & certs"
                enabled={seminar.emailEnabled}
              />
              <FlagRow
                icon={CheckCircle2}
                label="Active"
                sublabel="Shown as live event"
                enabled={seminar.isActive}
              />
            </div>

            {/* Quick Stats */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-3 flex items-center gap-1.5">
                <Sliders className="h-3.5 w-3.5" />
                Quick Stats
              </h2>
              {[
                {
                  label: 'Max Capacity',
                  value: seminar.maximumRegistrations?.toLocaleString() || '—',
                  color: 'text-emerald-600',
                },
                {
                  label: 'Registered',
                  value: registrationCount.toLocaleString(),
                  color: 'text-emerald-600',
                },
                {
                  label: 'Available Seats',
                  value: seminar.maximumRegistrations
                    ? Math.max(0, seminar.maximumRegistrations - registrationCount).toLocaleString()
                    : '—',
                  color: fillPercent >= 90 ? 'text-rose-600' : 'text-gray-800',
                },
                {
                  label: 'Status',
                  value: seminar.status || '—',
                  color: seminar.status === 'ONGOING' ? 'text-emerald-600'
                       : seminar.status === 'UPCOMING' ? 'text-emerald-600'
                       : seminar.status === 'COMPLETED' ? 'text-gray-500'
                       : 'text-rose-600',
                },
              ].map(({ label, value, color }) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-3.5 py-2.5"
                >
                  <span className="text-xs text-gray-500">{label}</span>
                  <span className={`text-xs font-bold ${color}`}>{value}</span>
                </div>
              ))}
            </div>

            {/* Danger Zone */}
            <div className="rounded-2xl border border-rose-900/40 bg-rose-950/10 p-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-rose-600 mb-3">
                Danger Zone
              </h2>
              <p className="text-[11px] text-gray-500 mb-3">
                Deleting this seminar will remove all associated event records. This action is permanent.
              </p>
              <button
                onClick={() => setDeleteModalOpen(true)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-800/50 bg-rose-950/30 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-950/50 hover:text-rose-700 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete This Seminar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <SeminarModal
        isOpen={editModalOpen}
        onClose={() => !isUpdating && setEditModalOpen(false)}
        onSubmit={handleUpdate}
        initialData={seminar}
        mode="edit"
        isLoading={isUpdating}
      />

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => !isDeleting && setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Seminar"
        message={`Are you sure you want to delete "${seminar?.title}"? This action cannot be undone.`}
        confirmText="Delete Permanently"
        type="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
