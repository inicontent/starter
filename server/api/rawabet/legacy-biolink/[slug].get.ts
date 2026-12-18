import { createError, getRouterParam } from 'h3';

function decodeHtml(value: string) {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|#39|lt|gt);/gi, (entity, code: string) => {
    if (code[0] === '#') {
      const number = code[1]?.toLowerCase() === 'x'
        ? Number.parseInt(code.slice(2), 16)
        : Number.parseInt(code.slice(1), 10);
      return Number.isFinite(number) ? String.fromCodePoint(number) : entity;
    }
    const entities: Record<string, string> = { amp: '&', quot: '"', apos: "'", '#39': "'", lt: '<', gt: '>' };
    return entities[code.toLowerCase()] ?? entity;
  });
}

function visibleText(html: string) {
  return decodeHtml(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')).trim();
}

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') || '';
  if (!/^[\p{L}\p{N}_-]+$/u.test(slug)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid bio page slug' });
  }

  const config = useRuntimeConfig(event);
  const base = String(config.public.rawabetLegacyBase || 'https://rawa.bet').replace(/\/+$/, '');
  let html: string;
  try {
    const response = await fetch(`${base}/${encodeURIComponent(slug)}`, {
      headers: { accept: 'text/html' },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Legacy page returned ${response.status}`);
    html = await response.text();
  } catch {
    return { links: [] };
  }

  const links: { label: string; href: string }[] = [];
  const anchor = /<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a\s*>/gi;
  let match: RegExpExecArray | null;
  while ((match = anchor.exec(html))) {
    const href = decodeHtml(match[1] ?? match[2] ?? match[3] ?? '').trim();
    const label = visibleText(match[4] ?? '');
    if (!label || !href) continue;
    try {
      const url = new URL(href, base);
      if (!['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol)) continue;
      if (url.protocol === 'http:' || url.protocol === 'https:') links.push({ label, href: url.href });
      else links.push({ label, href: `${url.protocol}${url.pathname}${url.search}` });
    } catch { /* Skip malformed legacy anchors. */ }
  }
  return { links };
});
