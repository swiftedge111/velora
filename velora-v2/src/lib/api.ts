import type { Package, PublicTracking, DashboardStats } from "../types/package";

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:4000/api";

const TOKEN_KEY = "velora_admin_token";
const ADMIN_KEY = "velora_admin";

export interface AdminInfo {
  id: string;
  email: string;
  name: string;
}

// ─── Session storage ───
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function getAdmin(): AdminInfo | null {
  try {
    const raw = localStorage.getItem(ADMIN_KEY);
    return raw ? (JSON.parse(raw) as AdminInfo) : null;
  } catch {
    return null;
  }
}
export function setSession(token: string, admin: AdminInfo) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ADMIN_KEY, JSON.stringify(admin));
}
export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ADMIN_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  auth?: boolean;
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  if (opts.auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: opts.method || "GET",
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Please check your connection and try again.");
  }

  // Expired/invalid token: drop the session so the app can route back to login.
  if (res.status === 401 && opts.auth) {
    clearSession();
    window.dispatchEvent(new Event("velora:unauthorized"));
  }

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* no body */
  }

  if (!res.ok) {
    const message =
      (data as { error?: string } | null)?.error || "Something went wrong.";
    throw new ApiError(res.status, message);
  }
  return data as T;
}

export type PackageInput = Record<string, string | number | boolean | undefined>;
export type EventInput = {
  status: string;
  note?: string;
  location?: string;
  occurredAt?: string;
  notify?: boolean;
};

// ─── Auth ───
export function login(email: string, password: string) {
  return request<{ token: string; admin: AdminInfo }>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
}
export function fetchMe() {
  return request<{ admin: AdminInfo }>("/auth/me", { auth: true });
}

// ─── Packages ───
export function listPackages(params: { search?: string; status?: string } = {}) {
  const q = new URLSearchParams();
  if (params.search) q.set("search", params.search);
  if (params.status && params.status !== "all") q.set("status", params.status);
  const qs = q.toString();
  return request<{ packages: Package[] }>(`/packages${qs ? `?${qs}` : ""}`, { auth: true });
}
export function getPackage(id: string) {
  return request<{ package: Package }>(`/packages/${id}`, { auth: true });
}
export function createPackage(body: PackageInput) {
  return request<{ package: Package }>("/packages", { method: "POST", body, auth: true });
}
export function updatePackage(id: string, body: PackageInput) {
  return request<{ package: Package }>(`/packages/${id}`, { method: "PATCH", body, auth: true });
}
export function deletePackage(id: string) {
  return request<{ ok: boolean }>(`/packages/${id}`, { method: "DELETE", auth: true });
}
export function addEvent(id: string, body: EventInput) {
  return request<{ package: Package }>(`/packages/${id}/events`, {
    method: "POST",
    body,
    auth: true,
  });
}
export function updateEvent(id: string, eventId: string, body: Partial<EventInput>) {
  return request<{ package: Package }>(`/packages/${id}/events/${eventId}`, {
    method: "PATCH",
    body,
    auth: true,
  });
}
export function deleteEvent(id: string, eventId: string) {
  return request<{ package: Package }>(`/packages/${id}/events/${eventId}`, {
    method: "DELETE",
    auth: true,
  });
}
export function fetchStats() {
  return request<DashboardStats>("/packages/stats/overview", { auth: true });
}

// ─── Public tracking ───
export function trackPackage(trackingNumber: string) {
  return request<{ tracking: PublicTracking }>(
    `/track/${encodeURIComponent(trackingNumber.trim())}`
  );
}
