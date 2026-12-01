import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  Download,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  Search,
  Mail,
  Plus,
  RefreshCw,
  FileCheck,
  AlertCircle,
  Eye,
} from 'lucide-react';
import Table from '../components/common/Table';
import SearchInput from '../components/common/SearchInput';
import Pagination from '../components/common/Pagination';
import ConfirmModal from '../components/common/ConfirmModal';
import CertificateModal from '../components/common/CertificateModal';
import {
  fetchAllRegistrations,
  verifyCertificate,
  revokeCertificate,
} from '../services/studentServices';
import { generateCertificatePDF } from '../services/pdfGenerator';

export default function Certificates() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Live Verification Box State
  const [verifyInput, setVerifyInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);

  // Modals
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [certToRevoke, setCertToRevoke] = useState(null);
  const [isRevoking, setIsRevoking] = useState(false);

  const [certModalOpen, setCertModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchAllRegistrations();
      setStudents(data);
    } catch (err) {
      console.error('Failed to load certificate records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter for students with certificates or matching search
  const certificatesList = useMemo(() => {
    return students
      .filter((s) => s.certificateGenerated && !s.certificateRevoked)
      .filter((c) => {
        const q = searchTerm.toLowerCase();
        return (
          !searchTerm ||
          (c.fullName || '').toLowerCase().includes(q) ||
          (c.certificateId || '').toLowerCase().includes(q) ||
          (c.email || '').toLowerCase().includes(q) ||
          (c.schoolName || '').toLowerCase().includes(q) ||
          (c.course || '').toLowerCase().includes(q)
        );
      });
  }, [students, searchTerm]);

  const totalItems = certificatesList.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  // Ensure currentPage stays within bounds when filtering or revoking items
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedCertificates = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return certificatesList.slice(startIndex, startIndex + pageSize);
  }, [certificatesList, currentPage, pageSize]);

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (!verifyInput.trim()) return;
    setIsVerifying(true);
    setVerifyResult(null);
    try {
      const res = await verifyCertificate(verifyInput.trim());
      setVerifyResult(res);
    } catch (err) {
      setVerifyResult({ valid: false, message: err.message });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleRevokeClick = (cert) => {
    setCertToRevoke(cert);
    setDeleteModalOpen(true);
  };

  const handleConfirmRevoke = async () => {
    if (!certToRevoke) return;
    setIsRevoking(true);
    try {
      await revokeCertificate(certToRevoke.id);
      setStudents((prev) =>
        prev.map((s) => (s.id === certToRevoke.id ? { ...s, certificateGenerated: false, certificateRevoked: true } : s))
      );
      setDeleteModalOpen(false);
      setCertToRevoke(null);
    } catch (err) {
      alert('Failed to revoke certificate: ' + err.message);
    } finally {
      setIsRevoking(false);
    }
  };

  const handleDirectDownload = async (student) => {
    try {
      await generateCertificatePDF(student);
    } catch (err) {
      alert('Error downloading PDF: ' + err.message);
    }
  };

  const handleOpenPreview = (student) => {
    setSelectedStudent(student);
    setCertModalOpen(true);
  };

  const columns = [
    {
      key: 'sno',
      title: 'S.No',
      width: '70px',
      render: (_, __, index) => (
        <span className="text-xs font-medium text-gray-500">
          {(currentPage - 1) * pageSize + index + 1}
        </span>
      ),
    },
    {
      key: 'id',
      title: 'Certificate Serial ID',
      width: '180px',
      render: (_, row) => (
        <span className="font-mono text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-900/50">
          {row.certificateId}
        </span>
      ),
    },
    {
      key: 'student',
      title: 'Recipient Student',
      render: (_, row) => (
        <div>
          <span className="font-semibold text-gray-900 block">{row.fullName}</span>
          <span className="text-xs text-gray-500">{row.email}</span>
        </div>
      ),
    },
    {
      key: 'course',
      title: 'Stream & Program',
      render: (_, row) => (
        <div>
          <span className="text-xs font-medium text-gray-800 block">
            {row.seminarTitle || 'FUTURE UNLOCKED'}
          </span>
          <span className="text-[11px] text-emerald-600 font-semibold">{row.course}</span>
        </div>
      ),
    },
    {
      key: 'school',
      title: 'Institution',
      render: (_, row) => (
        <span className="text-xs text-gray-700 block truncate max-w-xs" title={row.schoolName}>
          {row.schoolName}
        </span>
      ),
    },
    {
      key: 'issueDate',
      title: 'Issue Date',
      render: (_, row) => (
        <span className="text-xs text-gray-500">
          {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'Today'}
        </span>
      ),
    },
    {
      key: 'status',
      title: 'Status',
      render: (_, row) => (
        <div className="space-y-1">
          <span className="inline-flex items-center space-x-1.5 rounded-full border border-emerald-800/50 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-600">
            <CheckCircle2 className="h-3 w-3" />
            <span>Verified</span>
          </span>
          <span className="block text-[10px] text-gray-500">
            Email: {row.emailDelivered ? 'Dispatched' : 'Pending'}
          </span>
        </div>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      width: '130px',
      render: (_, row) => (
        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => handleOpenPreview(row)}
            title="Preview Vector PDF"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-emerald-600 transition-colors"
          >
            <Eye className="h-4 w-4" />
          </button>

          <button
            onClick={() => handleDirectDownload(row)}
            title="Download PDF"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-emerald-600 transition-colors"
          >
            <Download className="h-4 w-4" />
          </button>

          <button
            onClick={() => handleRevokeClick(row)}
            title="Revoke Certificate"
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
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
            <Award className="h-6 w-6 text-emerald-600" />
            <span>Certificate Management & Issuance</span>
          </h1>
          <p className="mt-1 text-xs text-gray-700">
            Verify official serial codes, track email delivery, and re-download participation certificates.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={loadData}
            className="flex items-center space-x-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-100 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Real-time Certificate Verification Tool Banner */}
      <div className="rounded-2xl border border-gray-200 bg-gradient-to-r from-white to-gray-50 p-5 sm:p-6 shadow-xs">
        <div className="max-w-2xl">
          <div className="flex items-center space-x-2 text-emerald-600 mb-2">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="text-sm font-bold uppercase tracking-wider">
              Live Certificate Verification Tool
            </h2>
          </div>
          <p className="text-xs text-gray-700 mb-4">
            Verify the authenticity of any Renaissance University participation certificate by serial code.
          </p>

          <form onSubmit={handleVerifySubmit} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3.5 top-2.5 text-gray-500">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={verifyInput}
                onChange={(e) => setVerifyInput(e.target.value)}
                placeholder="Enter Certificate ID (e.g. CRT-2026-MP1001)..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-xs text-gray-900 placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <button
              type="submit"
              disabled={isVerifying || !verifyInput.trim()}
              className="flex items-center justify-center space-x-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-emerald-900/30 hover:bg-emerald-700 disabled:opacity-50 transition-colors"
            >
              {isVerifying ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Verify Authenticity</span>
                </>
              )}
            </button>
          </form>

          {/* Verification Result Display */}
          {verifyResult && (
            <div
              className={`mt-4 rounded-xl border p-4 text-xs animate-in fade-in ${verifyResult.valid
                ? 'border-emerald-800/80 bg-emerald-50 text-emerald-700'
                : 'border-rose-800/80 bg-rose-50 text-rose-700'
                }`}
            >
              <div className="flex items-center space-x-2 font-bold mb-1.5">
                {verifyResult.valid ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-rose-600" />
                )}
                <span className="text-sm">
                  {verifyResult.valid
                    ? 'Certificate is Valid & Authenticated'
                    : 'Invalid Certificate Serial'}
                </span>
              </div>
              {verifyResult.valid ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] mt-2 opacity-95">
                  <p>
                    <strong className="text-gray-700">Recipient:</strong>{' '}
                    {verifyResult.fullName || 'Registered Participant'}
                  </p>
                  <p>
                    <strong className="text-gray-700">Program:</strong>{' '}
                    {verifyResult.seminarTitle || 'FUTURE UNLOCKED'}
                  </p>
                  <p>
                    <strong className="text-gray-700">Institution:</strong>{' '}
                    {verifyResult.schoolName || 'Renaissance Campus Partner'}
                  </p>
                  <p>
                    <strong className="text-gray-700">Verified Timestamp:</strong>{' '}
                    {new Date(verifyResult.verifiedAt).toLocaleString()}
                  </p>
                </div>
              ) : (
                <p className="text-xs opacity-90">{verifyResult.message}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Search & Page Size Bar */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SearchInput
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search issued certificates by recipient name, serial ID, school, or email..."
          className="max-w-md flex-1"
        />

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
      </div>

      {/* Table */}
      <Table
        columns={columns}
        data={paginatedCertificates}
        isLoading={loading}
        emptyMessage="No certificates matching your search query."
      />

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={(page) => setCurrentPage(page)}
      />

      {/* Revoke Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmRevoke}
        title="Revoke Certificate Credential"
        message={`Are you sure you want to invalidate certificate "${certToRevoke?.certificateId}" for ${certToRevoke?.fullName}? Its verification will permanently fail on the public verification portal.`}
        confirmText="Confirm Revoke"
        type="danger"
        isLoading={isRevoking}
      />

      {/* Certificate Preview and Management Modal */}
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
