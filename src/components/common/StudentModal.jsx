import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  BookOpen,
  Calendar,
  School,
  MapPin,
  Award,
  CheckCircle2,
  Download,
  AlertCircle,
} from 'lucide-react';
import { generateCertificatePDF } from '../../services/pdfGenerator';

const STATES_CITIES = {
  'Madhya Pradesh': [
    'Indore',
    'Bhopal',
    'Jabalpur',
    'Gwalior',
    'Ujjain',
    'Sagar',
    'Dewas',
    'Satna',
    'Ratlam',
    'Rewa',
    'Murwara',
    'Singrauli',
    'Burhanpur',
    'Khandwa',
    'Bhind',
    'Chhindwara',
    'Guna',
    'Shivpuri',
    'Vidisha',
    'Chhatarpur',
  ],
  Maharashtra: [
    'Mumbai',
    'Pune',
    'Nagpur',
    'Nashik',
    'Aurangabad',
    'Solapur',
    'Amravati',
    'Kolhapur',
    'Sangli',
    'Jalgaon',
  ],
  'Uttar Pradesh': [
    'Lucknow',
    'Kanpur',
    'Agra',
    'Varanasi',
    'Meerut',
    'Allahabad',
    'Ghaziabad',
    'Noida',
    'Bareilly',
    'Aligarh',
  ],
  Rajasthan: [
    'Jaipur',
    'Jodhpur',
    'Udaipur',
    'Kota',
    'Ajmer',
    'Bikaner',
    'Alwar',
    'Bharatpur',
    'Sikar',
    'Pali',
  ],
  Gujarat: [
    'Ahmedabad',
    'Surat',
    'Vadodara',
    'Rajkot',
    'Bhavnagar',
    'Jamnagar',
    'Gandhinagar',
    'Anand',
    'Morbi',
    'Bharuch',
  ],
  Delhi: [
    'New Delhi',
    'North Delhi',
    'South Delhi',
    'East Delhi',
    'West Delhi',
    'Central Delhi',
  ],
  Chhattisgarh: [
    'Raipur',
    'Bhilai',
    'Bilaspur',
    'Korba',
    'Durg',
    'Rajnandgaon',
    'Jagdalpur',
    'Ambikapur',
    'Dhamtari',
    'Mahasamund',
  ],
  Bihar: [
    'Patna',
    'Gaya',
    'Bhagalpur',
    'Muzaffarpur',
    'Purnia',
    'Darbhanga',
    'Bihar Sharif',
    'Arrah',
    'Begusarai',
    'Katihar',
  ],
};

const EDUCATION_BOARDS = [
  { label: 'CBSE (Central Board of Secondary Education)', value: 'CBSE' },
  { label: 'ICSE (Indian Certificate of Secondary Education)', value: 'ICSE' },
  { label: 'MP Board (Madhya Pradesh Board)', value: 'MP_BOARD' },
  { label: 'UP Board (Uttar Pradesh Madhyamik Shiksha Parishad)', value: 'UP_BOARD' },
  { label: 'Rajasthan Board (RBSE)', value: 'RBSE' },
  { label: 'Other State Board', value: 'OTHER' },
];

const STREAMS = [
  { label: 'Science (PCM) – Physics, Chemistry, Maths', value: 'PCM' },
  { label: 'Science (PCB) – Physics, Chemistry, Biology', value: 'PCB' },
  { label: 'Commerce', value: 'COMMERCE' },
  { label: 'Arts / Humanities', value: 'ARTS' },
  { label: 'Agriculture', value: 'AGRICULTURE' },
  { label: 'Other', value: 'OTHER' },
];

