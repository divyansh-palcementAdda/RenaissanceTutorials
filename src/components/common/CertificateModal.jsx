import React, { useState, useEffect } from 'react';
import {
  X,
  Award,
  Download,
  Mail,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Building,
  User,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { generateCertificatePDF, getCertificateDataUrl } from '../../services/pdfGenerator';
import { issueCertificateForStudent, verifyCertificate } from '../../services/studentServices';

export default function CertificateModal({
  isOpen,
  onClose,
  student,
  onCertificateUpdated,
}) {
  const [downloading, setDownloading] = useState(false);
  const [issuing, setIssuing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [emailStatus, setEmailStatus] = useState('');

  useEffect(() => {
    let active = true;
    if (isOpen && student) {
      setVerificationResult(null);
      setEmailStatus('');
      // Generate preview data URL
      getCertificateDataUrl(student)
        .then((url) => {
          if (active) setPreviewUrl(url);
        })
        .catch((err) => {
          console.warn('Preview generation error:', err);
        });
    } else {
      setPreviewUrl(null);
    }
    return () => {
      active = false;
    };
  }, [isOpen, student]);

  if (!isOpen || !student) return null;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await generateCertificatePDF(student);
    } catch (err) {
      console.error('Download error:', err);
    } finally {
      setDownloading(false);
    }
  };

  const handleVerify = async () => {
    if (!student.certificateId) return;
    setVerifying(true);
    try {
      const res = await verifyCertificate(student.certificateId);
      setVerificationResult(res);
    } catch (err) {
      setVerificationResult({ valid: false, message: err.message });
    } finally {
      setVerifying(false);
    }
  };

  const handleIssueOrResend = async () => {
    setIssuing(true);
    try {
      const updated = await issueCertificateForStudent(student.id);
      setEmailStatus('Certificate dispatched and issued successfully.');
      if (onCertificateUpdated) onCertificateUpdated(updated);
      const url = await getCertificateDataUrl(updated);
      setPreviewUrl(url);
    } catch (err) {
      setEmailStatus('Failed to issue certificate: ' + err.message);
    } finally {
      setIssuing(false);
    }
  };

  const issueDateFormatted = student.createdAt
    ? new Date(student.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="fixed inset-0 bg-black/85 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl z-10 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Certificate Management & Preview
              </h3>
              <p className="text-xs text-gray-500">
                Participation Certificate · Renaissance University
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body: Two columns on desktop */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: PDF Preview Frame */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center bg-gray-50 rounded-xl border border-gray-200 p-3 min-h-[300px]">
            {previewUrl ? (
              <iframe
                src={`${previewUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                title="Certificate Preview"
                className="w-full h-[320px] sm:h-[380px] rounded-lg border border-gray-200 shadow-inner bg-white"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-gray-500 py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-emerald-600 mb-2" />
                <span className="text-xs">Rendering certificate vector graphics...</span>
              </div>
            )}
            <div className="mt-2 text-center">
              <span className="text-[11px] text-gray-500">
                Live rendered high-resolution vector PDF certificate
              </span>
            </div>
          </div>

          {/* Right: Certificate Details and Actions */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                    Recipient Student
                  </span>
                  <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold">
                    {student.course}
                  </span>
                </div>
                <p className="text-base font-bold text-gray-900">{student.fullName}</p>
                <p className="text-xs text-gray-600">{student.schoolName}</p>
                <p className="text-xs text-gray-500">
                  {student.city}, {student.state}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">Certificate ID:</span>
                  <span className="font-mono font-semibold text-emerald-700">
                    {student.certificateId || 'PENDING'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Issue Date:</span>
                  <span className="text-gray-800">{issueDateFormatted}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Delivery Email:</span>
                  <span className="text-gray-800 font-mono text-[11px] break-all">
                    {student.email}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Email Status:</span>
                  <span className="flex items-center space-x-1 text-emerald-600 font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{student.emailDelivered ? 'Dispatched' : 'Queued'}</span>
                  </span>
                </div>
              </div>

              {/* Live Verification Box */}
              {verificationResult && (
                <div
                  className={`rounded-xl border p-3 text-xs ${
                    verificationResult.valid
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-rose-200 bg-rose-50 text-rose-800'
                  }`}
                >
                  <div className="flex items-center space-x-2 font-semibold mb-1">
                    <ShieldCheck className="h-4 w-4" />
                    <span>
                      {verificationResult.valid
                        ? 'Official Certificate Verified'
                        : 'Verification Failed'}
                    </span>
                  </div>
                  <p className="text-[11px] opacity-90">
                    {verificationResult.valid
                      ? `Valid Renaissance University credential (${verificationResult.certificateId})`
                      : verificationResult.message || 'Certificate ID was not verified.'}
                  </p>
                </div>
              )}

              {emailStatus && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                  {emailStatus}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2 border-t border-gray-200">
              <button
                type="button"
                onClick={handleDownload}
                disabled={downloading}
                className="w-full flex items-center justify-center space-x-2 rounded-xl bg-emerald-600 py-2.5 px-4 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                <span>{downloading ? 'Preparing Download...' : 'Download Official PDF'}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleVerify}
                  disabled={verifying}
                  className="flex items-center justify-center space-x-1.5 rounded-xl border border-gray-300 bg-white py-2 px-3 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{verifying ? 'Checking...' : 'Verify Serial'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleIssueOrResend}
                  disabled={issuing}
                  className="flex items-center justify-center space-x-1.5 rounded-xl border border-gray-300 bg-white py-2 px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 transition-colors"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>{issuing ? 'Sending...' : 'Resend Email'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
