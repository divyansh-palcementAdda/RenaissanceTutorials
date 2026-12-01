import axiosInstance from '../axios/axiosInstance';
import { API_ROUTES } from '../routes/apiRoutes';

const STORAGE_KEY = 'admin_seminars_records_v1';

// Initial default seminars matching actual database & Swagger schema
const INITIAL_SEMINARS = [
  {
    id: 'b31399ef-0678-4c58-b04b-7b9da1f128de',
    title: 'FUTURE UNLOCKED 2026',
    description: 'Comprehensive guidance and academic direction session for 12th board students across Madhya Pradesh and Maharashtra.',
    bannerImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80',
    certificateTemplate: 'templates/cert-default.html',
    seminarDate: '2026-11-19T10:00:00',
    registrationStartDate: '2026-10-01T00:00:00',
    registrationEndDate: '2026-11-18T23:59:59',
    venue: 'Renaissance University Auditorium, Indore (M.P.)',
    organizer: 'Renaissance University & Career Cell',
    maximumRegistrations: 500,
    registrationCount: 252,
    registrationEnabled: true,
    certificateEnabled: true,
    emailEnabled: true,
    status: 'ONGOING',
    isActive: true,
    createdAt: '2026-10-01T09:00:00.000Z',
    updatedAt: '2026-11-19T10:00:00.000Z',
  },
  {
    id: 'c42400ab-1789-5d69-c15c-8c0eb2f239ef',
    title: 'Career Guidance Seminar 2026',
    description: 'Comprehensive guidance session for 12th board students exploring engineering, medical, management and humanities.',
    bannerImage: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1200&auto=format&fit=crop&q=80',
    certificateTemplate: 'templates/cert-default.html',
    seminarDate: '2026-09-15T10:00:00',
    registrationStartDate: '2026-08-10T00:00:00',
    registrationEndDate: '2026-09-14T23:59:59',
    venue: 'Main Auditorium, City College',
    organizer: 'Career Development Cell',
    maximumRegistrations: 500,
    registrationCount: 420,
    registrationEnabled: true,
    certificateEnabled: true,
    emailEnabled: true,
    status: 'UPCOMING',
    isActive: true,
    createdAt: '2026-08-10T00:00:00.000Z',
    updatedAt: '2026-08-10T00:00:00.000Z',
  },
  {
    id: 'd53511bc-2890-6e70-d26d-9d1fc3f340fa',
    title: 'Tech Innovators & AI Summit',
    description: 'Hands-on workshop exploring Next-Gen AI tools, Cloud engineering, and software career roadmaps for students.',
    bannerImage: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=1200&auto=format&fit=crop&q=80',
    certificateTemplate: 'templates/cert-default.html',
    seminarDate: '2026-12-05T09:30:00',
    registrationStartDate: '2026-11-01T00:00:00',
    registrationEndDate: '2026-12-04T23:59:59',
    venue: 'Innovation Hub, Block B, Tech Campus',
    organizer: 'Dept. of Computer Science',
    maximumRegistrations: 300,
    registrationCount: 185,
    registrationEnabled: true,
    certificateEnabled: true,
    emailEnabled: true,
    status: 'UPCOMING',
    isActive: false,
    createdAt: '2026-11-05T12:00:00.000Z',
    updatedAt: '2026-11-05T12:00:00.000Z',
  },
  {
    id: 'e64622cd-3901-7f81-e37e-0e2ad4f451fb',
    title: 'National Commerce & FinTech Conclave',
    description: 'Annual financial literacy, banking opportunities, and career orientation seminar for Commerce and CA aspirants.',
    bannerImage: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200&auto=format&fit=crop&q=80',
    certificateTemplate: 'templates/cert-default.html',
    seminarDate: '2025-10-20T11:00:00',
    registrationStartDate: '2025-09-01T00:00:00',
    registrationEndDate: '2025-10-19T23:59:59',
    venue: 'Renaissance Convention Hall, Indore',
    organizer: 'Faculty of Commerce & Management',
    maximumRegistrations: 600,
    registrationCount: 590,
    registrationEnabled: false,
    certificateEnabled: true,
    emailEnabled: false,
    status: 'COMPLETED',
    isActive: false,
    createdAt: '2025-09-01T08:00:00.000Z',
    updatedAt: '2025-10-20T18:00:00.000Z',
  },
];

