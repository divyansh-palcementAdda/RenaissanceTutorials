import axiosInstance from '../axios/axiosInstance';
import { API_ROUTES } from '../routes/apiRoutes';
import * as XLSX from 'xlsx';

const STORAGE_KEY = 'admin_students_records_v1';

// Initial realistic dataset matching the student frontend workflow
const INITIAL_STUDENT_RECORDS = [
  {
    id: 'reg-01',
    seminarId: 'b31399ef-0678-4c58-b04b-7b9da1f128de',
    seminarTitle: 'FUTURE UNLOCKED',
    fullName: 'Abhishek Sharma',
    mobileNumber: '9826012345',
    whatsappNumber: '9826012345',
    email: 'abhishek.sharma@gmail.com',
    schoolName: 'Delhi Public School, Nipania',
    board: 'CBSE',
    course: 'PCM',
    state: 'Madhya Pradesh',
    city: 'Indore',
    certificateId: 'CRT-2026-MP1001',
    certificateGenerated: true,
    certificateDownloaded: true,
    emailDelivered: true,
    createdAt: '2026-11-19T09:30:00.000Z',
  },
  {
    id: 'reg-02',
    seminarId: 'b31399ef-0678-4c58-b04b-7b9da1f128de',
    seminarTitle: 'FUTURE UNLOCKED',
    fullName: 'Pooja Verma',
    mobileNumber: '9425098765',
    whatsappNumber: '9425098765',
    email: 'pooja.verma@outlook.com',
    schoolName: 'St. Paul Higher Secondary School',
    board: 'MP_BOARD',
    course: 'PCB',
    state: 'Madhya Pradesh',
    city: 'Indore',
    certificateId: 'CRT-2026-MP1002',
    certificateGenerated: true,
    certificateDownloaded: false,
    emailDelivered: true,
    createdAt: '2026-11-19T10:15:00.000Z',
  },
  {
    id: 'reg-03',
    seminarId: 'b31399ef-0678-4c58-b04b-7b9da1f128de',
    seminarTitle: 'FUTURE UNLOCKED',
    fullName: 'Rohan Gupta',
    mobileNumber: '9111234567',
    whatsappNumber: '9893112233',
    email: 'rohan.gupta99@gmail.com',
    schoolName: 'The Emerald Heights International School',
    board: 'CBSE',
    course: 'COMMERCE',
    state: 'Madhya Pradesh',
    city: 'Indore',
    certificateId: 'CRT-2026-MP1003',
    certificateGenerated: true,
    certificateDownloaded: true,
    emailDelivered: true,
    createdAt: '2026-11-18T14:20:00.000Z',
  },
  {
    id: 'reg-04',
    seminarId: 'b31399ef-0678-4c58-b04b-7b9da1f128de',
    seminarTitle: 'FUTURE UNLOCKED',
    fullName: 'Ananya Deshmukh',
    mobileNumber: '9890123456',
    whatsappNumber: '9890123456',
    email: 'ananya.deshmukh@yahoo.com',
    schoolName: 'Modern College of Arts & Science',
    board: 'ICSE',
    course: 'ARTS',
    state: 'Maharashtra',
    city: 'Pune',
    certificateId: 'CRT-2026-MH2001',
    certificateGenerated: true,
    certificateDownloaded: true,
    emailDelivered: true,
    createdAt: '2026-11-18T16:45:00.000Z',
  },
  {
    id: 'reg-05',
    seminarId: 'b31399ef-0678-4c58-b04b-7b9da1f128de',
    seminarTitle: 'FUTURE UNLOCKED',
    fullName: 'Devendra Patel',
    mobileNumber: '9755123890',
    whatsappNumber: '9755123890',
    email: 'devendra.patel@gmail.com',
    schoolName: 'Govt. Excellence Higher Secondary School',
    board: 'MP_BOARD',
    course: 'AGRICULTURE',
    state: 'Madhya Pradesh',
    city: 'Ujjain',
    certificateId: 'CRT-2026-MP1004',
    certificateGenerated: true,
    certificateDownloaded: false,
    emailDelivered: true,
    createdAt: '2026-11-17T11:10:00.000Z',
  },
  {
    id: 'reg-06',
    seminarId: 'b31399ef-0678-4c58-b04b-7b9da1f128de',
    seminarTitle: 'FUTURE UNLOCKED',
    fullName: 'Sneha Kulkarni',
    mobileNumber: '9822145678',
    whatsappNumber: '9822145678',
    email: 'sneha.kulkarni@gmail.com',
    schoolName: 'Bhartiya Vidya Bhavan',
    board: 'CBSE',
    course: 'PCM',
    state: 'Maharashtra',
    city: 'Nagpur',
    certificateId: 'CRT-2026-MH2002',
    certificateGenerated: true,
    certificateDownloaded: true,
    emailDelivered: true,
    createdAt: '2026-11-17T15:30:00.000Z',
  },
  {
    id: 'reg-07',
    seminarId: 'b31399ef-0678-4c58-b04b-7b9da1f128de',
    seminarTitle: 'FUTURE UNLOCKED',
    fullName: 'Karan Chouhan',
    mobileNumber: '9879012345',
    whatsappNumber: '9879012345',
    email: 'karan.chouhan@gmail.com',
    schoolName: 'Kendriya Vidyalaya No. 1',
    board: 'CBSE',
    course: 'COMMERCE',
    state: 'Madhya Pradesh',
    city: 'Bhopal',
    certificateId: 'CRT-2026-MP1005',
    certificateGenerated: true,
    certificateDownloaded: false,
    emailDelivered: true,
    createdAt: '2026-11-16T12:00:00.000Z',
  },
  {
    id: 'reg-08',
    seminarId: 'b31399ef-0678-4c58-b04b-7b9da1f128de',
    seminarTitle: 'FUTURE UNLOCKED',
    fullName: 'Priyanka Rathore',
    mobileNumber: '9630123456',
    whatsappNumber: '9630123456',
    email: 'priyanka.rathore@gmail.com',
    schoolName: 'Choithram School, Manik Bagh',
    board: 'CBSE',
    course: 'PCB',
    state: 'Madhya Pradesh',
    city: 'Indore',
    certificateId: 'CRT-2026-MP1006',
    certificateGenerated: false,
    certificateDownloaded: false,
    emailDelivered: false,
    createdAt: '2026-11-16T17:15:00.000Z',
  },
  {
    id: 'reg-09',
    seminarId: 'b31399ef-0678-4c58-b04b-7b9da1f128de',
    seminarTitle: 'FUTURE UNLOCKED',
    fullName: 'Aman Tiwari',
    mobileNumber: '9407123456',
    whatsappNumber: '9407123456',
    email: 'aman.tiwari@gmail.com',
    schoolName: 'Subhash Excellence Higher Secondary School',
    board: 'MP_BOARD',
    course: 'PCM',
    state: 'Madhya Pradesh',
    city: 'Bhopal',
    certificateId: 'CRT-2026-MP1007',
    certificateGenerated: true,
    certificateDownloaded: true,
    emailDelivered: true,
    createdAt: '2026-11-15T09:40:00.000Z',
  },
  {
    id: 'reg-10',
    seminarId: 'b31399ef-0678-4c58-b04b-7b9da1f128de',
    seminarTitle: 'FUTURE UNLOCKED',
    fullName: 'Divya Singhal',
    mobileNumber: '9827011223',
    whatsappNumber: '9827011223',
    email: 'divya.singhal@gmail.com',
    schoolName: 'Gwalior Glory High School',
    board: 'CBSE',
    course: 'COMMERCE',
    state: 'Madhya Pradesh',
    city: 'Gwalior',
    certificateId: 'CRT-2026-MP1008',
    certificateGenerated: true,
    certificateDownloaded: false,
    emailDelivered: true,
    createdAt: '2026-11-14T14:50:00.000Z',
  },
];

