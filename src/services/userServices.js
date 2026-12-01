import axiosInstance from '../axios/axiosInstance';
import { API_ROUTES } from '../routes/apiRoutes';

const STORAGE_KEY = 'admin_users_cache_v1';

// Initial fallback users in case of offline or initial cache
const INITIAL_USERS = [
  {
    id: 'a06736e7-bf92-4a99-aa2b-834d920ba056',
    firstName: 'Super',
    lastName: 'Admin',
    fullName: 'Super Admin',
    email: 'admin@gmail.com',
    mobileNumber: '9999999999',
    isActive: true,
    isEmailVerified: true,
    lastLogin: '2026-11-19T15:24:15.501448',
    roles: [
      {
        id: 'aedea6e5-3077-4ace-8111-aaa1b5e230e5',
        roleName: 'Super Admin',
        roleCode: 'SUPER_ADMIN',
        description: 'Full system administrative control',
        isSystemRole: true,
        isActive: true,
      },
    ],
    createdAt: '2026-08-06T05:10:44.949828',
    updatedAt: '2026-11-19T15:24:15.504463',
    createdBy: 'SYSTEM',
    updatedBy: 'SYSTEM',
  },
  {
    id: 'USR-102-CERT',
    firstName: 'Sunita',
    lastName: 'Verma',
    fullName: 'Prof. Sunita Verma',
    email: 's.verma@renaissancetutorials.com',
    mobileNumber: '9826123456',
    isActive: true,
    isEmailVerified: true,
    lastLogin: '2026-11-19T10:45:00.000Z',
    roles: [
      {
        id: 'b111a6e5-3077-4ace-8111-aaa1b5e230e6',
        roleName: 'Certificate Officer',
        roleCode: 'CERT_OFFICER',
        description: 'Certificate issuance and verification officer',
        isSystemRole: false,
        isActive: true,
      },
    ],
    createdAt: '2026-09-01T08:00:00.000Z',
    updatedAt: '2026-11-19T10:45:00.000Z',
    createdBy: 'admin@gmail.com',
  },
  {
    id: 'USR-103-COORD',
    firstName: 'Amitabh',
    lastName: 'Joshi',
    fullName: 'Amitabh Joshi',
    email: 'a.joshi@renaissancetutorials.com',
    mobileNumber: '9893112233',
    isActive: true,
    isEmailVerified: false,
    lastLogin: '2026-11-18T14:30:00.000Z',
    roles: [
      {
        id: 'c222a6e5-3077-4ace-8111-aaa1b5e230e7',
        roleName: 'Event Coordinator',
        roleCode: 'EVENT_COORDINATOR',
        description: 'Seminar and event management',
        isSystemRole: false,
        isActive: true,
      },
    ],
    createdAt: '2026-09-15T11:20:00.000Z',
    updatedAt: '2026-11-18T14:30:00.000Z',
    createdBy: 'admin@gmail.com',
  },
];

function getStoredUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to read users from localStorage', e);
  }
  return INITIAL_USERS;
}

function saveStoredUsers(users) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  } catch (e) {
    console.error('Failed to save users to localStorage', e);
  }
}

/**
 * Fetch all users from API (/api/v1/users)
 */
export async function getUsers() {
  try {
    const res = await axiosInstance.get('/users');
    let list = [];
    if (Array.isArray(res.data)) {
      list = res.data;
    } else if (res.data?.data && Array.isArray(res.data.data)) {
      list = res.data.data;
    } else if (res.data?.users && Array.isArray(res.data.users)) {
      list = res.data.users;
    }

    if (list.length > 0) {
      saveStoredUsers(list);
      return list;
    }
  } catch (err) {
    console.warn('API /users failed, using cached/fallback users:', err.message);
  }

  return getStoredUsers();
}

/**
 * Fetch a single user by ID (/api/v1/users/{id})
 */
export async function getUserById(id) {
  if (!id) throw new Error('User ID is required');

  try {
    const res = await axiosInstance.get(`/users/${id}`);
    const data = res.data?.data || res.data;
    if (data && data.id) {
      return data;
    }
  } catch (err) {
    console.warn(`API /users/${id} failed, trying local cache:`, err.message);
  }

  const cached = getStoredUsers().find((u) => String(u.id) === String(id));
  if (cached) return cached;

  throw new Error(`User with ID ${id} not found.`);
}

/**
 * Delete a user by ID (/api/v1/users/{id})
 */
export async function deleteUser(id) {
  if (!id) throw new Error('User ID is required');

  let apiSuccess = false;
  try {
    const res = await axiosInstance.delete(`/users/${id}`);
    apiSuccess = true;
  } catch (err) {
    console.warn(`API DELETE /users/${id} failed, performing local removal:`, err.message);
  }

  // Always update local cache
  const existing = getStoredUsers();
  const updated = existing.filter((u) => String(u.id) !== String(id));
  saveStoredUsers(updated);

  return { success: true, id, apiSuccess };
}

