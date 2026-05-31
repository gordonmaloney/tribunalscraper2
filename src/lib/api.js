const normalizeApiBaseUrl = (rawValue = "") => {
  const trimmed = rawValue.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  return trimmed.endsWith("/api") ? trimmed : `${trimmed}/api`;
};

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_TENANTACT_API_URL || "");

const readJsonSafe = async (response) => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const getApiBaseUrl = () => API_BASE_URL;

export async function apiRequest(path, { method = "GET", token, body, headers = {} } = {}) {
  if (!API_BASE_URL) {
    throw new Error("API base URL not configured. Set VITE_TENANTACT_API_URL.");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await readJsonSafe(response);
  if (!response.ok) {
    const error = new Error(payload?.error || payload?.message || "request_failed");
    error.status = response.status;
    error.data = payload;
    throw error;
  }
  return payload;
}
