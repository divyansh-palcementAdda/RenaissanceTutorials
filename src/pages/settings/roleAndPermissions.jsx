import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Shield,
  Plus,
  Edit2,
  X,
  Save,
  Loader2,
  CheckSquare,
  AlertCircle,
  RefreshCw,
  Lock,
  Tag,
} from 'lucide-react';
import axiosInstance from '../../axios/axiosInstance';

// ─── API helpers ──────────────────────────────────────────────────────────────
// GET all roles (permissions embedded in each role)
const apiFetchRoles = () => axiosInstance.get('/roles');

// POST create new role
const apiCreateRole = (data) => axiosInstance.post('/roles', data);

// PUT update role details + permissions together
// Body: { roleName, roleCode, description, permissionIds: [...] }
const apiUpdateRole = (id, data) => axiosInstance.put(`/roles/${id}`, data);

// ─── Collect all unique permissions across all roles ──────────────────────────
function collectAllPermissions(roles) {
  const map = new Map();
  roles.forEach((role) => {
    (role.permissions || []).forEach((p) => {
      if (!map.has(p.id)) map.set(p.id, p);
    });
  });
  return Array.from(map.values());
}

// ─── Role Modal (Add / Edit) — with permission selection on Add ───────────────
function RoleModal({ isOpen, onClose, onSave, role, isSaving, saveError, allPerms }) {
  const [roleName, setRoleName]       = useState('');
  const [roleCode, setRoleCode]       = useState('');
  const [description, setDescription] = useState('');
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [localError, setLocalError]   = useState('');

  const isEditing = Boolean(role);

  useEffect(() => {
    if (isOpen) {
      setRoleName(role?.roleName    || '');
      setRoleCode(role?.roleCode    || '');
      setDescription(role?.description || '');
      setLocalError('');
      // On Edit — pre-tick existing permissions; on Add — start empty
      setSelectedIds(
        isEditing
          ? new Set((role.permissions || []).map((p) => p.id))
          : new Set()
      );
    }
  }, [isOpen, role]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isOpen) return null;

  // Auto-generate roleCode from roleName (only on Add)
  const handleNameChange = (val) => {
    setRoleName(val);
    if (!isEditing) {
      setRoleCode(val.trim().toUpperCase().replace(/\s+/g, '_'));
    }
    setLocalError('');
  };

  const togglePerm = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!roleName.trim()) { setLocalError('Role name is required.'); return; }
    if (!roleCode.trim()) { setLocalError('Role code is required.'); return; }
    onSave({
      roleName:      roleName.trim(),
      roleCode:      roleCode.trim().toUpperCase(),
      description:   description.trim(),
      permissionIds: Array.from(selectedIds),
    });
  };

  // Group allPerms by moduleName for the permission picker
  const grouped = allPerms.reduce((acc, p) => {
    const mod = p.moduleName || 'General';
    if (!acc[mod]) acc[mod] = [];
    acc[mod].push(p);
    return acc;
  }, {});

  const error = localError || saveError;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-gray-200 bg-gray-50 shadow-2xl flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 shrink-0">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
            <Shield className="h-4 w-4 text-emerald-600" />
            {isEditing ? 'Edit Role' : 'Create New Role'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-200 hover:text-gray-900 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {error}
              </div>
            )}

            {/* ── Role details ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Role Name */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-gray-700">Role Name *</label>
                <input
                  autoFocus
                  value={roleName}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Event Manager"
                  className="w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-900 placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Role Code */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-gray-700">
                  Role Code *
                  {!isEditing && (
                    <span className="ml-1.5 text-gray-600 font-normal text-[11px]">auto-filled</span>
                  )}
                </label>
                <input
                  value={roleCode}
                  onChange={(e) => { setRoleCode(e.target.value.toUpperCase()); setLocalError(''); }}
                  placeholder="e.g. EVENT_MANAGER"
                  className="w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 text-sm font-mono text-emerald-700 placeholder-gray-600 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-gray-700">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of this role..."
                className="w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-900 placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none"
              />
            </div>

            {/* ── Permissions section ── */}
            {allPerms.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Assign Permissions
                  </span>
                  <div className="flex-1 border-t border-gray-200" />
                  <span className="text-[11px] text-gray-500">
                    {selectedIds.size} / {allPerms.length} selected
                  </span>
                </div>

                <div className="rounded-xl border border-gray-200 bg-gray-50/50 overflow-hidden">
                  <div className="max-h-64 overflow-y-auto p-3 space-y-4">
                    {Object.entries(grouped).map(([module, perms]) => (
                      <div key={module}>
                        {/* Module label */}
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1.5 px-1">
                          {module}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-0.5">
                          {perms.map((perm) => (
                            <label
                              key={perm.id}
                              className="flex items-start gap-2.5 rounded-lg px-2.5 py-2 cursor-pointer hover:bg-gray-200/50 transition-colors group"
                            >
                              <input
                                type="checkbox"
                                checked={selectedIds.has(perm.id)}
                                onChange={() => togglePerm(perm.id)}
                                className="mt-0.5 h-3.5 w-3.5 rounded border-neutral-500 bg-neutral-700 accent-emerald-500 cursor-pointer shrink-0"
                              />
                              <div className="min-w-0">
                                <span className="block text-xs font-medium text-gray-900 group-hover:text-emerald-700 transition-colors truncate">
                                  {perm.permissionName}
                                </span>
                                <span className="block text-[10px] font-mono text-emerald-500/60">
                                  {perm.permissionCode}
                                </span>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="shrink-0 border-t border-gray-200 px-6 py-4 flex items-center justify-between gap-4">
            {/* Payload preview */}
            <span className="text-[11px] text-gray-600 font-mono hidden sm:block">
              POST /api/v1/roles &nbsp;·&nbsp; {selectedIds.size} permission{selectedIds.size !== 1 ? 's' : ''}
            </span>
            <div className="flex gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
              >
                {isSaving
                  ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  : <Save className="h-3.5 w-3.5" />}
                {isEditing ? 'Update Role' : 'Create Role'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Single Permission Checkbox Row ──────────────────────────────────────────
function PermissionRow({ permission, checked, onChange }) {
  return (
    <label className="flex items-start gap-3 rounded-lg px-3 py-2.5 cursor-pointer hover:bg-gray-200/50 transition-colors group">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(permission.id, e.target.checked)}
        className="mt-0.5 h-4 w-4 rounded border-neutral-500 bg-neutral-700 accent-emerald-500 cursor-pointer shrink-0"
      />
      <div className="flex-1 min-w-0">
        <span className="block text-xs font-semibold text-gray-900 group-hover:text-emerald-700 transition-colors">
          {permission.permissionName}
        </span>
        <span className="block text-[11px] font-mono text-emerald-500/70 mt-0.5">
          {permission.permissionCode}
        </span>
        {permission.description && (
          <span className="block text-[11px] text-gray-500 mt-0.5 leading-snug">
            {permission.description}
          </span>
        )}
      </div>
    </label>
  );
}

// ─── Module color map ─────────────────────────────────────────────────────────
const MODULE_COLORS = {
  'Role Module':         'text-teal-400 border-teal-800/40 bg-teal-950/30',
  'User Module':         'text-emerald-600   border-emerald-200   bg-emerald-950/30',
  'Seminar Module':      'text-amber-600  border-amber-200  bg-amber-950/30',
  'Registration Module': 'text-emerald-600 border-emerald-200 bg-emerald-950/30',
  'Certificate Module':  'text-sky-400    border-sky-800/40    bg-sky-950/30',
  'Email Module':        'text-pink-400   border-pink-800/40   bg-pink-950/30',
  'Analytics Module':    'text-orange-400 border-orange-800/40 bg-orange-950/30',
  'Settings Module':     'text-gray-700   border-gray-300   bg-gray-100/60',
};
const getModuleColor = (mod) =>
  MODULE_COLORS[mod] || 'text-gray-500 border-gray-200 bg-gray-100/40';

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function RoleAndPermissions() {
  const [roles, setRoles]               = useState([]);
  const [allPerms, setAllPerms]         = useState([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [rolesError, setRolesError]     = useState('');

  const [selectedRole, setSelectedRole] = useState(null);
  const [checkedIds, setCheckedIds]     = useState(new Set());

  const [permSaving, setPermSaving]     = useState(false);
  const [permError, setPermError]       = useState('');
  const [permSaved, setPermSaved]       = useState(false);

  const [modalOpen, setModalOpen]       = useState(false);
  const [editingRole, setEditingRole]   = useState(null);
  const [roleSaving, setRoleSaving]     = useState(false);
  const [roleSaveError, setRoleSaveError] = useState('');

  // ── Load all roles ─────────────────────────────────────────────────────────
  const loadRoles = useCallback(async () => {
    setRolesLoading(true);
    setRolesError('');
    try {
      const res  = await apiFetchRoles();
      // Response: { success, message, data: [...roles] }
      const list = res.data?.data ?? [];
      setRoles(list);
      setAllPerms(collectAllPermissions(list));

      // Auto-select first role
      if (list.length > 0) {
        setSelectedRole((prev) => {
          const target = prev ? list.find((r) => r.id === prev.id) ?? list[0] : list[0];
          setCheckedIds(new Set((target.permissions || []).map((p) => p.id)));
          return target;
        });
      }
    } catch (err) {
      setRolesError(err.message || 'Failed to load roles.');
    } finally {
      setRolesLoading(false);
    }
  }, []);

  useEffect(() => { loadRoles(); }, [loadRoles]);

  // ── Select a role ──────────────────────────────────────────────────────────
  const handleRoleSelect = (role) => {
    if (selectedRole?.id === role.id) return;
    setSelectedRole(role);
    setCheckedIds(new Set((role.permissions || []).map((p) => p.id)));
    setPermSaved(false);
    setPermError('');
  };

  // ── Toggle permission ──────────────────────────────────────────────────────
  const handlePermToggle = (id, checked) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      checked ? next.add(id) : next.delete(id);
      return next;
    });
    setPermSaved(false);
  };

  // ── Save permissions ───────────────────────────────────────────────────────
  // Uses PUT /api/v1/roles/{id} with { roleName, roleCode, description, permissionIds }
  const handleSavePermissions = async () => {
    if (!selectedRole) return;
    setPermSaving(true);
    setPermError('');
    try {
      const payload = {
        roleName:      selectedRole.roleName,
        roleCode:      selectedRole.roleCode,
        description:   selectedRole.description || '',
        permissionIds: Array.from(checkedIds),
      };
      await apiUpdateRole(selectedRole.id, payload);

      // Update local state so UI stays in sync
      const updatedPerms = allPerms.filter((p) => checkedIds.has(p.id));
      const updatedRole  = { ...selectedRole, permissions: updatedPerms };
      setRoles((prev) => prev.map((r) => (r.id === selectedRole.id ? updatedRole : r)));
      setSelectedRole(updatedRole);

      setPermSaved(true);
      setTimeout(() => setPermSaved(false), 3000);
    } catch (err) {
      setPermError(err.message || 'Failed to save permissions.');
    } finally {
      setPermSaving(false);
    }
  };

  // ── Open Add modal ─────────────────────────────────────────────────────────
  const handleOpenAdd = () => {
    setEditingRole(null);
    setRoleSaveError('');
    setModalOpen(true);
  };

  // ── Open Edit modal ────────────────────────────────────────────────────────
  const handleOpenEdit = (role, e) => {
    e.stopPropagation();
    setEditingRole(role);
    setRoleSaveError('');
    setModalOpen(true);
  };

  // ── Save role (Add or Edit) ────────────────────────────────────────────────
  const handleSaveRole = async (formData) => {
    // formData = { roleName, roleCode, description, permissionIds: [...] }
    setRoleSaving(true);
    setRoleSaveError('');
    try {
      if (editingRole) {
        // PUT /api/v1/roles/{id}
        const res     = await apiUpdateRole(editingRole.id, formData);
        const updated = res.data?.data ?? { ...editingRole, ...formData };
        // Rebuild permissions list from allPerms based on returned/sent ids
        const newPerms = allPerms.filter((p) =>
          (formData.permissionIds || []).includes(p.id)
        );
        const merged = { ...editingRole, ...updated, permissions: newPerms };
        setRoles((prev) => prev.map((r) => (r.id === editingRole.id ? merged : r)));
        if (selectedRole?.id === editingRole.id) {
          setSelectedRole(merged);
          setCheckedIds(new Set(newPerms.map((p) => p.id)));
        }
      } else {
        // POST /api/v1/roles — body includes permissionIds from modal
        const res     = await apiCreateRole(formData);
        const created = res.data?.data ?? formData;
        const newPerms = allPerms.filter((p) =>
          (formData.permissionIds || []).includes(p.id)
        );
        const newRole = { ...created, permissions: newPerms };
        setRoles((prev) => [...prev, newRole]);
        // Auto-select the newly created role
        setSelectedRole(newRole);
        setCheckedIds(new Set(newPerms.map((p) => p.id)));
      }
      setModalOpen(false);
    } catch (err) {
      setRoleSaveError(err.message || 'Failed to save role.');
    } finally {
      setRoleSaving(false);
    }
  };

  // ── Group all permissions by moduleName ────────────────────────────────────
  const groupedPerms = useMemo(() => {
    return allPerms.reduce((acc, perm) => {
      const mod = perm.moduleName || 'General';
      if (!acc[mod]) acc[mod] = [];
      acc[mod].push(perm);
      return acc;
    }, {});
  }, [allPerms]);

  const checkedCount = checkedIds.size;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* ── Page Header ───────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-gray-900">
            <Shield className="h-6 w-6 text-emerald-600" />
            Roles &amp; Permissions
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            Manage roles and configure what each role is allowed to access.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-900/30 hover:bg-emerald-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Role
        </button>
      </div>

      {/* ── Split Panel ───────────────────────────────────────────────── */}
      <div className="flex gap-5" style={{ minHeight: '560px' }}>

        {/* ════ LEFT: Roles List ════ */}
        <div className="w-64 shrink-0 rounded-xl border border-gray-200 bg-white shadow-sm flex flex-col">
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
            <span className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Roles</span>
            <button
              onClick={loadRoles}
              title="Refresh"
              className="rounded p-1 text-gray-500 hover:text-gray-700 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-2">
            {rolesLoading ? (
              <div className="flex flex-col items-center justify-center gap-2 py-16 text-gray-500">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="text-xs">Loading roles…</span>
              </div>
            ) : rolesError ? (
              <div className="px-4 py-8 text-center">
                <AlertCircle className="mx-auto h-5 w-5 text-rose-600 mb-2" />
                <p className="text-xs text-rose-600">{rolesError}</p>
                <button onClick={loadRoles} className="mt-3 text-xs text-emerald-600 hover:underline">
                  Retry
                </button>
              </div>
            ) : roles.length === 0 ? (
              <div className="px-4 py-10 text-center text-xs text-gray-500">
                No roles found.
              </div>
            ) : (
              roles.map((role) => {
                const isActive = selectedRole?.id === role.id;
                return (
                  <div
                    key={role.id}
                    onClick={() => handleRoleSelect(role)}
                    className={`group mx-2 mb-1 flex items-center justify-between rounded-lg px-3 py-2.5 cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-emerald-600/20 border border-emerald-600/40'
                        : 'hover:bg-gray-200/50 border border-transparent'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className={`block text-sm font-medium truncate ${isActive ? 'text-emerald-700' : 'text-gray-900'}`}>
                        {role.roleName}
                      </span>
                      <span className="block text-[10px] font-mono text-gray-500 truncate mt-0.5">
                        {role.roleCode}
                      </span>
                      <span className={`inline-block mt-1 text-[10px] rounded-full px-1.5 py-0.5 border ${
                        isActive
                          ? 'border-emerald-700/60 bg-emerald-900/40 text-emerald-600'
                          : 'border-gray-200 bg-gray-100 text-gray-500'
                      }`}>
                        {(role.permissions || []).length} permissions
                      </span>
                    </div>

                    {role.isSystemRole ? (
                      /* System roles: show lock, no edit */
                      <Lock
                        title="System role (read-only)"
                        className={`ml-2 shrink-0 h-3.5 w-3.5 ${isActive ? 'text-emerald-500/60' : 'text-gray-600'}`}
                      />
                    ) : (
                      /* Custom roles: show edit pencil */
                      <button
                        onClick={(e) => handleOpenEdit(role, e)}
                        title="Edit role"
                        className={`ml-2 shrink-0 rounded p-1 transition-colors ${
                          isActive
                            ? 'text-emerald-600 hover:bg-emerald-800/40'
                            : 'text-gray-500 opacity-0 group-hover:opacity-100 hover:bg-neutral-600'
                        }`}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ════ RIGHT: Permissions Panel ════ */}
        <div className="flex-1 rounded-xl border border-gray-200 bg-white shadow-sm flex flex-col min-w-0">

          {/* Panel header */}
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3 gap-4 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              {selectedRole ? (
                <>
                  <span className="text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Permissions for
                  </span>
                  <span className="text-sm font-bold text-emerald-600">{selectedRole.roleName}</span>
                  {allPerms.length > 0 && (
                    <span className="text-[11px] text-gray-500">
                      ({checkedCount} / {allPerms.length} selected)
                    </span>
                  )}
                </>
              ) : (
                <span className="text-xs text-gray-500">Select a role from the left</span>
              )}
            </div>

            {/* Info pill */}
            <span className="flex items-center gap-1 text-[11px] text-gray-500 shrink-0">
              <Lock className="h-3 w-3" />
              Check / uncheck to edit — then Save
            </span>
          </div>

          {/* Permissions body */}
          <div className="flex-1 overflow-y-auto px-3 py-4">
            {!selectedRole ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-600">
                <Shield className="h-12 w-12 opacity-10" />
                <p className="text-sm">Select a role to manage its permissions</p>
              </div>
            ) : allPerms.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-500">
                <CheckSquare className="h-8 w-8 opacity-20" />
                <p className="text-sm">No permissions available.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.entries(groupedPerms).map(([module, perms]) => {
                  const moduleChecked = perms.filter((p) => checkedIds.has(p.id)).length;
                  const colorClass    = getModuleColor(module);
                  return (
                    <div key={module}>
                      {/* Module heading */}
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${colorClass}`}>
                          <Tag className="h-2.5 w-2.5" />
                          {module}
                        </span>
                        <div className="flex-1 border-t border-gray-200" />
                        <span className="text-[10px] text-gray-600 shrink-0">
                          {moduleChecked}/{perms.length}
                        </span>
                      </div>

                      {/* Checkbox grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-0.5">
                        {perms.map((perm) => (
                          <PermissionRow
                            key={perm.id}
                            permission={perm}
                            checked={checkedIds.has(perm.id)}
                            onChange={handlePermToggle}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── Save bar ── */}
          {selectedRole && allPerms.length > 0 && (
            <div className="border-t border-gray-200 px-5 py-3 flex items-center justify-between gap-4">
              <div className="text-xs">
                {permError && (
                  <span className="flex items-center gap-1.5 text-rose-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {permError}
                  </span>
                )}
                {permSaved && !permError && (
                  <span className="flex items-center gap-1.5 text-emerald-600">
                    <CheckSquare className="h-3.5 w-3.5" />
                    Permissions saved successfully!
                  </span>
                )}
                {!permError && !permSaved && (
                  <span className="text-gray-600">
                    Sending to <code className="text-gray-500">PUT /roles/{selectedRole.id}</code>
                  </span>
                )}
              </div>

              <button
                onClick={handleSavePermissions}
                disabled={permSaving}
                className="ml-auto flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-900/30 hover:bg-emerald-700 disabled:opacity-60 transition-colors"
              >
                {permSaving
                  ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  : <Save className="h-3.5 w-3.5" />}
                Save Permissions
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Add / Edit Role Modal ─────────────────────────────────────── */}
      <RoleModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveRole}
        role={editingRole}
        isSaving={roleSaving}
        saveError={roleSaveError}
        allPerms={allPerms}
      />
    </div>
  );
}
