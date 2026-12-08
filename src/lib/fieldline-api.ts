import type { Coordinates } from "@/lib/fieldline-data";

export type AssignmentStatus = "assigned" | "in_progress" | "completed" | "blocked" | "cancelled";

export interface FieldStaff {
  staffId: string;
  staffCode: string;
  name: string;
  image: string;
  accountTypeId: string;
}

export interface AttendanceRequirements {
  requireLocation: boolean;
  requireSelfie: boolean;
  requireSitePhoto: boolean;
}

export interface FieldJob {
  orderId: string;
  orderCode: string;
  title: string;
  customerName: string;
  orderStatus: string;
  totalAmount: number;
  location: string;
  coordinates: Coordinates | null;
  distanceKm: number | null;
  assignmentId: string;
  assignmentStatus: AssignmentStatus;
  assignedForDate: string;
  assignedForTime: string;
}

export interface AttendanceSession {
  checkInAt?: string | null;
  checkOutAt?: string | null;
  checkInLocation?: Coordinates | null;
  checkOutLocation?: Coordinates | null;
  checkInSelfieUrl?: string;
  checkOutSelfieUrl?: string;
  checkInSitePhotoUrl?: string;
  checkOutSitePhotoUrl?: string;
}

export interface AttendanceRecord {
  _id: string;
  date: string;
  checkIn?: string | null;
  checkOut?: string | null;
  sessions: AttendanceSession[];
}

export interface StaffLoginResult {
  token: string;
  staff: FieldStaff;
  attendanceRequirements: AttendanceRequirements;
}

interface ApiResult<T> {
  success?: boolean;
  message?: string;
  data?: T;
  [key: string]: unknown;
}

const fieldStaffEnv = import.meta.env as unknown as Record<string, string | undefined>;
const apiBaseUrl = String(fieldStaffEnv["VITE_API_BASE_URL"] || "").replace(/\/$/, "");

function apiUrl(path: string) {
  return `${apiBaseUrl}${path}`;
}

async function readJson(response: Response) {
  return response.json().catch(() => ({})) as Promise<ApiResult<unknown>>;
}

async function refreshAccessToken() {
  const response = await fetch(apiUrl("/field_staff/auth/refresh"), {
    method: "POST",
    credentials: "include",
  });
  const payload = await readJson(response);
  const refreshPayload = payload as unknown as Record<string, unknown>;
  const accessToken = refreshPayload["accessToken"];
  return response.ok && typeof accessToken === "string" ? accessToken : null;
}

async function request<T>(
  path: string,
  token: string | null,
  init: RequestInit = {},
  onTokenRefresh?: (token: string) => void,
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData))
    headers.set("Content-Type", "application/json");

  const response = await fetch(apiUrl(path), { ...init, headers, credentials: "include" });
  if (response.status === 401 && token && !path.includes("/auth/login")) {
    const refreshedToken = await refreshAccessToken();
    if (refreshedToken) {
      onTokenRefresh?.(refreshedToken);
      headers.set("Authorization", `Bearer ${refreshedToken}`);
      const retry = await fetch(apiUrl(path), { ...init, headers, credentials: "include" });
      const payload = await readJson(retry);
      if (!retry.ok || payload["success"] === false) {
        throw new Error(String(payload["message"] || "Request failed."));
      }
      return payload as T;
    }
  }

  const payload = await readJson(response);
  if (!response.ok || payload["success"] === false) {
    throw new Error(String(payload["message"] || "Request failed."));
  }
  return payload as T;
}

const jsonBody = (value: unknown) => JSON.stringify(value);

export async function staffSignIn(phoneOrEmail: string, password: string) {
  const accountTypeId = String(
    fieldStaffEnv["VITE_FIELD_STAFF_ACCOUNT_TYPE_ID"] ||
      fieldStaffEnv["VITE_API_ACCOUNTTYPEID"] ||
      "",
  ).trim();
  if (!accountTypeId) {
    throw new Error("Field staff accountTypeId is not configured in the app environment.");
  }
  return request<StaffLoginResult>("/field_staff/auth/login", null, {
    method: "POST",
    body: jsonBody({ phoneOrEmail, password, accountTypeId }),
  });
}

export function staffSignOut(token: string, onTokenRefresh?: (token: string) => void) {
  return request("/field_staff/auth/logout", token, { method: "POST" }, onTokenRefresh);
}

export function getStaffProfile(token: string, onTokenRefresh?: (token: string) => void) {
  return request<{
    staff: FieldStaff;
    attendanceRequirements: AttendanceRequirements;
  }>("/field_staff/auth/me", token, {}, onTokenRefresh);
}

export function getAssignedJobs(
  token: string,
  filters: {
    date?: string;
    status?: string;
    search?: string;
    sort?: string;
    latitude?: number;
    longitude?: number;
  },
  onTokenRefresh?: (token: string) => void,
) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  return request<{ data: FieldJob[]; pagination: { total: number } }>(
    `/field_staff/jobs?${params.toString()}`,
    token,
    {},
    onTokenRefresh,
  );
}

export function updateAssignedJob(
  token: string,
  job: Pick<FieldJob, "orderId" | "assignmentId">,
  status: "in_progress" | "completed",
  onTokenRefresh?: (token: string) => void,
) {
  return request<{
    success: boolean;
    status: AssignmentStatus;
    orderStatus: string;
    assignmentId: string;
  }>(
    `/field_staff/jobs/${encodeURIComponent(job.orderId)}/assignments/${encodeURIComponent(job.assignmentId)}/status`,
    token,
    { method: "PATCH", body: jsonBody({ status }) },
    onTokenRefresh,
  );
}

export function getStaffAttendance(token: string, onTokenRefresh?: (token: string) => void) {
  return request<{
    data: AttendanceRecord[];
    attendanceRequirements: AttendanceRequirements;
  }>("/field_staff/attendance", token, {}, onTokenRefresh);
}

export function saveAttendanceAction(
  token: string,
  action: "check-in" | "check-out",
  evidence: {
    location?: Coordinates & { accuracy?: number };
    selfieUrl?: string;
    sitePhotoUrl?: string;
  },
  onTokenRefresh?: (token: string) => void,
) {
  return request(
    `/field_staff/attendance/${action}`,
    token,
    { method: "POST", body: jsonBody(evidence) },
    onTokenRefresh,
  );
}

export async function uploadAttendancePhoto(
  token: string,
  staffId: string,
  file: File,
  onTokenRefresh?: (token: string) => void,
) {
  const signed = await request<{
    signedUrl: string;
    publicUrl: string;
  }>(
    "/upload/aws/s3/presigned_url",
    token,
    {
      method: "POST",
      body: jsonBody({
        fileName: `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`,
        contentType: file.type || "image/jpeg",
        folder: `field-attendance/${staffId}`,
      }),
    },
    onTokenRefresh,
  );

  const uploadResponse = await fetch(signed.signedUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type || "image/jpeg" },
    body: file,
  });
  if (!uploadResponse.ok) throw new Error("Could not upload attendance photo.");
  return signed.publicUrl;
}