// Load local storage records
function getStoredStudents() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Failed reading students from storage', e);
  }
  // Initialize default
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STUDENT_RECORDS));
  return INITIAL_STUDENT_RECORDS;
}

// Save to storage
function saveStudents(students) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  } catch (e) {
    console.error('Failed saving students to storage', e);
  }
}

/**
 * Fetch the active seminar details from backend or fallback
 */
export async function getActiveSeminar() {
  try {
    const res = await axiosInstance.get('/seminars/active');
    if (res.data?.data) {
      return res.data.data;
    }
  } catch (e) {
    console.warn('Backend active seminar lookup failed, using fallback:', e.message);
  }
  return {
    id: 'b31399ef-0678-4c58-b04b-7b9da1f128de',
    title: 'FUTURE UNLOCKED',
    slug: 'From Dreams to Direction',
    description: 'Career guidance and direction seminar for higher secondary students.',
    venue: 'Renaissance University Campus, Indore',
    organizer: 'Renaissance University, Indore (M.P.)',
    seminarDate: '2026-11-19T00:00:00.000Z',
    status: 'STARTED',
    isActive: true,
  };
}

/**
 * Get paginated registrations from API
 * Response shape: { content: [...], page: 0, size: 10, totalElements: 252, totalPages: 26, last: false, sortBy, sortDir }
 */
