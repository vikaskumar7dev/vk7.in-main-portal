export function safeJsonParse<T>(value: unknown, fallback: T): T {
  if (!value) {
    return fallback;
  }

  if (typeof value === "object") {
    return value as T;
  }

  if (typeof value !== "string") {
    return fallback;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function formatMetric(value: unknown, fallback = "0") {
  if (typeof value === "number") {
    return Intl.NumberFormat("en-IN", { notation: "compact" }).format(value);
  }

  if (typeof value === "string" && value.trim()) {
    return value;
  }

  return fallback;
}

export function isoOrNull(value: string | Date | null | undefined) {
  if (!value) {
    return null;
  }

  return new Date(value).toISOString();
}

export function stripHtml(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return value.replace(/<[^>]*>/g, "").trim();
}