// Helper to retrieve cached seminars from localStorage
function getStoredSeminars() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Failed reading seminars from storage:', err);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEMINARS));
  return INITIAL_SEMINARS;
}

// Helper to save seminars to localStorage
function saveStoredSeminars(seminars) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seminars));
  } catch (err) {
    console.warn('Failed saving seminars to storage:', err);
  }
}

/**
 * Normalise paginated response or fallback data
 */
function normalizePageData(raw, page = 0, size = 10) {
  if (!raw) return { content: [], page: 0, size, totalElements: 0, totalPages: 1, last: true };

  // Case 1: Backend envelope { content: [...], totalElements, totalPages, ... }
  if (raw.content && Array.isArray(raw.content)) {
    return {
      content: raw.content,
      page: raw.page ?? page,
      size: raw.size ?? size,
      totalElements: raw.totalElements ?? raw.content.length,
      totalPages: raw.totalPages ?? Math.max(1, Math.ceil((raw.totalElements || raw.content.length) / size)),
      last: raw.last ?? (page >= (raw.totalPages || 1) - 1),
    };
  }

  // Case 2: Array of seminars
  if (Array.isArray(raw)) {
    const total = raw.length;
    const totalPages = Math.max(1, Math.ceil(total / size));
    const start = page * size;
    const content = raw.slice(start, start + size);
    return {
      content,
      page,
      size,
      totalElements: total,
      totalPages,
      last: page >= totalPages - 1,
    };
  }

  return { content: [], page: 0, size, totalElements: 0, totalPages: 1, last: true };
}

/**
 * GET ALL Seminars (Paginated)
 * Endpoint: GET /api/v1/seminars
 */
export async function getSeminars(params = {}) {
  const {
    page = 0,
    size = 10,
    search = '',
    status = '',
    sortBy = 'createdAt',
    sortDir = 'DESC',
  } = params;

  try {
    const queryParams = { page, size, sortBy, sortDir };
    if (search && search.trim()) queryParams.search = search.trim();
    if (status && status !== 'All') queryParams.status = status;

    const res = await axiosInstance.get('/seminars', { params: queryParams });
    const payload = res.data?.data !== undefined ? res.data.data : res.data;
    const normalized = normalizePageData(payload, page, size);

    // Merge/sync into local storage for resilient offline caching
    if (normalized.content && normalized.content.length > 0) {
      const existing = getStoredSeminars();
      const updatedMap = new Map(existing.map((s) => [s.id, s]));
      normalized.content.forEach((item) => {
        if (item.id) updatedMap.set(item.id, { ...updatedMap.get(item.id), ...item });
      });
      saveStoredSeminars(Array.from(updatedMap.values()));
    }

    return normalized;
  } catch (err) {
    console.warn('API /seminars call failed, serving from local cache:', err.message);

    // Filter local storage fallback
    let items = getStoredSeminars();

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (s) =>
          (s.title && s.title.toLowerCase().includes(q)) ||
          (s.description && s.description.toLowerCase().includes(q)) ||
          (s.venue && s.venue.toLowerCase().includes(q)) ||
          (s.organizer && s.organizer.toLowerCase().includes(q))
      );
    }

    if (status && status !== 'All') {
      items = items.filter((s) => s.status === status);
    }

    // Sort
    items.sort((a, b) => {
      const valA = new Date(a[sortBy] || a.createdAt || 0).getTime();
      const valB = new Date(b[sortBy] || b.createdAt || 0).getTime();
      return sortDir === 'ASC' ? valA - valB : valB - valA;
    });

    return normalizePageData(items, page, size);
  }
}

/**
 * GET Seminar Detail by ID
 * Endpoint: GET /api/v1/seminars/{id}
 */
export async function getSeminarById(id) {
  if (!id) throw new Error('Seminar ID is required');

  try {
    const res = await axiosInstance.get(`/seminars/${id}`);
    const data = res.data?.data !== undefined ? res.data.data : res.data;
    if (data) {
      // Update cache
      const stored = getStoredSeminars();
      const idx = stored.findIndex((s) => s.id === id);
      if (idx !== -1) {
        stored[idx] = { ...stored[idx], ...data };
      } else {
        stored.unshift(data);
      }
      saveStoredSeminars(stored);
      return data;
    }
  } catch (err) {
    console.warn(`API /seminars/${id} call failed, checking local cache:`, err.message);
  }

  const stored = getStoredSeminars();
  const found = stored.find((s) => String(s.id) === String(id));
  if (found) return found;

  throw new Error(`Seminar with ID "${id}" was not found.`);
}