export async function getRegistrations(params = {}) {
  const {
    page = 0,
    size = 10,
    search = '',
    sortBy = 'createdAt',
    sortDir = 'DESC',
  } = params;

  try {
    const queryParams = {
      page,
      size,
      sortBy,
      sortDir,
    };
    if (search && search.trim()) {
      queryParams.search = search.trim();
    }

    const res = await axiosInstance.get('/registrations', { params: queryParams });
    if (res.data?.data) {
      const data = res.data.data;
      if (data.content && Array.isArray(data.content)) {
        return {
          content: data.content,
          page: data.page ?? page,
          size: data.size ?? size,
          totalElements: data.totalElements ?? data.content.length,
          totalPages: data.totalPages ?? Math.ceil((data.totalElements || data.content.length) / size),
          last: data.last ?? (page >= (data.totalPages || 1) - 1),
          sortBy: data.sortBy || sortBy,
          sortDir: data.sortDir || sortDir,
        };
      }
      if (Array.isArray(data)) {
        return {
          content: data,
          page: 0,
          size: data.length,
          totalElements: data.length,
          totalPages: 1,
          last: true,
          sortBy,
          sortDir,
        };
      }
    }
  } catch (err) {
    console.warn('Backend /registrations fetch failed, using fallback:', err.message);
  }

  // Local fallback if offline or API error
  const stored = getStoredStudents();
  let filtered = stored;
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = stored.filter(
      (s) =>
        (s.fullName || '').toLowerCase().includes(q) ||
        (s.email || '').toLowerCase().includes(q) ||
        (s.mobileNumber || '').includes(q) ||
        (s.schoolName || '').toLowerCase().includes(q) ||
        (s.certificateId || '').toLowerCase().includes(q) ||
        (s.city || '').toLowerCase().includes(q)
    );
  }

  const start = page * size;
  const content = filtered.slice(start, start + size);
  const totalPages = Math.ceil(filtered.length / size) || 1;

  return {
    content,
    page,
    size,
    totalElements: filtered.length,
    totalPages,
    last: page >= totalPages - 1,
    sortBy,
    sortDir,
  };
}

/**
 * Get all students / registrations (unpaginated or large list for exports/dashboards)
 */
export async function getStudents(params = {}) {
  // First attempt backend call if online
  try {
    const res = await axiosInstance.get('/registrations', {
      params: { page: 0, size: 500, ...params },
    });
    if (res.data?.data) {
      if (Array.isArray(res.data.data)) {
        saveStudents(res.data.data);
        return res.data.data;
      }
      if (res.data.data.content && Array.isArray(res.data.data.content)) {
        saveStudents(res.data.data.content);
        return res.data.data.content;
      }
    }
  } catch (e) {
    console.warn('Backend /registrations fetch failed, using fallback:', e.message);
  }

  return getStoredStudents();
}

/**
 * Register a new student
 */
export async function registerStudent(payload) {
  let backendData = null;
  try {
    const res = await axiosInstance.post('/registrations', payload);
    if (res.data?.data) {
      backendData = res.data.data;
    }
  } catch {
    // If backend unavailable, continue with local creation
  }

  const students = getStoredStudents();
  const certId = backendData?.certificateId || `CRT-2026-RU${1000 + students.length + 1}`;
  const newRecord = {
    id: backendData?.id || `reg-${Date.now()}`,
    seminarId: payload.seminarId || 'b31399ef-0678-4c58-b04b-7b9da1f128de',
    seminarTitle: backendData?.seminarTitle || 'FUTURE UNLOCKED',
    fullName: payload.fullName,
    mobileNumber: payload.mobileNumber,
    whatsappNumber: payload.whatsappNumber || payload.mobileNumber,
    email: payload.email,
    schoolName: payload.schoolName,
    board: payload.board,
    course: payload.course,
    state: payload.state,
    city: payload.city,
    certificateId: certId,
    certificateGenerated: true,
    certificateDownloaded: false,
    emailDelivered: true,
    createdAt: new Date().toISOString(),
  };

  const updated = [newRecord, ...students];
  saveStudents(updated);
  return newRecord;
}

