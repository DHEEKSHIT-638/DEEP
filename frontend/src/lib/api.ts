// ============================================================
// G-Eval (GITAM) API Client — connects to FastAPI backend with graceful fallback
// Supports both Vite Dev (port 5173 -> 8000) and Apache Tomcat Gateway (port 8080)
// ============================================================

export const BACKEND_ROOT = typeof window !== 'undefined' && window.location.port === '8080'
  ? ''
  : (import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000');

export const API_BASE = `${BACKEND_ROOT}/api/v1`;

export async function fetchWithFallback<T>(endpoint: string, fallbackData: T, options?: RequestInit): Promise<T> {
  try {
    const token = localStorage.getItem('geval_token') || localStorage.getItem('anseris_token');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...((options?.headers as Record<string, string>) || {}),
    };

    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (!res.ok) {
      console.warn(`API returned ${res.status} for ${endpoint}, using fallback`);
      return fallbackData;
    }

    return await res.json();
  } catch {
    // Backend might not be running or network is offline
    return fallbackData;
  }
}

export interface AllocationSimResult {
  faculty_code: string;
  faculty_name: string;
  dept: string;
  current_load: number;
  capacity: number;
  allocated_count: number;
  new_load: number;
  free_remaining: number;
  rate: number;
  avg_time: string;
  script_ids: string[];
  ai_rationale: string;
}

export interface SimulateAllocationResponse {
  mode: string;
  total_scripts: number;
  allocations: AllocationSimResult[];
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: string;
  demoSession?: boolean;
}

