import test from "node:test";
import assert from "node:assert/strict";
import { createApiClient } from "./api.js";
const jsonResponse = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, text: async () => body === "" ? "" : JSON.stringify(body) });
test("sends endpoint, method, payload and awaited authenticated headers", async () => {
  let captured;
  const api = createApiClient({ baseUrl: "https://example.supabase.co/functions/v1/city-food-api/", apiKey: "public-key", getAccessToken: async () => "session-token", fetchImpl: async (url, init) => { captured = { url, init }; return jsonResponse({ success: true }); } });
  assert.deepEqual(await api("/admin/orders/", { id: 7 }, "PATCH"), { success: true });
  assert.equal(captured.url, "https://example.supabase.co/functions/v1/city-food-api/admin/orders");
  assert.equal(captured.init.method, "PATCH");
  assert.equal(captured.init.headers.apikey, "public-key");
  assert.equal(captured.init.headers.Authorization, "Bearer session-token");
  assert.equal(captured.init.body, JSON.stringify({ id: 7 }));
});
test("keeps legacy POST default and omits body headers for empty payload", async () => {
  let captured;
  const api = createApiClient({ baseUrl: "https://example.test/api", fetchImpl: async (_url, init) => { captured = init; return jsonResponse({}); } });
  await api("health");
  assert.equal(captured.method, "POST");
  assert.equal(captured.body, undefined);
  assert.equal(captured.headers.Authorization, undefined);
  assert.equal(captured.headers["Content-Type"], undefined);
});
test("supports empty 204 and plain-text success responses", async () => {
  const emptyApi = createApiClient({ baseUrl: "https://example.test", fetchImpl: async () => ({ ok: true, status: 204, text: async () => "" }) });
  assert.deepEqual(await emptyApi("health", null, "GET"), {});
  const textApi = createApiClient({ baseUrl: "https://example.test", fetchImpl: async () => ({ ok: true, status: 200, text: async () => "ok" }) });
  assert.deepEqual(await textApi("health", null, "GET"), { message: "ok" });
});
test("preserves backend error details and status", async () => {
  const api = createApiClient({ baseUrl: "https://example.test", fetchImpl: async () => ({ ok: false, status: 403, text: async () => JSON.stringify({ error: "Denied", code: "FORBIDDEN", details: { role: "customer" } }) }) });
  await assert.rejects(api("admin/orders"), (error) => error.message === "Denied" && error.status === 403 && error.code === "FORBIDDEN" && error.details.role === "customer");
});
test("rejects unsafe paths and unsupported methods without network access", async () => {
  let calls = 0;
  const api = createApiClient({ baseUrl: "https://example.test", fetchImpl: async () => { calls += 1; return jsonResponse({}); } });
  await assert.rejects(api("../admin"));
  await assert.rejects(api("https://evil.test"));
  await assert.rejects(api("admin/orders", {}, "TRACE"));
  assert.equal(calls, 0);
});
test("maps network errors but preserves abort errors", async () => {
  const networkApi = createApiClient({ baseUrl: "https://example.test", fetchImpl: async () => { throw new TypeError("offline"); } });
  await assert.rejects(networkApi("health"), (error) => error.code === "NETWORK_ERROR");
  const abort = new Error("aborted"); abort.name = "AbortError";
  const abortApi = createApiClient({ baseUrl: "https://example.test", fetchImpl: async () => { throw abort; } });
  await assert.rejects(abortApi("health"), (error) => error === abort);
});
test("forwards AbortSignal", async () => {
  const controller = new AbortController(); let signal;
  const api = createApiClient({ baseUrl: "https://example.test", fetchImpl: async (_url, init) => { signal = init.signal; return jsonResponse({}); } });
  await api("health", null, "GET", { signal: controller.signal });
  assert.equal(signal, controller.signal);
});
test("requires HTTPS and a fetch implementation", () => {
  assert.throws(() => createApiClient({ baseUrl: "http://example.test" }));
  assert.throws(() => createApiClient({ baseUrl: "https://example.test", fetchImpl: null }));
});