/**
 * Create a new user (/api/v1/users)
 * Payload format:
 * {
 *   firstName: string,
 *   lastName: string,
 *   email: string,
 *   mobileNumber: string,
 *   password: string,
 *   roleIds: string[]
 * }
 */
export async function createUser(payload) {
  try {
    const res = await axiosInstance.post('/users', payload);
    const created = res.data?.data || res.data;
    if (created && created.id) {
      const existing = getStoredUsers();
      saveStoredUsers([created, ...existing]);
      return created;
    }
  } catch (err) {
    console.warn('API POST /users failed, saving to local cache:', err.message);
    // If it's a validation error or 400 from backend, rethrow so UI can display it
    if (err?.message && !err.message.includes('Network') && !err.message.includes('timeout')) {
      throw err;
    }
  }

  // Fallback local create
  const newUser = {
    id: `usr-${Date.now()}`,
    firstName: payload.firstName,
    lastName: payload.lastName,
    fullName: `${payload.firstName} ${payload.lastName}`.trim(),
    email: payload.email,
    mobileNumber: payload.mobileNumber,
    isActive: true,
    isEmailVerified: true,
    lastLogin: null,
    roles: (payload.roleIds || []).map((rid) => ({
      id: rid,
      roleName: 'Staff Member',
      roleCode: 'STAFF',
    })),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: 'Admin',
  };

  const existing = getStoredUsers();
  saveStoredUsers([newUser, ...existing]);
  return newUser;
}

/**
 * Update user details (/api/v1/users/{id})
 * Payload format (PUT):
 * {
 *   firstName: string,
 *   lastName: string,
 *   email: string,
 *   mobileNumber: string,
 *   roleIds: string[]
 * }
 */
export async function updateUser(id, payload) {
  if (!id) throw new Error('User ID is required');

  try {
    const res = await axiosInstance.put(`/users/${id}`, payload);
    const updated = res.data?.data || res.data;
    if (updated) {
      // Sync in local storage
      const existing = getStoredUsers();
      const updatedList = existing.map((u) => (String(u.id) === String(id) ? { ...u, ...updated } : u));
      saveStoredUsers(updatedList);
      return updated;
    }
  } catch (err) {
    console.warn(`API PUT /users/${id} failed, attempting local cache fallback:`, err.message);
    if (err?.message && !err.message.includes('Network') && !err.message.includes('timeout') && !err.message.includes('unexpected')) {
      throw err;
    }
  }

  // Fallback update in local storage
  const existing = getStoredUsers();
  const userToUpdate = existing.find((u) => String(u.id) === String(id)) || {};
  const updatedUser = {
    ...userToUpdate,
    firstName: payload.firstName,
    lastName: payload.lastName,
    fullName: `${payload.firstName} ${payload.lastName || ''}`.trim(),
    email: payload.email,
    mobileNumber: payload.mobileNumber,
    roles: Array.isArray(payload.roleIds)
      ? payload.roleIds.map((rid) => {
          const matched = (userToUpdate.roles || []).find((r) => r.id === rid);
          return matched || { id: rid, roleName: 'Assigned Role', roleCode: 'ROLE' };
        })
      : userToUpdate.roles,
    updatedAt: new Date().toISOString(),
  };

  const updatedList = existing.map((u) => (String(u.id) === String(id) ? updatedUser : u));
  saveStoredUsers(updatedList);
  return updatedUser;
}

/**
 * Fetch available roles from backend for dropdowns
 */
export async function getRolesList() {
  try {
    const res = await axiosInstance.get('/roles');
    if (Array.isArray(res.data)) return res.data;
    if (Array.isArray(res.data?.data)) return res.data.data;
  } catch (err) {
    console.warn('Failed to load roles from API:', err.message);
  }

  return [
    {
      id: 'aedea6e5-3077-4ace-8111-aaa1b5e230e5',
      roleName: 'Super Admin',
      roleCode: 'SUPER_ADMIN',
      description: 'Full administrative access',
    },
    {
      id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      roleName: 'Administrator',
      roleCode: 'ADMIN',
      description: 'Standard admin access',
    },
    {
      id: 'b111a6e5-3077-4ace-8111-aaa1b5e230e6',
      roleName: 'Certificate Officer',
      roleCode: 'CERT_OFFICER',
      description: 'Manage and issue certificates',
    },
    {
      id: 'c222a6e5-3077-4ace-8111-aaa1b5e230e7',
      roleName: 'Event Coordinator',
      roleCode: 'EVENT_COORDINATOR',
      description: 'Coordinate seminars and attendance',
    },
  ];
}