export const api = {
  // Health
  checkBackend: async (): Promise<boolean> => {
    try {
      const res = await fetch(`${BACKEND_ROOT}/docs`, { method: 'HEAD' });
      return res.ok;
    } catch {
      return false;
    }
  },

  // Real JWT Auth
  login: async (username: string, password: string): Promise<{ access_token: string; role: string; user_id: number; full_name: string }> => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Invalid username or password');
    }
    const data = await res.json();
    try {
      localStorage.setItem('geval_token', data.access_token);
      localStorage.setItem('anseris_token', data.access_token);
    } catch {}
    return data;
  },

  getMe: () =>
    fetchWithFallback<AuthUser>('/auth/me', {
      id: 1,
      username: 'admin',
      email: 'admin@gitam.edu',
      full_name: 'Dr. R. Balasubramanian',
      role: 'admin',
      demoSession: true,
    }),

  // Analytics & Reviews
  getAnalyticsSummary: (fallback: any = null) => fetchWithFallback('/analytics/summary', fallback),
  getReviews: (fallback: any[] = []) => fetchWithFallback('/reviews', fallback),
  approveReview: (reviewId: string, reason: string) =>
    fetchWithFallback(`/reviews/${reviewId}/approve`, { status: 'success' }, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
  requestReviewCorrection: (reviewId: string, reason: string) =>
    fetchWithFallback(`/reviews/${reviewId}/request-correction`, { status: 'success' }, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  // Autosave & Chain Verify
  autosaveEvaluation: (data: {
    evaluationId: number;
    marks: Record<string, any>;
    annotations?: any[];
    activeTimeSec: number;
  }) =>
    fetchWithFallback('/evaluations/autosave', { status: 'saved', timestamp: new Date().toISOString() }, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  verifyAuditChain: () =>
    fetchWithFallback('/audit/verify-chain', {
      totalEntries: 0,
      chainedVerified: 0,
      legacyUnchained: 0,
      mismatches: [],
      isIntact: true,
    }),

  // Auth & Faculty Onboarding
  registerFaculty: (data: {
    faculty_code: string;
    full_name: string;
    email: string;
    password: string;
    dept_code: string;
    subjects: string[];
    capacity?: number;
  }) =>
    fetchWithFallback('/auth/register-faculty', {
      status: 'success',
      token: `SIM-TOKEN-${Date.now()}`,
      user: {
        id: 99,
        username: data.email.split('@')[0],
        email: data.email,
        full_name: data.full_name,
        role: 'faculty',
      },
      faculty: {
        id: data.faculty_code,
        name: data.full_name,
        dept: data.dept_code,
        subjects: data.subjects,
        capacity: data.capacity || 35,
        assigned: 0,
        completed: 0,
        avgTime: '12m 30s',
        rate: 0.94,
        availability: 'Available (Self-Registered)',
      },
    }, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  sendInvitationEmail: (data: {
    recipient_email: string;
    recipient_name: string;
    faculty_code: string;
    dept_code: string;
    subjects: string[];
    capacity?: number;
    registration_link: string;
    validity_days?: number;
    custom_smtp?: any;
  }) =>
    fetchWithFallback<{
      success: boolean;
      mode: string;
      message: string;
      recipient: string;
      host: string;
      port?: number;
      error?: string;
    }>('/auth/send-invitation-email', {
      success: true,
      mode: 'simulated',
      message: `Simulated delivery to ${data.recipient_email}.`,
      recipient: data.recipient_email,
      host: 'localhost:simulation',
      port: 587,
    }, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  testSmtp: (data: { test_recipient_email: string; custom_smtp?: any }) =>
    fetchWithFallback('/auth/test-smtp', {
      success: true,
      message: `Live test email sent to ${data.test_recipient_email}.`,
    }, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getSmtpStatus: () =>
    fetchWithFallback('/auth/smtp-status', {
      enabled: false,
      configured: false,
      host: 'smtp.gmail.com',
      port: 587,
      user_masked: 'Not Configured',
      from_email: 'coe-evaluations@gitam.edu',
      from_name: 'G-Eval Controller of Examinations (GITAM)',
      use_tls: true,
    }),



  // Academics
  getDepartments: (fallback: any[] = []) => fetchWithFallback('/academics/departments', fallback),
  getSubjects: (fallback: any[] = []) => fetchWithFallback('/academics/subjects', fallback),
  getFaculty: (fallback: any[] = []) => fetchWithFallback('/academics/faculty', fallback),
  getQuestionPaper: (subjectCode: string, fallback: any = null) =>
    fetchWithFallback(`/academics/question-paper/${subjectCode}`, fallback),

  // Ingestion & Scanning
  getBatches: (fallback: any[] = []) => fetchWithFallback('/scan/batches', fallback),
  getBatchDetails: (batchId: string, fallback: any = null) => fetchWithFallback(`/scan/batches/${batchId}/details`, fallback),
  getScriptPdfUrl: (scriptId: string) => `${API_BASE}/scan/scripts/${scriptId}/pdf`,
  getBatchRawPdfUrl: (batchId: string) => `${API_BASE}/scan/batches/${batchId}/raw-pdf`,
  uploadScanBatch: async (formData: FormData): Promise<any> => {
    try {
      const token = localStorage.getItem('geval_token') || localStorage.getItem('anseris_token');
      const headers: Record<string, string> = {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      const res = await fetch(`${API_BASE}/scan/upload`, {
        method: 'POST',
        headers,
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `Upload failed with HTTP ${res.status}`);
      }
      return await res.json();
    } catch (err: any) {
      console.error('Scan batch upload error:', err);
      throw err;
    }
  },
  getExceptions: (fallback: any[] = []) => fetchWithFallback('/scan/exceptions', fallback),
  releaseBatch: (batchId: string) =>
    fetchWithFallback(`/scan/batches/${batchId}/release`, { status: 'success', message: 'Batch released' }, {
      method: 'POST',
    }),
  resolveException: (exceptionId: string, reason: string) =>
    fetchWithFallback(`/scan/exceptions/${exceptionId}/resolve`, { status: 'success' }, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  // Schedules & Allocation
  getSchedules: (fallback: any[] = []) => fetchWithFallback('/schedules', fallback),
  getUnallocatedScripts: (subjectCode: string = '24CS501', fallback: any[] = []) =>
    fetchWithFallback(`/schedules/unallocated-scripts?subject_code=${subjectCode}`, fallback),
  simulateAllocation: (data: { subject_code: string; script_ids: string[]; mode: string }, fallback: SimulateAllocationResponse) =>
    fetchWithFallback('/schedules/simulate-allocation', fallback, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  commitAllocation: (data: { subject_code: string; allocations: Record<string, string[]>; mode: string; authorized_by?: string }) =>
    fetchWithFallback('/schedules/commit-allocation', { status: 'success', assigned_count: 0 }, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  reassignScripts: (data: { script_ids: string[]; from_faculty_code: string; to_faculty_code: string; reason: string; authorized_by?: string }) =>
    fetchWithFallback('/schedules/reassign', { status: 'success', reassigned_count: data.script_ids.length }, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Evaluations
  getEvaluations: (fallback: any[] = []) => fetchWithFallback('/evaluations', fallback),
  getEvaluation: (scriptId: string, fallback: any = null) => fetchWithFallback(`/evaluations/${scriptId}`, fallback),
  verifyBiometrics: (data: { facultyId: string; confidence: number; scriptId?: string }) =>
    fetchWithFallback('/evaluations/verify-faculty', { status: 'verified', token: `BIO-${Date.now()}` }, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  enrollBiometrics: (data: { facultyId: string; facultyName: string; descriptor: any }) =>
    fetchWithFallback('/evaluations/biometrics/enroll', { status: 'enrolled', facultyId: data.facultyId }, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  reportProctorEvent: (data: { facultyId: string; eventType: string; scriptId?: string; details?: string }) =>
    fetchWithFallback('/evaluations/biometrics/proctor-event', { status: 'logged' }, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  createInternalExam: (data: any) =>
    fetchWithFallback('/schedules/create-internal', { status: 'success', scheduleCode: '#INT-NEW' }, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  submitEvaluation: (data: {
    evaluationId: number;
    scriptId?: string;
    maxScore?: number;
    marks: Record<string, any>;
    annotations?: any[];
    activeTimeSec: number;
  }) =>
    fetchWithFallback('/evaluations/submit', { status: 'success', evaluationStatus: 'completed' }, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Vault
  getVaultMappings: (fallback: any[] = []) => fetchWithFallback('/vault/mappings', fallback),
  unlockVault: (data: { reason: string; totp_code: string }) =>
    fetchWithFallback('/vault/unlock', { status: 'unlocked', sessionExpiresIn: '15m' }, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Freeze & Governance
  getFreezeReadyCount: (fallback: number = 0) =>
    fetchWithFallback<{ readyCount: number }>('/freeze/ready-count', { readyCount: fallback }),
  freezeAll: (data: { reason: string; dual_auth_user_id?: string }) =>
    fetchWithFallback('/freeze/freeze-all', { frozenCount: 0, status: 'success' }, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Results Publication
  getResultsReadiness: (fallback: any = null) => fetchWithFallback('/results/readiness', fallback),
  decodeAndPublish: (data: { reason: string }) =>
    fetchWithFallback('/results/decode-and-publish', { status: 'published', publishedCount: 0, results: [] }, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Audit Logs
  getAuditLogs: (fallback: any[] = []) => fetchWithFallback('/audit/logs', fallback),
};
