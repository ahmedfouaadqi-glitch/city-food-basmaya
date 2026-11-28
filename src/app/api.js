const ALLOWED_METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);

function normalizePath(path) {
  if (typeof path !== "string" || !path.trim()) throw new TypeError("مسار الطلب غير صالح");
  const clean = path.trim().replace(/^\\/+|\\/+$/g, "");
  if (!clean || clean.split("/").some((part) => part === "." || part === "..") || /^[a-z][a-z\\d+.-]*:/i.test(clean)) throw new TypeError("مسار الطلب غير صالح");
  return clean;
}

async function readResponse(response) {
  const raw = await response.text().catch(() => "");
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return { message: raw }; }
}

/** Transport only: server remains authoritative for authorization and order pricing. */
export function createApiClient({ baseUrl, apiKey, getAccessToken, fetchImpl = globalThis.fetch } = {}) {
  if (typeof baseUrl !== "string" || !/^https:\\/\\//i.test(baseUrl)) throw new TypeError("عنوان API يجب أن يستخدم HTTPS");
  if (typeof fetchImpl !== "function") throw new TypeError("واجهة fetch غير متاحة");
  const root = baseUrl.replace(/\\/+$/, "");

  return async function apiRequest(path, payload = null, method = "POST", options = {}) {
    const route = normalizePath(path);
    const verb = String(method).toUpperCase();
    if (!ALLOWED_METHODS.has(verb)) throw new TypeError("طريقة الطلب غير مدعومة");
    const headers = { Accept: "application/json" };
    if (apiKey) headers.apikey = apiKey;
    const token = await getAccessToken?.();
    if (token) headers.Authorization = `Bearer ${token}`;
    const request = { method: verb, headers };
    if (options.signal) request.signal = options.signal;
    if (payload !== null && payload !== undefined) {
      headers["Content-Type"] = "application/json";
      request.body = JSON.stringify(payload);
    }
    let response;
    try { response = await fetchImpl(`${root}/${route}`, request); }
    catch (error) {
      if (error?.name === "AbortError") throw error;
      const networkError = new Error("تعذر الاتصال بالخدمة. تحقق من اتصال الإنترنت.");
      networkError.cause = error;
      networkError.code = "NETWORK_ERROR";
      throw networkError;
    }
    const result = await readResponse(response);
    if (!response.ok) {
      const error = new Error(result.error || result.message || `تعذر إكمال العملية (${response.status})`);
      error.status = response.status;
      error.code = result.code;
      error.details = result.details;
      throw error;
    }
    return result;
  };
}
