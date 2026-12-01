import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Users,
  Image as ImageIcon,
  FileText,
  Building,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Award,
  Mail,
  Sliders,
} from 'lucide-react';

export default function SeminarModal({
  isOpen = false,
  onClose,
  onSubmit,
  initialData = null,
  mode = 'create', // 'create' | 'edit'
  isLoading = false,
}) {
  const isEdit = mode === 'edit';

  const defaultState = {
    title: '',
    description: '',
    bannerImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87',
    certificateTemplate: 'templates/cert-default.html',
    seminarDate: '',
    registrationStartDate: '',
    registrationEndDate: '',
    venue: '',
    organizer: '',
    maximumRegistrations: 500,
    registrationEnabled: true,
    certificateEnabled: true,
    emailEnabled: true,
    status: 'UPCOMING',
    isActive: true,
  };

  const [formData, setFormData] = useState(defaultState);
  const [errors, setErrors] = useState({});

  // Helper to format ISO date to datetime-local input value (YYYY-MM-DDTHH:mm)
  const formatForInput = (isoStr) => {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return '';
      const pad = (n) => String(n).padStart(2, '0');
      const year = d.getFullYear();
      const month = pad(d.getMonth() + 1);
      const day = pad(d.getDate());
      const hours = pad(d.getHours());
      const minutes = pad(d.getMinutes());
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    } catch {
      return '';
    }
  };

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        bannerImage: initialData.bannerImage || '',
        certificateTemplate: initialData.certificateTemplate || 'templates/cert-default.html',
        seminarDate: formatForInput(initialData.seminarDate),
        registrationStartDate: formatForInput(initialData.registrationStartDate),
        registrationEndDate: formatForInput(initialData.registrationEndDate),
        venue: initialData.venue || '',
        organizer: initialData.organizer || '',
        maximumRegistrations: initialData.maximumRegistrations ?? 500,
        registrationEnabled: initialData.registrationEnabled ?? true,
        certificateEnabled: initialData.certificateEnabled ?? true,
        emailEnabled: initialData.emailEnabled ?? true,
        status: initialData.status || 'UPCOMING',
        isActive: initialData.isActive ?? true,
      });
    } else {
      // Default dates: seminar next month, registration from now till day before
      const now = new Date();
      const nextMonth = new Date();
      nextMonth.setDate(now.getDate() + 30);
      nextMonth.setHours(10, 0, 0, 0);

      const endReg = new Date(nextMonth);
      endReg.setDate(endReg.getDate() - 1);
      endReg.setHours(23, 59, 0, 0);

      setFormData({
        ...defaultState,
        seminarDate: formatForInput(nextMonth),
        registrationStartDate: formatForInput(now),
        registrationEndDate: formatForInput(endReg),
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !isLoading) {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.venue.trim()) newErrors.venue = 'Venue location is required';
    if (!formData.organizer.trim()) newErrors.organizer = 'Organizer is required';
    if (!formData.seminarDate) newErrors.seminarDate = 'Seminar Date & Time is required';
    if (!formData.registrationStartDate) newErrors.registrationStartDate = 'Registration start date is required';
    if (!formData.registrationEndDate) newErrors.registrationEndDate = 'Registration end date is required';
    if (formData.maximumRegistrations <= 0) newErrors.maximumRegistrations = 'Must be greater than 0';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    // Convert datetime-local to ISO-like strings (e.g. 2026-09-15T10:00:00)
    const payload = {
      ...formData,
      maximumRegistrations: Number(formData.maximumRegistrations),
      seminarDate: formData.seminarDate ? `${formData.seminarDate}:00` : '',
      registrationStartDate: formData.registrationStartDate ? `${formData.registrationStartDate}:00` : '',
      registrationEndDate: formData.registrationEndDate ? `${formData.registrationEndDate}:59` : '',
    };

    onSubmit(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-xs transition-opacity"
        onClick={() => !isLoading && onClose()}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-3xl my-8 rounded-2xl border border-gray-200 bg-white text-left shadow-2xl transition-all overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 bg-gray-50">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                {isEdit ? 'Edit Seminar Event' : 'Create New Seminar'}
              </h3>
              <p className="text-xs text-gray-500">
                {isEdit
                  ? 'Update seminar schedule, venue, capacity, and registration flags'
                  : 'Configure a new seminar event for student registrations & certificates'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Basic Details */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-3 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              Seminar Basic Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Seminar Title <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  placeholder="e.g. Career Guidance Seminar 2026"
                  className={`w-full rounded-xl border bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-1 ${
                    errors.title
                      ? 'border-rose-500 focus:ring-rose-500'
                      : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500'
                  }`}
                />
                {errors.title && <p className="mt-1 text-xs text-rose-400">{errors.title}</p>}
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Comprehensive guidance session for 12th board students..."
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Organizer <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Building className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <input
                    type="text"
                    value={formData.organizer}
                    onChange={(e) => handleChange('organizer', e.target.value)}
                    placeholder="e.g. Career Development Cell"
                    className={`w-full rounded-xl border bg-gray-50 pl-9 pr-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-1 ${
                      errors.organizer
                        ? 'border-rose-500 focus:ring-rose-500'
                        : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500'
                    }`}
                  />
                </div>
                {errors.organizer && <p className="mt-1 text-xs text-rose-400">{errors.organizer}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Venue Location <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <input
                    type="text"
                    value={formData.venue}
                    onChange={(e) => handleChange('venue', e.target.value)}
                    placeholder="e.g. Main Auditorium, City College"
                    className={`w-full rounded-xl border bg-gray-50 pl-9 pr-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-1 ${
                      errors.venue
                        ? 'border-rose-500 focus:ring-rose-500'
                        : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500'
                    }`}
                  />
                </div>
                {errors.venue && <p className="mt-1 text-xs text-rose-400">{errors.venue}</p>}
              </div>
            </div>
          </div>

          {/* Dates & Schedule */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-3 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Dates & Registration Schedule
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Seminar Date & Time <span className="text-rose-400">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={formData.seminarDate}
                  onChange={(e) => handleChange('seminarDate', e.target.value)}
                  className={`w-full rounded-xl border bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 ${
                    errors.seminarDate
                      ? 'border-rose-500 focus:ring-rose-500'
                      : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500'
                  }`}
                />
                {errors.seminarDate && <p className="mt-1 text-xs text-rose-400">{errors.seminarDate}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Registration Start Date <span className="text-rose-400">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={formData.registrationStartDate}
                  onChange={(e) => handleChange('registrationStartDate', e.target.value)}
                  className={`w-full rounded-xl border bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 ${
                    errors.registrationStartDate
                      ? 'border-rose-500 focus:ring-rose-500'
                      : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500'
                  }`}
                />
                {errors.registrationStartDate && (
                  <p className="mt-1 text-xs text-rose-400">{errors.registrationStartDate}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Registration End Date <span className="text-rose-400">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={formData.registrationEndDate}
                  onChange={(e) => handleChange('registrationEndDate', e.target.value)}
                  className={`w-full rounded-xl border bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 ${
                    errors.registrationEndDate
                      ? 'border-rose-500 focus:ring-rose-500'
                      : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500'
                  }`}
                />
                {errors.registrationEndDate && (
                  <p className="mt-1 text-xs text-rose-400">{errors.registrationEndDate}</p>
                )}
              </div>
            </div>
          </div>

          {/* Banner & Templates */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-3 flex items-center gap-1.5">
              <ImageIcon className="h-3.5 w-3.5" />
              Media & Certificate Configuration
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Banner Image URL</label>
                <input
                  type="text"
                  value={formData.bannerImage}
                  onChange={(e) => handleChange('bannerImage', e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Certificate Template</label>
                <input
                  type="text"
                  value={formData.certificateTemplate}
                  onChange={(e) => handleChange('certificateTemplate', e.target.value)}
                  placeholder="templates/cert-default.html"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {formData.bannerImage && (
                <div className="md:col-span-2">
                  <p className="text-[11px] text-gray-500 mb-1 font-medium">Banner Preview:</p>
                  <div className="h-28 w-full overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                    <img
                      src={formData.bannerImage}
                      alt="Seminar Banner"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Capacity & Status */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-3 flex items-center gap-1.5">
              <Sliders className="h-3.5 w-3.5" />
              Capacity & Event Status
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Maximum Registrations Capacity <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Users className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <input
                    type="number"
                    min="1"
                    value={formData.maximumRegistrations}
                    onChange={(e) => handleChange('maximumRegistrations', e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-3.5 py-2.5 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                {errors.maximumRegistrations && (
                  <p className="mt-1 text-xs text-rose-400">{errors.maximumRegistrations}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Seminar Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="UPCOMING">UPCOMING</option>
                  <option value="ONGOING">ONGOING</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>
            </div>
          </div>

          {/* Boolean Feature Switches */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-3">
              Event Flags & Automation
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Registration Enabled */}
              <label className="flex items-center justify-between p-3 rounded-xl border border-gray-200 bg-gray-50 cursor-pointer hover:border-gray-300">
                <div className="flex items-center space-x-2.5">
                  <div className={`p-1.5 rounded-lg ${formData.registrationEnabled ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
                    <Users className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-gray-900 block">Registration Enabled</span>
                    <span className="text-[10px] text-gray-500">Allow new students to register</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={formData.registrationEnabled}
                  onChange={(e) => handleChange('registrationEnabled', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                />
              </label>

              {/* Certificate Enabled */}
              <label className="flex items-center justify-between p-3 rounded-xl border border-gray-200 bg-gray-50 cursor-pointer hover:border-gray-300">
                <div className="flex items-center space-x-2.5">
                  <div className={`p-1.5 rounded-lg ${formData.certificateEnabled ? 'bg-amber-50 text-amber-600' : 'bg-gray-100 text-gray-500'}`}>
                    <Award className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-gray-900 block">Certificate Enabled</span>
                    <span className="text-[10px] text-gray-500">Issue certificates upon completion</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={formData.certificateEnabled}
                  onChange={(e) => handleChange('certificateEnabled', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                />
              </label>

              {/* Email Enabled */}
              <label className="flex items-center justify-between p-3 rounded-xl border border-gray-200 bg-gray-50 cursor-pointer hover:border-gray-300">
                <div className="flex items-center space-x-2.5">
                  <div className={`p-1.5 rounded-lg ${formData.emailEnabled ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-gray-900 block">Email Dispatch</span>
                    <span className="text-[10px] text-gray-500">Send confirmation & cert emails</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={formData.emailEnabled}
                  onChange={(e) => handleChange('emailEnabled', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                />
              </label>

              {/* Is Active */}
              <label className="flex items-center justify-between p-3 rounded-xl border border-gray-200 bg-gray-50 cursor-pointer hover:border-gray-300">
                <div className="flex items-center space-x-2.5">
                  <div className={`p-1.5 rounded-lg ${formData.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-gray-900 block">Is Active Seminar</span>
                    <span className="text-[10px] text-gray-500">Highlight as active on frontend</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => handleChange('isActive', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                />
              </label>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-white hover:text-gray-900 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center space-x-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 shadow-sm transition-colors disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{isEdit ? 'Update Seminar' : 'Create Seminar'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