/**
 * Update an existing student record
 */
export async function updateStudent(id, updatedFields) {
  const students = getStoredStudents();
  const index = students.findIndex((s) => s.id === id);
  if (index === -1) throw new Error('Student not found');

  students[index] = { ...students[index], ...updatedFields };
  saveStudents(students);
  return students[index];
}

/**
 * Delete a student record
 */
export async function deleteStudent(id) {
  try {
    await axiosInstance.delete(`/registrations/${id}`);
  } catch {
    // Fallback to local deletion
  }

  const students = getStoredStudents();
  const filtered = students.filter((s) => s.id !== id);
  saveStudents(filtered);
  return true;
}

/**
 * Issue or re-generate certificate for a student
 */
export async function issueCertificateForStudent(studentId) {
  const students = getStoredStudents();
  const index = students.findIndex((s) => s.id === studentId);
  if (index === -1) throw new Error('Student not found');

  const student = students[index];
  const certId = student.certificateId && student.certificateId !== 'CRT-PENDING'
    ? student.certificateId
    : `CRT-2026-RU${1000 + index + 1}`;

  student.certificateId = certId;
  student.certificateGenerated = true;
  student.emailDelivered = true;
  student.issueDate = new Date().toISOString();

  students[index] = student;
  saveStudents(students);
  return student;
}

/**
 * Revoke a certificate
 */
export async function revokeCertificate(studentId) {
  const students = getStoredStudents();
  const index = students.findIndex((s) => s.id === studentId);
  if (index === -1) throw new Error('Student not found');

  students[index].certificateGenerated = false;
  students[index].certificateRevoked = true;
  saveStudents(students);
  return students[index];
}

/**
 * Verify a certificate ID (calls backend verification + local lookup)
 */
export async function verifyCertificate(certificateId) {
  if (!certificateId) return { valid: false, message: 'Please provide a Certificate ID' };

  // Try live verification endpoint
  try {
    const res = await axiosInstance.get(`/certificates/verify/${encodeURIComponent(certificateId)}`);
    if (res.data?.data) {
      const backendResult = res.data.data;
      if (backendResult.valid) {
        return {
          valid: true,
          certificateId: backendResult.certificateId,
          verifiedAt: backendResult.verifiedAt,
          source: 'backend',
        };
      }
    }
  } catch {
    // Fallback to checking local database
  }

  const students = getStoredStudents();
  const matched = students.find(
    (s) => s.certificateId?.toLowerCase() === certificateId.trim().toLowerCase()
  );

  if (matched && matched.certificateGenerated && !matched.certificateRevoked) {
    return {
      valid: true,
      certificateId: matched.certificateId,
      fullName: matched.fullName,
      seminarTitle: matched.seminarTitle,
      schoolName: matched.schoolName,
      issueDate: matched.createdAt,
      verifiedAt: new Date().toISOString(),
      source: 'local',
    };
  }

  return {
    valid: false,
    certificateId,
    verifiedAt: new Date().toISOString(),
    message: 'Certificate ID is not registered or has been revoked.',
  };
}

/**
 * Fetch all registrations across all pages from API
 */
export async function fetchAllRegistrations() {
  try {
    const firstRes = await axiosInstance.get('/registrations', {
      params: { page: 0, size: 500, sortBy: 'createdAt', sortDir: 'DESC' },
    });

    if (firstRes.data?.data) {
      const data = firstRes.data.data;
      if (Array.isArray(data)) {
        return data;
      }
      if (data.content && Array.isArray(data.content)) {
        let allRecords = [...data.content];
        const totalPages = data.totalPages || 1;

        if (totalPages > 1) {
          const fetchPromises = [];
          for (let p = 1; p < totalPages; p++) {
            fetchPromises.push(
              axiosInstance.get('/registrations', {
                params: { page: p, size: 500, sortBy: 'createdAt', sortDir: 'DESC' },
              })
            );
          }
          const results = await Promise.all(fetchPromises);
          for (const res of results) {
            if (res.data?.data?.content && Array.isArray(res.data.data.content)) {
              allRecords.push(...res.data.data.content);
            }
          }
        }
        return allRecords;
      }
    }
  } catch (err) {
    console.warn('Backend /registrations fetch for all records failed, falling back:', err.message);
  }

  return getStoredStudents();
}

/**
 * Export all students data to Excel (.xlsx)
 */