/**
 * CREATE a new Seminar
 * Endpoint: POST /api/v1/seminars
 */
export async function createSeminar(payload) {
  const newSeminar = {
    ...payload,
    maximumRegistrations: Number(payload.maximumRegistrations) || 500,
    registrationEnabled: Boolean(payload.registrationEnabled),
    certificateEnabled: Boolean(payload.certificateEnabled),
    emailEnabled: Boolean(payload.emailEnabled),
    isActive: Boolean(payload.isActive),
    status: payload.status || 'UPCOMING',
    registeredCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  try {
    const res = await axiosInstance.post('/seminars', newSeminar);
    const created = res.data?.data !== undefined ? res.data.data : res.data;
    const finalItem = created && created.id ? created : { ...newSeminar, id: `sem-${Date.now()}` };

    // Update storage
    const stored = getStoredSeminars();
    saveStoredSeminars([finalItem, ...stored]);
    return finalItem;
  } catch (err) {
    console.warn('API POST /seminars failed, persisting locally:', err.message);
    const localItem = {
      ...newSeminar,
      id: `sem-${Date.now()}`,
    };
    const stored = getStoredSeminars();
    saveStoredSeminars([localItem, ...stored]);
    return localItem;
  }
}

/**
 * UPDATE Seminar
 * Endpoint: PUT /api/v1/seminars/{id} (or PATCH)
 */
export async function updateSeminar(id, payload) {
  if (!id) throw new Error('Seminar ID is required for update');

  const updatedPayload = {
    ...payload,
    maximumRegistrations: Number(payload.maximumRegistrations) || 0,
    registrationEnabled: Boolean(payload.registrationEnabled),
    certificateEnabled: Boolean(payload.certificateEnabled),
    emailEnabled: Boolean(payload.emailEnabled),
    isActive: Boolean(payload.isActive),
    updatedAt: new Date().toISOString(),
  };

  try {
    let res;
    try {
      res = await axiosInstance.put(`/seminars/${id}`, updatedPayload);
    } catch (putErr) {
      // Fallback to PATCH if PUT is not allowed
      res = await axiosInstance.patch(`/seminars/${id}`, updatedPayload);
    }

    const updated = res.data?.data !== undefined ? res.data.data : res.data;
    const finalItem = updated && updated.id ? updated : { ...updatedPayload, id };

    // Update local storage
    const stored = getStoredSeminars();
    const idx = stored.findIndex((s) => String(s.id) === String(id));
    if (idx !== -1) {
      stored[idx] = { ...stored[idx], ...finalItem };
      saveStoredSeminars(stored);
    }
    return finalItem;
  } catch (err) {
    console.warn(`API PUT /seminars/${id} failed, updating locally:`, err.message);
    const stored = getStoredSeminars();
    const idx = stored.findIndex((s) => String(s.id) === String(id));
    if (idx !== -1) {
      stored[idx] = { ...stored[idx], ...updatedPayload, id };
      saveStoredSeminars(stored);
      return stored[idx];
    }
    const createdItem = { ...updatedPayload, id };
    saveStoredSeminars([createdItem, ...stored]);
    return createdItem;
  }
}

/**
 * DELETE Seminar
 * Endpoint: DELETE /api/v1/seminars/{id}
 */
export async function deleteSeminar(id) {
  if (!id) throw new Error('Seminar ID is required for delete');

  try {
    await axiosInstance.delete(`/seminars/${id}`);
  } catch (err) {
    console.warn(`API DELETE /seminars/${id} failed, updating locally:`, err.message);
  }

  // Always update local storage
  const stored = getStoredSeminars();
  const filtered = stored.filter((s) => String(s.id) !== String(id));
  saveStoredSeminars(filtered);
  return { success: true, id };
}

/**
 * Helper to fetch Active Seminar
 * Endpoint: GET /api/v1/seminars/active
 */
export async function getActiveSeminar() {
  try {
    const res = await axiosInstance.get('/seminars/active');
    const data = res.data?.data !== undefined ? res.data.data : res.data;
    if (data) return data;
  } catch (err) {
    console.warn('API /seminars/active failed:', err.message);
  }

  const stored = getStoredSeminars();
  const active = stored.find((s) => s.isActive) || stored[0];
  return active;
}
