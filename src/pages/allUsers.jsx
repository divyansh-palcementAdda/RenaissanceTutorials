import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Users,
  UserPlus,
  Shield,
  Trash2,
  Edit2,
  Eye,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Phone,
  Mail,
  AlertCircle,
  X,
} from 'lucide-react';
import Table from '../components/common/Table';
import SearchInput from '../components/common/SearchInput';
import ConfirmModal from '../components/common/ConfirmModal';
import Pagination from '../components/common/Pagination';
import UserModal from '../components/common/UserModal';
import { getUsers, deleteUser, getRolesList } from '../services/userServices';

export default function AllUsers() {
  const navigate = useNavigate();
  const location = useLocation();

  const [users, setUsers] = useState([]);
  const [rolesList, setRolesList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // User modal state (Add / Edit)
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [selectedUserForEdit, setSelectedUserForEdit] = useState(null);

  const [notification, setNotification] = useState(location.state?.message || null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Load all users from backend API
  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      console.error('Failed fetching users:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load roles list for modal & users
  useEffect(() => {
    getRolesList().then(setRolesList);
    fetchUsers();
  }, [fetchUsers]);

  // Clear transient notification after 5s
  useEffect(() => {
    if (notification) {
      const t = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(t);
    }
  }, [notification]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return users;

    return users.filter((u) => {
      const name = (u.fullName || `${u.firstName || ''} ${u.lastName || ''}`).toLowerCase();
      const email = (u.email || '').toLowerCase();
      const phone = (u.mobileNumber || '').toLowerCase();
      const rolesStr = Array.isArray(u.roles)
        ? u.roles.map((r) => `${r.roleName || ''} ${r.roleCode || ''}`).join(' ').toLowerCase()
        : '';
      return name.includes(q) || email.includes(q) || phone.includes(q) || rolesStr.includes(q);
    });
  }, [users, searchTerm]);

  // Paginated data slice
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPage]);

  const handleOpenAdd = () => {
    setSelectedUserForEdit(null);
    setUserModalOpen(true);
  };

  const handleOpenEdit = (e, user) => {
    e.stopPropagation();
    setSelectedUserForEdit(user);
    setUserModalOpen(true);
  };

  const handleDeleteClick = (e, user) => {
    e.stopPropagation();
    setUserToDelete(user);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);
    try {
      await deleteUser(userToDelete.id);
      setUsers((prev) => prev.filter((u) => String(u.id) !== String(userToDelete.id)));
      setNotification(`User "${userToDelete.fullName || userToDelete.email}" deleted successfully.`);
      setDeleteModalOpen(false);
      setUserToDelete(null);
    } catch (err) {
      alert(`Failed to delete user: ${err.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleModalSuccess = (savedUser, type) => {
    if (type === 'created') {
      setUsers((prev) => [savedUser, ...prev]);
      setNotification(`User "${savedUser.fullName || savedUser.email}" created successfully.`);
    } else {
      setUsers((prev) =>
        prev.map((u) => (String(u.id) === String(savedUser.id) ? { ...u, ...savedUser } : u))
      );
      setNotification(`User "${savedUser.fullName || savedUser.email}" updated successfully.`);
    }
  };

  const formatLastActive = (dateStr) => {
    if (!dateStr) return 'Never';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const columns = [
    {
      key: 'user',
      title: 'Administrator / Staff',
      render: (_, row) => {
        const name = row.fullName || `${row.firstName || ''} ${row.lastName || ''}`.trim() || 'User';
        const initial = name.charAt(0).toUpperCase();
        return (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-950/80 border border-emerald-200 text-emerald-700 font-bold text-xs">
              {initial}
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-gray-900 block truncate">{name}</span>
              <span className="text-xs text-gray-500 block truncate">{row.email}</span>
            </div>
          </div>
        );
      },
    },
    {
      key: 'roles',
      title: 'Assigned Roles',
      render: (_, row) => {
        const roles = Array.isArray(row.roles) ? row.roles : [];
        if (roles.length === 0) {
          return <span className="text-xs text-gray-500">No roles</span>;
        }
        return (
          <div className="flex flex-wrap gap-1.5">
            {roles.map((r, i) => (
              <span
                key={r.id || i}
                className="inline-flex items-center space-x-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600"
              >
                <Shield className="h-3 w-3 shrink-0" />
                <span className="truncate max-w-[130px]">{r.roleName || r.roleCode}</span>
              </span>
            ))}
          </div>
        );
      },
    },
    {
      key: 'mobileNumber',
      title: 'Contact',
      render: (val) => (
        <span className="text-xs text-gray-700 flex items-center gap-1">
          {val ? (
            <>
              <Phone className="h-3 w-3 text-gray-500" />
              <span>{val}</span>
            </>
          ) : (
            <span className="text-gray-500">—</span>
          )}
        </span>
      ),
    },
    {
      key: 'isActive',
      title: 'Status',
      render: (val) => (
        <span
          className={`inline-flex items-center space-x-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            val !== false
              ? 'border-emerald-800/50 bg-emerald-50 text-emerald-600'
              : 'border-rose-800/50 bg-rose-50 text-rose-600'
          }`}
        >
          {val !== false ? (
            <>
              <CheckCircle2 className="h-3 w-3" />
              <span>Active</span>
            </>
          ) : (
            <>
              <XCircle className="h-3 w-3" />
              <span>Inactive</span>
            </>
          )}
        </span>
      ),
    },
    {
      key: 'lastLogin',
      title: 'Last Active',
      render: (val) => (
        <span className="text-xs text-gray-500">{formatLastActive(val)}</span>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      width: '140px',
      render: (_, row) => (
        <div className="flex items-center space-x-1.5" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => navigate(`/users/${row.id}`)}
            title="View User Details"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-emerald-600 transition-colors"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => handleOpenEdit(e, row)}
            title="Edit User"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-amber-600 transition-colors"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => handleDeleteClick(e, row)}
            title="Delete User"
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
            <Users className="h-6 w-6 text-emerald-600" />
            <span>Administrative Staff & Access</span>
          </h1>
          <p className="mt-1 text-xs text-gray-700">
            Manage system administrators, certificate issuing authorities, and assigned RBAC permissions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchUsers}
            title="Refresh Users"
            className="flex items-center space-x-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="flex items-center space-x-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-900/30 hover:bg-emerald-700 transition-colors"
          >
            <UserPlus className="h-4 w-4" />
            <span>Add System User</span>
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

      {/* Search Bar */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <SearchInput
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search by name, email, phone, or assigned role..."
          className="w-full sm:max-w-md"
        />

        <div className="text-xs text-gray-500 whitespace-nowrap self-end sm:self-center">
          Showing <span className="font-semibold text-gray-900">{filteredUsers.length}</span> user(s)
        </div>
      </div>

      {/* Users Table */}
      <Table
        columns={columns}
        data={paginatedUsers}
        isLoading={isLoading}
        onRowClick={(row) => navigate(`/users/${row.id}`)}
        emptyMessage="No administrative users found matching your search criteria."
      />

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={Math.ceil(filteredUsers.length / pageSize) || 1}
        totalItems={filteredUsers.length}
        pageSize={pageSize}
        onPageChange={(page) => setCurrentPage(page)}
      />

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Revoke & Delete User"
        message={`Are you sure you want to delete ${userToDelete?.fullName || userToDelete?.email}? All administrative credentials and privileges will be permanently revoked.`}
        confirmText="Delete User"
        type="danger"
        isLoading={isDeleting}
      />

      {/* Reusable User Modal (Add & Edit) */}
      <UserModal
        isOpen={userModalOpen}
        onClose={() => {
          setUserModalOpen(false);
          setSelectedUserForEdit(null);
        }}
        onSuccess={handleModalSuccess}
        user={selectedUserForEdit}
        rolesList={rolesList}
      />
    </div>
  );
}
