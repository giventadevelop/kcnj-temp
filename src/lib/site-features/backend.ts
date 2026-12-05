import 'server-only';
import type { SfBackend } from '@adwiise/site-features/core';
import { fetchWithJwtRetry } from '@/lib/proxyHandler';
import { getApiBaseUrl, getTenantId } from '@/lib/env';

/**
 * Backend access for the shared features in @adwiise/site-features. The package builds the URLs
 * and filters (so every satellite runs the same queries); this file only adds this site's JWT,
 * X-Tenant-ID header and API base URL.
 */
export const sfBackend: SfBackend = {
  tenantId: () => getTenantId(),
  async request(path, init = {}) {
    const base = getApiBaseUrl();
    if (!base) throw new Error('API_BASE_URL not configured');
    const headers: Record<string, string> = {};
    let body: string | undefined;
    if (init.body !== undefined) {
      headers['Content-Type'] = init.contentType ?? 'application/json';
      body = JSON.stringify(init.body);
    }
    const res = await fetchWithJwtRetry(`${base}${path}`, { method: init.method ?? 'GET', headers, body, cache: 'no-store' });
    const text = await res.text();
    let data: any = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    const totalHeader = res.headers.get('x-total-count');
    return {
      ok: res.ok,
      status: res.status,
      data,
      total: totalHeader != null && totalHeader !== '' && !Number.isNaN(Number(totalHeader)) ? Number(totalHeader) : null,
      text: res.ok ? undefined : text.slice(0, 2000),
    };
  },
};
