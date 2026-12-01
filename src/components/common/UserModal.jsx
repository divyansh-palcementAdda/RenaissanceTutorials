import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  UserPlus,
  Edit2,
  Mail,
  Phone,
  Shield,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  Save,
} from 'lucide-react';
import { createUser, updateUser } from '../../services/userServices';

/**
 * Reusable User Modal for Add / Edit System User
 * Add Schema (POST /api/v1/users):
 *   { firstName, lastName, email, mobileNumber, password, roleIds }
 * Edit Schema (PUT /api/v1/users/{id}):
 *   { firstName, lastName, email, mobileNumber, roleIds }
 */
export default function UserModal({
  isOpen,
  onClose,
  onSuccess,
  user = null, // null for create, object for edit
  rolesList = [],
}) {
  const isEditing = Boolean(user && user.id);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobileNumber: '',
    password: '',
    roleIds: [],
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (isEditing && user) {
        // Pre-fill existing user details
        const initialRoleIds = Array.isArray(user.roles)
          ? user.roles.map((r) => (typeof r === 'object' ? r.id : r)).filter(Boolean)
          : [];

        setFormData({
          firstName: user.firstName || user.fullName?.split(' ')[0] || '',
          lastName: user.lastName || user.fullName?.split(' ').slice(1).join(' ') || '',
          email: user.email || '',
          mobileNumber: user.mobileNumber || '',
          password: '', // Not required for update
          roleIds: initialRoleIds,
        });
      } else {
        // Reset for create
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          mobileNumber: '',
          password: '',
          roleIds: rolesList.length > 0 ? [rolesList[0].id] : [],
        });
      }
      setError('');
    }
  }, [isOpen, isEditing, user, rolesList]);

  if (!isOpen) return null;

  const handleRoleToggle = (roleId) => {
    setFormData((prev) => {
      const exists = prev.roleIds.includes(roleId);
      const nextRoleIds = exists
        ? prev.roleIds.filter((id) => id !== roleId)
        : [...prev.roleIds, roleId];
      return { ...prev, roleIds: nextRoleIds };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.firstName.trim()) {
      setError('First name is required.');
      return;
    }

    if (!formData.email.trim()) {
      setError('Email address is required.');
      return;
    }

    if (!isEditing && !formData.password.trim()) {
      setError('Password is required for new users.');
      return;
    }

    if (formData.roleIds.length === 0) {
      setError('Please assign at least one role to the user.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditing) {
        // PUT /api/v1/users/{id}
        const payload = {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          email: formData.email.trim(),
          mobileNumber: formData.mobileNumber.trim(),
          roleIds: formData.roleIds,
        };
        const updated = await updateUser(user.id, payload);
        onSuccess(updated, 'updated');
      } else {
        // POST /api/v1/users
        const payload = {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          email: formData.email.trim(),
          mobileNumber: formData.mobileNumber.trim(),
          password: formData.password,
          roleIds: formData.roleIds,
        };
        const created = await createUser(payload);
        onSuccess(created, 'created');
      }
      onClose();
    } catch (err) {
      console.error('User submission failed:', err);
      setError(err.message || 'Operation failed. Please verify the inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={!isSubmitting ? onClose : undefined}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div
              className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                isEditing
                  ? 'bg-amber-50 text-amber-600 border border-amber-200'
                  : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
              }`}
            >
              {isEditing ? <Edit2 className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">
                {isEditing ? 'Update User Details' : 'Create New System User'}
              </h3>
              <p className="text-xs text-gray-500">
                {isEditing
                  ? 'Modify profile information and assigned roles'
                  : 'Add a new administrative user to the platform'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-700 font-semibold mb-1">First Name *</label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                placeholder="e.g. Divyansh"
                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-1">Last Name</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                placeholder="e.g. Tomar"
                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="e.g. admin@seminardata.com"
              className="w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-1">Mobile Number</label>
            <input
              type="tel"
              value={formData.mobileNumber}
              onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
              placeholder="e.g. 9876543210"
              className="w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Password only when creating a new user */}
          {!isEditing && (
            <div>
              <label className="block text-gray-700 font-semibold mb-1">Password *</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Secure password (e.g. Admin@123)"
                  className="w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 pr-10 text-gray-900 placeholder-gray-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-gray-700 font-semibold">Assign Roles *</label>
              <span className="text-[11px] text-gray-500">
                {formData.roleIds.length} role(s) selected
              </span>
            </div>
            <div className="space-y-2 max-h-36 overflow-y-auto rounded-xl border border-gray-200 bg-gray-50 p-2.5">
              {rolesList.map((role) => {
                const selected = formData.roleIds.includes(role.id);
                return (
                  <div
                    key={role.id}
                    onClick={() => handleRoleToggle(role.id)}
                    className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                      selected
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                        : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    <div>
                      <span className="font-semibold">{role.roleName}</span>
                      <span className="block text-[10px] text-gray-500">{role.roleCode}</span>
                    </div>
                    <div
                      className={`h-4 w-4 rounded flex items-center justify-center border ${
                        selected ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-gray-300 bg-white'
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:text-gray-900 font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-4 py-2 rounded-xl font-semibold text-white transition-colors flex items-center gap-1.5 ${
                isEditing
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>{isEditing ? 'Updating...' : 'Creating...'}</span>
                </>
              ) : (
                <>
                  {isEditing ? <Save className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
                  <span>{isEditing ? 'Update User' : 'Create User'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
