export async function fetchWithTimeout(input: RequestInfo, init?: RequestInit & { timeout?: number }, retries = 1) {
  const timeout = init?.timeout ?? 8000;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  const finalInit: RequestInit = { ...(init || {}), signal: controller.signal };

  try {
    const resp = await fetch(input, finalInit);
    clearTimeout(id);
    return resp;
  } catch (err) {
    clearTimeout(id);
    if (retries > 0) {
      // small backoff
      await new Promise((r) => setTimeout(r, 300));
      return fetchWithTimeout(input, init, retries - 1);
    }
    throw err;
  }
}

export function isOkResponse(resp?: Response | null) {
  return !!(resp && resp.ok && resp.status >= 200 && resp.status < 400);
}
