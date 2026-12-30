/**
 * Global Input Sanitization & Injection Defense Layer
 * Protects against XSS, HTML/script injection, null-byte attacks,
 * prototype pollution, and unsafe URI schemes across all API endpoints.
 */

const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/**
 * Escapes HTML special characters for safe interpolation inside HTML emails or markup.
 */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Cleans plain-text user input: removes null bytes, control characters,
 * script/style blocks, HTML tags, and javascript:/data: schemes.
 */
export function sanitizeText(input: unknown, maxLength = 2000): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/\0/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/(?:javascript|vbscript|data):/gi, "")
    .trim()
    .slice(0, maxLength);
}

/**
 * Sanitizes rich HTML (e.g., Email Marketing Studio body) by stripping
 * executable tags, inline event handlers, and unsafe URI protocols while
 * preserving safe editorial formatting.
 */
export function sanitizeEmailHtml(html: string, maxLength = 50000): string {
  if (typeof html !== "string") return "";
  return html
    .replace(/\0/g, "")
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<(iframe|object|embed|form|meta|base|link)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(iframe|object|embed|form|meta|base|link)\b[^>]*\/?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data):[^"']*\2/gi, '$1="#"')
    .trim()
    .slice(0, maxLength);
}

/**
 * Recursively strips prototype-pollution keys and null bytes from parsed JSON payloads.
 */
export function sanitizePayload<T>(value: T, depth = 0): T {
  if (depth > 8 || value === null || value === undefined) return value;
  if (typeof value === "string") {
    return value.replace(/\0/g, "") as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizePayload(item, depth + 1)) as unknown as T;
  }
  if (typeof value === "object") {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (DANGEROUS_KEYS.has(k)) continue;
      clean[k] = sanitizePayload(v, depth + 1);
    }
    return clean as T;
  }
  return value;
}
