import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Shield,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Trash2,
  Edit2,
  RefreshCw,
  Clock,
  Calendar,
  Lock,
  Copy,
  Check,
  KeyRound,
  FileCheck2,
  AlertCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { getUserById, deleteUser, getRolesList } from '../services/userServices';
import ConfirmModal from '../components/common/ConfirmModal';
import UserModal from '../components/common/UserModal';

function formatDateTime(dateStr) {
  if (!dateStr) return 'Never / Not Available';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return dateStr;
  }
}

export default function UserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [rolesList, setRolesList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedId, setCopiedId] = useState(false);

  // Modal states
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [notification, setNotification] = useState(null);

  const fetchUserDetails = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getUserById(id);
      setUser(data);
    } catch (err) {
      console.error('Error fetching user:', err);
      setError(err.message || 'Failed to fetch user details.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchUserDetails();
    getRolesList().then(setRolesList);
  }, [fetchUserDetails]);

  // Clear notification after 5s
  useEffect(() => {
    if (notification) {
      const t = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(t);
    }
  }, [notification]);

  const handleCopyId = () => {
    if (user?.id) {
      navigator.clipboard.writeText(user.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const handleConfirmDelete = async () => {
    if (!user) return;
    setIsDeleting(true);
    try {
      await deleteUser(user.id);
      setDeleteModalOpen(false);
      navigate('/users', {
        state: { message: `User "${user.fullName || user.email}" was deleted successfully.` },
      });
    } catch (err) {
      alert(`Failed to delete user: ${err.message}`);
      setIsDeleting(false);
    }
  };

  const handleEditSuccess = (updatedUser) => {
    setUser((prev) => ({ ...prev, ...updatedUser }));
    setNotification('User profile and assigned roles updated successfully.');
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-emerald-500" />
        <p className="text-sm text-gray-500">Loading user profile & permissions...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4">
        <div className="rounded-2xl border border-rose-900/40 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 border border-rose-800/50 mb-4">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">User Not Found</h2>
          <p className="text-sm text-gray-500 mb-6">{error || 'The requested user could not be loaded.'}</p>
          <div className="flex justify-center gap-3">
            <button
              onClick={() => navigate('/users')}
              className="px-4 py-2 rounded-xl bg-gray-100 text-sm font-semibold text-gray-700 hover:bg-gray-200 hover:text-gray-900 transition-colors"
            >
              Back to Users List
            </button>
            <button
              onClick={fetchUserDetails}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayName = user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'System User';
  const roles = Array.isArray(user.roles) ? user.roles : [];

  // Extract all permissions from roles
  const allPermissions = [];
  const permMap = new Map();
  roles.forEach((role) => {
    (role.permissions || []).forEach((p) => {
      if (!permMap.has(p.id || p.permissionCode)) {
        permMap.set(p.id || p.permissionCode, p);
        allPermissions.push(p);
      }
    });
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Navigation & Action Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/users')}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            title="Back to all users"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">{displayName}</h1>
              {user.isActive ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-800/50 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-600">
                  <CheckCircle2 className="h-3 w-3" />
                  Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-rose-800/50 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-600">
                  <XCircle className="h-3 w-3" />
                  Inactive
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-2">
              <span>{user.email}</span>
              <span>•</span>
              <span className="font-mono text-gray-500 text-[11px]">{user.id}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchUserDetails}
            title="Refresh User Data"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => setEditModalOpen(true)}
            title="Update User Details"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-600/40 bg-amber-50 text-xs font-semibold text-amber-600 hover:bg-amber-900/50 hover:text-amber-700 transition-colors"
          >
            <Edit2 className="h-3.5 w-3.5" />
            <span>Edit Profile</span>
          </button>

          <button
            onClick={() => setDeleteModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-600 hover:bg-rose-900/60 hover:text-rose-700 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete User</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {notification && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notification}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="text-emerald-600 hover:text-emerald-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Hero Overview Card */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-700 to-emerald-600 text-xl font-bold text-gray-900 shadow-lg shadow-emerald-900/30">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold text-gray-900">{displayName}</h2>
                {user.isEmailVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-950/50 px-2 py-0.5 text-[11px] font-medium text-emerald-600">
                    <ShieldCheck className="h-3 w-3" />
                    Email Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-950/50 px-2 py-0.5 text-[11px] font-medium text-amber-600">
                    <Clock className="h-3 w-3" />
                    Unverified
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-700">
                <span className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-gray-500" />
                  {user.email}
                </span>
                {user.mobileNumber && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-gray-500" />
                    {user.mobileNumber}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-gray-500" />
                  Last login: {formatDateTime(user.lastLogin)}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleCopyId}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-100/70 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            {copiedId ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-600 font-medium">Copied ID</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-gray-500" />
                <span>Copy UUID</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Grid: Details & Roles */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Personal Info & Metadata */}
        <div className="space-y-6 lg:col-span-1">
          {/* Profile Card */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
              <User className="h-4 w-4 text-emerald-600" />
              <span>User Profile</span>
            </h3>

            <div className="divide-y divide-gray-100 text-xs">
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-gray-500">First Name</span>
                <span className="font-semibold text-gray-900">{user.firstName || '—'}</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-gray-500">Last Name</span>
                <span className="font-semibold text-gray-900">{user.lastName || '—'}</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-gray-500">Full Name</span>
                <span className="font-semibold text-gray-900">{user.fullName || displayName}</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-gray-500">Email Address</span>
                <span className="font-semibold text-gray-900 break-all">{user.email}</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-gray-500">Mobile Number</span>
                <span className="font-semibold text-gray-900">{user.mobileNumber || 'Not provided'}</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-gray-500">Status</span>
                <span className={`font-semibold ${user.isActive ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {user.isActive ? 'Active' : 'Suspended'}
                </span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-gray-500">Email Verification</span>
                <span className={`font-semibold ${user.isEmailVerified ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {user.isEmailVerified ? 'Verified' : 'Pending Verification'}
                </span>
              </div>
            </div>
          </div>

          {/* Metadata & Audit Card */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-emerald-400" />
              <span>Audit & Metadata</span>
            </h3>

            <div className="divide-y divide-gray-100 text-xs">
              <div className="py-2.5">
                <span className="block text-gray-500 mb-1">User Identifier (UUID)</span>
                <span className="font-mono text-[11px] text-gray-800 bg-gray-100 px-2 py-1 rounded block break-all">
                  {user.id}
                </span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-gray-500">Created At</span>
                <span className="text-gray-800">{formatDateTime(user.createdAt)}</span>
              </div>
              {user.createdBy && (
                <div className="py-2.5 flex justify-between items-center">
                  <span className="text-gray-500">Created By</span>
                  <span className="text-gray-800">{user.createdBy}</span>
                </div>
              )}
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-gray-500">Updated At</span>
                <span className="text-gray-800">{formatDateTime(user.updatedAt)}</span>
              </div>
              {user.updatedBy && (
                <div className="py-2.5 flex justify-between items-center">
                  <span className="text-gray-500">Updated By</span>
                  <span className="text-gray-800">{user.updatedBy}</span>
                </div>
              )}
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-gray-500">Last Active</span>
                <span className="text-gray-800">{formatDateTime(user.lastLogin)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Roles & Granular Permissions */}
        <div className="space-y-6 lg:col-span-2">
          {/* Assigned Roles */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-600" />
                <span>Assigned Roles ({roles.length})</span>
              </h3>
              <button
                onClick={() => setEditModalOpen(true)}
                className="text-xs text-amber-600 hover:text-amber-700 font-semibold flex items-center gap-1"
              >
                <Edit2 className="h-3 w-3" />
                <span>Manage Roles</span>
              </button>
            </div>

            {roles.length === 0 ? (
              <div className="text-center py-6 text-gray-500 text-xs">
                No roles currently assigned to this user.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {roles.map((r, idx) => (
                  <div
                    key={r.id || idx}
                    className="rounded-xl border border-gray-200 bg-white p-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-gray-900 text-sm">{r.roleName}</span>
                        {r.isSystemRole && (
                          <span className="text-[10px] uppercase font-bold text-amber-600 bg-amber-50 border border-amber-800/50 px-2 py-0.5 rounded-full">
                            System Role
                          </span>
                        )}
                      </div>
                      <span className="inline-block mt-1 font-mono text-[11px] text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                        {r.roleCode}
                      </span>
                      <p className="mt-2 text-xs text-gray-500 leading-relaxed">
                        {r.description || 'No role description provided.'}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-gray-200/50 flex items-center justify-between text-[11px] text-gray-500">
                      <span>Status: {r.isActive !== false ? 'Active' : 'Inactive'}</span>
                      <span>{r.permissions?.length || 0} Permissions</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Associated System Permissions */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-emerald-600" />
                <span>Granular System Privileges ({allPermissions.length})</span>
              </h3>
              <span className="text-xs text-gray-500">Derived from assigned roles</span>
            </div>

            {allPermissions.length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-xs">
                No individual permissions found on this user's roles.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pr-2">
                {allPermissions.map((perm, idx) => (
                  <div
                    key={perm.id || perm.permissionCode || idx}
                    className="flex items-start gap-2.5 rounded-xl border border-gray-200 bg-[#222222] p-3 text-xs"
                  >
                    <div className="h-6 w-6 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-medium text-gray-900 truncate">
                          {perm.permissionName || perm.permissionCode}
                        </span>
                        {perm.moduleName && (
                          <span className="text-[10px] font-semibold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded shrink-0">
                            {perm.moduleName}
                          </span>
                        )}
                      </div>
                      <span className="block font-mono text-[10px] text-gray-500 mt-0.5">
                        {perm.permissionCode}
                      </span>
                      {perm.description && (
                        <p className="mt-1 text-[11px] text-gray-500 leading-snug line-clamp-2">
                          {perm.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete User Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Revoke & Delete System User"
        message={`Are you sure you want to permanently delete user "${displayName}" (${user.email})? This will immediately revoke all system credentials and access privileges.`}
        confirmText="Delete User"
        type="danger"
        isLoading={isDeleting}
      />

      {/* Edit User Modal */}
      <UserModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSuccess={handleEditSuccess}
        user={user}
        rolesList={rolesList}
      />
    </div>
  );
}