export function exportStudentsToExcel(studentsList, fileName = 'Registrations_All_Data') {
  if (!studentsList || studentsList.length === 0) {
    alert('No data available to export to Excel.');
    return;
  }

  const excelRows = studentsList.map((item, index) => ({
    'S.No': index + 1,
    'Registration ID': item.id || '',
    'Full Name': item.fullName || '',
    'Mobile Number': item.mobileNumber || '',
    'WhatsApp Number': item.whatsappNumber || '',
    'Email Address': item.email || '',
    'School Name': item.schoolName || '',
    'Board': item.board || '',
    'Course / Stream': item.course || '',
    'State': item.state || '',
    'City': item.city || '',
    'Certificate ID': item.certificateId || '',
    'Certificate Generated': item.certificateGenerated ? 'Yes' : 'No',
    'Certificate Downloaded': item.certificateDownloaded ? 'Yes' : 'No',
    'Download Count': item.downloadCount ?? 0,
    'Email Verified': item.emailVerified ? 'Yes' : 'No',
    'Seminar ID': item.seminarId || '',
    'Seminar Title': item.seminarTitle || '',
    'Created At': item.createdAt ? new Date(item.createdAt).toLocaleString() : '',
    'Updated At': item.updatedAt ? new Date(item.updatedAt).toLocaleString() : '',
    'Created By': item.createdBy || '',
    'Updated By': item.updatedBy || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelRows);

  worksheet['!cols'] = [
    { wch: 6 },  // S.No
    { wch: 38 }, // Registration ID
    { wch: 22 }, // Full Name
    { wch: 15 }, // Mobile Number
    { wch: 15 }, // WhatsApp Number
    { wch: 30 }, // Email Address
    { wch: 32 }, // School Name
    { wch: 14 }, // Board
    { wch: 16 }, // Course / Stream
    { wch: 18 }, // State
    { wch: 16 }, // City
    { wch: 25 }, // Certificate ID
    { wch: 20 }, // Certificate Generated
    { wch: 22 }, // Certificate Downloaded
    { wch: 15 }, // Download Count
    { wch: 14 }, // Email Verified
    { wch: 38 }, // Seminar ID
    { wch: 20 }, // Seminar Title
    { wch: 22 }, // Created At
    { wch: 22 }, // Updated At
    { wch: 14 }, // Created By
    { wch: 14 }, // Updated By
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'All Registrations');

  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  XLSX.writeFile(workbook, `${fileName}_${dateStr}.xlsx`);
}

/**
 * Export students data to CSV
 */
export function exportStudentsToCSV(studentsList) {
  const headers = [
    'S.No',
    'Registration ID',
    'Full Name',
    'Mobile Number',
    'WhatsApp Number',
    'Email Address',
    'School Name',
    'Board',
    'Course / Stream',
    'State',
    'City',
    'Certificate ID',
    'Certificate Generated',
    'Certificate Downloaded',
    'Download Count',
    'Email Verified',
    'Seminar ID',
    'Seminar Title',
    'Created At',
    'Updated At',
    'Created By',
    'Updated By',
  ];

  const rows = studentsList.map((s, index) => [
    index + 1,
    `"${s.id || ''}"`,
    `"${(s.fullName || '').replace(/"/g, '""')}"`,
    `"${s.mobileNumber || ''}"`,
    `"${s.whatsappNumber || ''}"`,
    `"${s.email || ''}"`,
    `"${(s.schoolName || '').replace(/"/g, '""')}"`,
    `"${s.board || ''}"`,
    `"${s.course || ''}"`,
    `"${s.state || ''}"`,
    `"${s.city || ''}"`,
    `"${s.certificateId || ''}"`,
    `"${s.certificateGenerated ? 'Yes' : 'No'}"`,
    `"${s.certificateDownloaded ? 'Yes' : 'No'}"`,
    `"${s.downloadCount ?? 0}"`,
    `"${s.emailVerified ? 'Yes' : 'No'}"`,
    `"${s.seminarId || ''}"`,
    `"${(s.seminarTitle || '').replace(/"/g, '""')}"`,
    `"${s.createdAt ? new Date(s.createdAt).toLocaleString() : ''}"`,
    `"${s.updatedAt ? new Date(s.updatedAt).toLocaleString() : ''}"`,
    `"${s.createdBy || ''}"`,
    `"${s.updatedBy || ''}"`,
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Students_Export_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
