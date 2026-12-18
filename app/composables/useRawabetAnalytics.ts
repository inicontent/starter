import Inison from 'inison';

const PAGE_SIZE = 200;
const LINK_PAGE_SIZE = 100;
const CACHE_TTL_MS = 60_000;
const ANALYTICS_COLUMNS = [
  'country_code', 'city_name', 'device_type', 'os_name', 'browser_name',
  'referrer_host', 'browser_language', 'is_unique', 'occurred_at',
];
const analyticsCache = new Map<string, { expiresAt: number; rows: any[] }>();

export function useRawabetAnalytics() {
  const config = useRuntimeConfig();
  const { locale } = useRawabetLocale();
  const apiBase = String(config.public?.apiBase || 'https://eu-api.inicontent.com/').replace(/\/+$/, '');

  async function loadAnalytics(linkId?: string | number, force = false) {
    const cacheKey = linkId === undefined ? 'global' : `link:${linkId}`;
    const cached = analyticsCache.get(cacheKey);
    if (!force && cached && cached.expiresAt > Date.now()) return cached.rows;

    const query = linkId === undefined ? '' : `&where=${encodeURIComponent(Inison.stringify({ link: linkId }))}`;
    const perPage = linkId === undefined ? PAGE_SIZE : LINK_PAGE_SIZE;
    const options = encodeURIComponent(Inison.stringify({ page: 1, perPage, columns: ANALYTICS_COLUMNS }));
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      const response: any = await $fetch(`${apiBase}/rawabet/analytics?options=${options}${query}&locale=${locale.value}`, {
        credentials: 'include',
        signal: controller.signal,
      });
      if (response?.result === null) throw new Error(response?.message || 'Could not load click analytics.');
      const rows = Array.isArray(response?.result) ? response.result : [];
      analyticsCache.set(cacheKey, { rows, expiresAt: Date.now() + CACHE_TTL_MS });
      return rows;
    } catch (error: any) {
      if (controller.signal.aborted) throw new Error('The EU analytics API took too long to respond. Please retry.');
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  return { loadAnalytics };
}

export function summarizeAnalytics(rows: any[]) {
  const countBy = (key: string) => {
    const counts = new Map<string, number>();
    for (const row of rows) {
      const value = String(row?.[key] || '').trim();
      if (!value) continue;
      counts.set(value, (counts.get(value) || 0) + 1);
    }
    return [...counts.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  };
  return {
    clicks: rows.length,
    unique: rows.filter(row => row?.is_unique === true).length,
    countries: countBy('country_code'),
    cities: countBy('city_name'),
    devices: countBy('device_type'),
    browsers: countBy('browser_name'),
    operatingSystems: countBy('os_name'),
    referrers: countBy('referrer_host'),
  };
}
