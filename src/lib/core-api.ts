export interface ApiEnvelope<T> {
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
  };
}

export class CoreAPIError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "CoreAPIError";
    this.status = status;
    this.code = code;
  }
}

export interface CoreRelease {
  id: string;
  slug: string;
  title: string;
  release_type: string;
  release_date: string;
  cover_art_url: string;
  description: string;
  record_label: string;
  streaming_links: Record<string, string>;
  is_featured: boolean;
  is_published: boolean;
}

export interface CoreEvent {
  id: string;
  slug: string;
  title: string;
  description: string;
  venue_name: string;
  city: string;
  country: string;
  event_date: string;
  ticket_url: string;
  vip_ticket_url: string;
  poster_url: string;
  status: string;
  is_featured: boolean;
}

export interface CoreBookingInput {
  inquiry_type: "booking" | "press" | "collaboration" | "licensing" | "management" | "other";
  full_name: string;
  email: string;
  phone?: string;
  organization?: string;
  event_date?: string;
  event_location?: string;
  budget_range?: string;
  message: string;
}

export interface CoreBookingResponse {
  id: string;
  reference_code: string;
  status: string;
}

export interface CoreProduct {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  price_cents: number;
  currency: string;
  inventory_count: number;
  images: string[];
  is_featured: boolean;
}

export function getCoreAPIBaseURL(): string {
  if (typeof window === "undefined") {
    return (process.env.CORE_API_URL || process.env.NEXT_PUBLIC_CORE_API_URL || "http://localhost:8080").replace(/\/+$/, "");
  }
  return (process.env.NEXT_PUBLIC_CORE_API_URL || "/api/core").replace(/\/+$/, "");
}

export async function coreFetch<T>(
  path: string,
  options: RequestInit & { token?: string; timeoutMs?: number } = {}
): Promise<ApiEnvelope<T>> {
  const { token, timeoutMs = 10000, headers, ...rest } = options;
  const baseUrl = getCoreAPIBaseURL();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = baseUrl === "/api/core"
    ? `${baseUrl}${normalizedPath.replace(/^\/api\/v1/, "")}`
    : `${baseUrl}${normalizedPath}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...rest,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(headers || {}),
      },
      cache: "no-store",
    });

    if (res.status === 204) {
      return { data: undefined as T };
    }

    const json = (await res.json().catch(() => ({}))) as ApiEnvelope<T> & ApiErrorBody;
    if (!res.ok) {
      throw new CoreAPIError(
        res.status,
        json.error?.code || "api_error",
        json.error?.message || `Core API request failed with status ${res.status}`
      );
    }
    return json;
  } finally {
    clearTimeout(timer);
  }
}

export const coreApi = {
  health: () => coreFetch<{ status: string; database?: string; redis?: string }>("/readyz", { timeoutMs: 3000 }),

  listReleases: (page = 1, limit = 20) =>
    coreFetch<CoreRelease[]>(`/api/v1/releases?page=${page}&limit=${limit}`),

  getRelease: (idOrSlug: string) =>
    coreFetch<CoreRelease>(`/api/v1/releases/${encodeURIComponent(idOrSlug)}`),

  listEvents: (page = 1, limit = 20) =>
    coreFetch<CoreEvent[]>(`/api/v1/events?page=${page}&limit=${limit}`),

  submitBooking: (payload: CoreBookingInput) =>
    coreFetch<CoreBookingResponse>("/api/v1/bookings", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  subscribeNewsletter: (payload: { email: string; full_name?: string; source?: string }) =>
    coreFetch<{ id: string; email: string; status: string }>("/api/v1/fanclub/subscribe", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  listProducts: (page = 1, limit = 20) =>
    coreFetch<CoreProduct[]>(`/api/v1/merch/products?page=${page}&limit=${limit}`),

  trackEvent: (payload: {
    event_type: "release_view" | "track_play" | "stream_click" | "ticket_click" | "epk_download" | "merch_view";
    resource_type?: string;
    resource_id?: string;
    platform?: string;
  }) =>
    coreFetch<void>("/api/v1/analytics/events", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (email: string, password: string) =>
    coreFetch<{ access_token: string; refresh_token: string; user: { id: string; email: string; full_name: string; role: string } }>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  getDashboardStats: (token: string) =>
    coreFetch<{
      published_releases: number;
      upcoming_events: number;
      new_bookings: number;
      active_subscribers: number;
      paid_orders_count: number;
      total_revenue_cents: number;
    }>("/api/v1/admin/dashboard/stats", { token }),
};