export default function StudentModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  mode = 'add', // 'add' | 'edit' | 'view'
}) {
  const [formData, setFormData] = useState({
    fullName: '',
    mobileNumber: '',
    whatsappNumber: '',
    email: '',
    schoolName: '',
    board: 'CBSE',
    course: 'PCM',
    state: 'Madhya Pradesh',
    city: 'Indore',
  });

  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        fullName: initialData.fullName || initialData.name || '',
        mobileNumber: initialData.mobileNumber || initialData.phone || '',
        whatsappNumber: initialData.whatsappNumber || initialData.mobileNumber || '',
        email: initialData.email || '',
        schoolName: initialData.schoolName || '',
        board: initialData.board || 'CBSE',
        course: initialData.course || 'PCM',
        state: initialData.state || 'Madhya Pradesh',
        city: initialData.city || 'Indore',
      });
    } else {
      setFormData({
        fullName: '',
        mobileNumber: '',
        whatsappNumber: '',
        email: '',
        schoolName: '',
        board: 'CBSE',
        course: 'PCM',
        state: 'Madhya Pradesh',
        city: 'Indore',
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const isView = mode === 'view';

  const validate = () => {
    const errs = {};
    if (!formData.fullName.trim()) errs.fullName = 'Full Name is required.';
    if (!/^\d{10}$/.test(formData.mobileNumber)) errs.mobileNumber = 'Enter 10-digit mobile number.';
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      errs.email = 'Enter a valid email address.';
    if (!formData.schoolName.trim()) errs.schoolName = 'School / Institution name is required.';
    if (!formData.state) errs.state = 'Select State.';
    if (!formData.city) errs.city = 'Select City.';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isView) {
      onClose();
      return;
    }

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      ...formData,
      whatsappNumber: formData.whatsappNumber || formData.mobileNumber,
    });
  };

  const handleDownloadCertificate = async () => {
    if (!initialData) return;
    setDownloadingPdf(true);
    try {
      await generateCertificatePDF(initialData);
    } catch (err) {
      console.error('PDF download error:', err);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const citiesForSelectedState = STATES_CITIES[formData.state] || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-black/80 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-2xl my-8 z-10">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <User className="h-5 w-5 text-emerald-600" />
              {mode === 'add'
                ? 'Register New Student'
                : mode === 'edit'
                ? 'Edit Student Information'
                : 'Student Profile & Certificate Details'}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Collected through Renaissance Student Registration Workflow
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* View Mode */}
        {isView ? (
          <div className="mt-5 space-y-5">
            {/* Certificate Status Banner */}
            <div
              className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                initialData?.certificateGenerated
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Award className="h-6 w-6 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider">
                    {initialData?.certificateGenerated
                      ? 'Certificate Issued & Verified'
                      : 'Certificate Issuance Pending'}
                  </p>
                  <p className="text-xs opacity-90 mt-0.5">
                    Certificate ID:{' '}
                    <span className="font-mono font-semibold">
                      {initialData?.certificateId || 'Not Generated'}
                    </span>
                  </p>
                </div>
              </div>

              {initialData?.certificateGenerated && (
                <button
                  type="button"
                  onClick={handleDownloadCertificate}
                  disabled={downloadingPdf}
                  className="flex items-center justify-center space-x-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors shadow-md disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  <span>{downloadingPdf ? 'Generating PDF...' : 'Download PDF'}</span>
                </button>
              )}
            </div>

            {/* Information Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl border border-gray-200 bg-white p-3.5 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                  Full Name
                </span>
                <p className="text-sm font-semibold text-gray-900">{initialData?.fullName}</p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-3.5 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                  Email Address
                </span>
                <p className="text-sm font-medium text-gray-900 break-all">{initialData?.email}</p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-3.5 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                  Mobile Number
                </span>
                <p className="text-sm font-mono text-gray-900">{initialData?.mobileNumber}</p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-3.5 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                  WhatsApp Number
                </span>
                <p className="text-sm font-mono text-gray-900">
                  {initialData?.whatsappNumber || initialData?.mobileNumber}
                </p>
              </div>

              <div className="sm:col-span-2 rounded-xl border border-gray-200 bg-white p-3.5 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                  School / Institution
                </span>
                <p className="text-sm font-medium text-gray-900">{initialData?.schoolName}</p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-3.5 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                  Education Board
                </span>
                <p className="text-sm font-semibold text-emerald-600">{initialData?.board}</p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-3.5 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                  Stream / 12th Course
                </span>
                <p className="text-sm font-semibold text-emerald-600">{initialData?.course}</p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-3.5 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                  Location
                </span>
                <p className="text-sm text-gray-800">
                  {initialData?.city}, {initialData?.state}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-3.5 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                  Seminar / Program
                </span>
                <p className="text-sm font-medium text-emerald-700">
                  {initialData?.seminarTitle || 'FUTURE UNLOCKED'}
                </p>
              </div>
            </div>

            {/* Close footer */}
            <div className="flex justify-end pt-3 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-100 hover:text-gray-900 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          /* Add / Edit Form */
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">
                Full Name <span className="text-rose-400">*</span>
              </label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute left-3.5 top-2.5 text-gray-500">
                  <User className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Student Full Name"
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              {errors.fullName && <p className="text-xs text-rose-400 mt-1">{errors.fullName}</p>}
            </div>

            {/* Mobile & WhatsApp */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">
                  Mobile Number <span className="text-rose-400">*</span>
                </label>
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute left-3.5 top-2.5 text-gray-500">
                    <Phone className="h-4 w-4" />
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={formData.mobileNumber}
                    onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                {errors.mobileNumber && (
                  <p className="text-xs text-rose-400 mt-1">{errors.mobileNumber}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">
                  WhatsApp Number
                </label>
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute left-3.5 top-2.5 text-green-500">
                    <Phone className="h-4 w-4" />
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={formData.whatsappNumber}
                    onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                    placeholder="WhatsApp number (or leave blank if same)"
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">
                Email Address <span className="text-rose-400">*</span>
              </label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute left-3.5 top-2.5 text-gray-500">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="student@example.com"
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              {errors.email && <p className="text-xs text-rose-400 mt-1">{errors.email}</p>}
            </div>

            {/* School Name */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">
                School / Institution Name <span className="text-rose-400">*</span>
              </label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute left-3.5 top-2.5 text-gray-500">
                  <School className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  required
                  value={formData.schoolName}
                  onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                  placeholder="e.g. Delhi Public School, Indore"
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              {errors.schoolName && <p className="text-xs text-rose-400 mt-1">{errors.schoolName}</p>}
            </div>

            {/* Board & Stream */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">
                  Education Board <span className="text-rose-400">*</span>
                </label>
                <div className="relative mt-1">
                  <select
                    value={formData.board}
                    onChange={(e) => setFormData({ ...formData, board: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 px-3 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    {EDUCATION_BOARDS.map((b) => (
                      <option key={b.value} value={b.value}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">
                  12th Course / Stream <span className="text-rose-400">*</span>
                </label>
                <div className="relative mt-1">
                  <select
                    value={formData.course}
                    onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 px-3 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    {STREAMS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* State & City */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">
                  State <span className="text-rose-400">*</span>
                </label>
                <div className="relative mt-1">
                  <select
                    value={formData.state}
                    onChange={(e) => {
                      const newState = e.target.value;
                      const newCities = STATES_CITIES[newState] || [];
                      setFormData({
                        ...formData,
                        state: newState,
                        city: newCities[0] || '',
                      });
                    }}
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 px-3 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    {Object.keys(STATES_CITIES).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">
                  City <span className="text-rose-400">*</span>
                </label>
                <div className="relative mt-1">
                  <select
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 px-3 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    {citiesForSelectedState.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="mt-6 flex items-center justify-end space-x-3 border-t border-gray-200 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
              >
                {mode === 'add' ? 'Register Student & Issue Certificate' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
