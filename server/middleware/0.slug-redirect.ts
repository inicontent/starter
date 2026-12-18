import Inison from "inison";

const API_BASE = "https://eu.api.inicontent.com";
const DB = "rawabet";

const RESERVED = new Set([
  "admin", "login", "auth", "api", "_nuxt", "favicon.ico", "robots.txt",
  "sitemap.xml", "sw.js", "index.html",
]);

function escapeHtml(s: any): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function imgUrl(v: any): string | null {
  if (!v) return null;
  if (typeof v === "string") return v;
  if (typeof v === "object") return v.publicURL ?? v.url ?? v.src ?? null;
  return null;
}

async function fetchJson(path: string): Promise<any> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { Accept: "application/json", "User-Agent": "rawabet-server/1.0" },
    });
    if (!res.ok) {
      console.error("fetchJson non-ok", res.status, path);
      return null;
    }
    return await res.json();
  } catch (e: any) {
    console.error("fetchJson error", path, e?.message, e?.cause?.code);
    return null;
  }
}

async function fetchLink(slug: string) {
  const where = Inison.stringify({ url: slug });
  const opts = Inison.stringify({ page: 1, perPage: 1 });
  const data = await fetchJson(`/${DB}/links?options=${encodeURIComponent(opts)}&where=${encodeURIComponent(where)}`);
  return data?.result?.[0] ?? null;
}

async function fetchLinkByLegacyId(id: number) {
  const where = Inison.stringify({ legacy_id: id });
  const opts = Inison.stringify({ page: 1, perPage: 1 });
  const data = await fetchJson(`/${DB}/links?options=${encodeURIComponent(opts)}&where=${encodeURIComponent(where)}`);
  return data?.result?.[0] ?? null;
}

async function fetchBlocks(linkId: any) {
  const where = Inison.stringify({ link: linkId });
  const opts = Inison.stringify({ page: 1, perPage: -1 });
  const data = await fetchJson(`/${DB}/link_blocks?options=${encodeURIComponent(opts)}&where=${encodeURIComponent(where)}`);
  const rows = data?.result ?? [];
  return (Array.isArray(rows) ? rows : []).sort((a: any, b: any) => (a?.order ?? 0) - (b?.order ?? 0));
}

async function fetchContentPage(slug: string) {
  const where = Inison.stringify({ slug });
  const opts = Inison.stringify({ page: 1, perPage: 1 });
  const data = await fetchJson(`/${DB}/content_pages?options=${encodeURIComponent(opts)}&where=${encodeURIComponent(where)}`);
  return data?.result?.[0] ?? null;
}

function renderBlock(block: any): string {
  const s = block?.settings ?? {};
  const t = block?.type;
  switch (t) {
    case "heading": {
      const tag = s.heading_type === "h2" ? "h2" : s.heading_type === "h3" ? "h3" : "h1";
      return `<${tag} class="bio-heading">${escapeHtml(s.text ?? "")}</${tag}>`;
    }
    case "paragraph":
      return `<p class="bio-paragraph">${s.text ?? ""}</p>`;
    case "avatar": {
      const src = imgUrl(s.image);
      return src ? `<img class="bio-avatar" src="${escapeHtml(src)}" alt="${escapeHtml(s.name)}" />` : "";
    }
    case "image": {
      const src = imgUrl(s.image);
      return src ? `<img class="bio-image" src="${escapeHtml(src)}" alt="${escapeHtml(s.alt)}" />` : "";
    }
    case "link":
    case "big_link": {
      const href = block.location_url || s.url;
      const cls = t === "big_link" ? "bio-link bio-link--big" : "bio-link";
      return `<a class="${cls}" href="${escapeHtml(href)}" target="_blank" rel="noopener">${escapeHtml(s.text ?? s.title ?? href)}</a>`;
    }
    case "divider":
      return `<hr class="bio-divider" />`;
    case "socials": {
      const links = Object.entries(s)
        .filter(([, v]) => typeof v === "string" && /^https?:\/\//.test(v as string))
        .map(([k, v]) => `<a class="bio-social" href="${escapeHtml(v)}" target="_blank" rel="noopener">${escapeHtml(k)}</a>`)
        .join("");
      return `<div class="bio-socials">${links}</div>`;
    }
    case "video": {
      const src = s.url;
      return src ? `<video controls src="${escapeHtml(src)}" class="bio-video__el"></video>` : "";
    }
    case "youtube": {
      const v = s.url;
      const m = v ? String(v).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/) : null;
      const src = m ? `https://www.youtube.com/embed/${m[1]}` : v;
      return src ? `<iframe src="${escapeHtml(src)}" class="bio-youtube__frame" frameborder="0" allowfullscreen></iframe>` : "";
    }
    case "image_grid":
    case "image_slider": {
      const imgs = Array.isArray(s.images) ? s.images : s.image ? [s.image] : [];
      const cls = t === "image_slider" ? "bio-slider" : "bio-grid";
      const imgCls = t === "image_slider" ? "bio-slider__img" : "bio-grid__img";
      return `<div class="${cls}">${imgs.map((i: any) => `<img class="${imgCls}" src="${escapeHtml(imgUrl(i))}" />`).join("")}</div>`;
    }
    case "product":
    case "service": {
      const img = imgUrl(s.image);
      return `<div class="bio-product">
        ${img ? `<img class="bio-product__img" src="${escapeHtml(img)}" />` : ""}
        <div class="bio-product__body">
          <h3>${escapeHtml(s.title)}</h3>
          ${s.price ? `<p class="bio-product__price">${escapeHtml(s.price)}</p>` : ""}
          ${(s.url || block.location_url) ? `<a class="bio-link" href="${escapeHtml(s.url || block.location_url)}" target="_blank" rel="noopener">${escapeHtml(s.button ?? "View")}</a>` : ""}
        </div>
      </div>`;
    }
    case "cta":
      return `<a class="bio-cta" href="${escapeHtml(s.url || block.location_url)}" target="_blank" rel="noopener">${escapeHtml(s.text ?? "Click here")}</a>`;
    case "review":
      return `<div class="bio-review"><p>${escapeHtml(s.text ?? "")}</p>${s.rating ? `<p class="bio-review__rating">${"★".repeat(Number(s.rating) || 0)}</p>` : ""}</div>`;
    case "file":
    case "pdf_document":
    case "vcard":
      return `<a class="bio-link" href="${escapeHtml(block.location_url || s.file || s.url)}" target="_blank" rel="noopener">${escapeHtml(s.text ?? "Download")}</a>`;
    case "countdown":
      return `<div class="bio-countdown">${s.text ? `<p>${escapeHtml(s.text)}</p>` : ""}${s.date ? `<p>${escapeHtml(s.date)}</p>` : ""}</div>`;
    case "external_item":
      return `<a class="bio-link" href="${escapeHtml(s.url || block.location_url)}" target="_blank" rel="noopener">${escapeHtml(s.title ?? s.text ?? "Open")}</a>`;
    case "email_collector":
    case "phone_collector": {
      const type = t === "email_collector" ? "email" : "tel";
      const ph = s.placeholder ?? (t === "email_collector" ? "Email" : "Phone");
      return `<div class="bio-collector">${s.text ? `<p>${escapeHtml(s.text)}</p>` : ""}<form class="bio-collector__form"><input type="${type}" placeholder="${escapeHtml(ph)}" /><button type="submit">${escapeHtml(s.button ?? "Submit")}</button></form></div>`;
    }
    default:
      return `<div class="bio-fallback"><span class="bio-fallback__type">${escapeHtml(t)}</span></div>`;
  }
}

function renderBioPage(link: any, blocks: any[]): string {
  const s = link?.settings ?? {};
  const bgType = s.background_type || "color";
  const c1 = s.background_color_one || s.background || "#0f172a";
  const c2 = s.background_color_two || c1;
  const bg = bgType === "gradient" ? `linear-gradient(135deg, ${c1}, ${c2})` : c1;
  const textColor = s.text_color || "#fff";
  const font = s.font || "inherit";
  const width = (() => {
    const n = Number(s.width);
    if (!Number.isFinite(n)) return "480px";
    return `${Math.min(900, Math.max(320, n * 60))}px`;
  })();

  const blocksHtml = blocks.map(renderBlock).join("\n");

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(s.seo?.title || link.url || "rawa.bet")}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: ${escapeHtml(font)}, system-ui, sans-serif; background: ${escapeHtml(bg)}; color: ${escapeHtml(textColor)}; }
  .bio-page { min-height: 100vh; padding: 2rem 1rem; }
  .bio-page__inner { max-width: ${width}; margin: 0 auto; }
  .bio-branding { text-align: center; opacity: 0.8; margin-bottom: 1rem; }
  .bio-heading { margin: 0.5rem 0; font-weight: 700; }
  .bio-paragraph { margin: 0.5rem 0; line-height: 1.6; }
  .bio-avatar { width: 96px; height: 96px; border-radius: 50%; object-fit: cover; display: block; margin: 0 auto; }
  .bio-image { max-width: 100%; border-radius: 8px; display: block; margin: 0.5rem auto; }
  .bio-link { display: block; padding: 0.75rem 1rem; margin: 0.5rem 0; background: #fff; color: #111; border-radius: 8px; text-decoration: none; text-align: center; font-weight: 600; }
  .bio-link--big { padding: 1rem 1.25rem; font-size: 1.1rem; }
  .bio-divider { border: none; border-top: 1px solid rgba(255,255,255,0.2); margin: 1rem 0; }
  .bio-socials { display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: center; }
  .bio-social { padding: 0.4rem 0.8rem; background: rgba(255,255,255,0.1); border-radius: 6px; text-decoration: none; color: inherit; }
  .bio-video__el { max-width: 100%; border-radius: 8px; }
  .bio-youtube__frame { width: 100%; aspect-ratio: 16/9; border: 0; border-radius: 8px; }
  .bio-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(90px, 1fr)); gap: 0.5rem; }
  .bio-grid__img { width: 100%; border-radius: 6px; }
  .bio-slider { display: flex; gap: 0.5rem; overflow-x: auto; }
  .bio-slider__img { height: 120px; border-radius: 6px; }
  .bio-product, .bio-service { background: rgba(255,255,255,0.08); padding: 0.75rem; border-radius: 8px; }
  .bio-product__img { width: 100%; border-radius: 6px; margin-bottom: 0.5rem; }
  .bio-product__price { font-weight: 700; margin: 0.25rem 0; }
  .bio-cta { display: block; padding: 0.9rem; background: #f97316; color: #fff; border-radius: 8px; text-align: center; font-weight: 700; text-decoration: none; }
  .bio-review { padding: 0.75rem; background: rgba(255,255,255,0.08); border-radius: 8px; }
  .bio-review__rating { color: #fbbf24; }
  .bio-collector { padding: 0.75rem; background: rgba(255,255,255,0.08); border-radius: 8px; }
  .bio-collector__form { display: flex; gap: 0.5rem; margin-top: 0.5rem; }
  .bio-collector__form input { flex: 1; padding: 0.5rem; border-radius: 6px; border: 1px solid rgba(255,255,255,0.2); background: transparent; color: inherit; }
  .bio-collector__form button { padding: 0.5rem 1rem; border-radius: 6px; background: #f97316; color: #fff; border: none; }
  .bio-countdown { padding: 0.75rem; background: rgba(255,255,255,0.08); border-radius: 8px; }
  .bio-fallback { padding: 0.75rem; background: rgba(255,255,255,0.05); border-radius: 8px; }
  .bio-fallback__type { font-weight: 700; opacity: 0.7; }
  .bio-footer { text-align: center; margin-top: 2rem; opacity: 0.5; font-size: 0.8rem; }
  .bio-footer a { color: inherit; text-decoration: none; }
  .bio-empty { text-align: center; opacity: 0.6; padding: 2rem; }
</style>
</head>
<body>
  <div class="bio-page">
    <div class="bio-page__inner">
      ${s.branding && s.display_branding !== false ? `<div class="bio-branding">${escapeHtml(s.branding)}</div>` : ""}
      ${blocksHtml || `<div class="bio-empty">${"No blocks"}</div>`}
      ${s.display_branding !== false ? `<footer class="bio-footer"><a href="https://rawa.bet">Powered by rawa.bet</a></footer>` : ""}
    </div>
  </div>
</body>
</html>`;
}

function renderContentPage(page: any): string {
  return `<!DOCTYPE html>
<html lang="${page?.language === "arabic" ? "ar" : "en"}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(page?.title ?? "")}</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 720px; margin: 2rem auto; padding: 0 1rem; line-height: 1.7; }
  img { max-width: 100%; }
</style>
</head>
<body>
  <h1>${escapeHtml(page?.title ?? "")}</h1>
  <div>${page?.content ?? ""}</div>
</body>
</html>`;
}

export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname || "/";
  const segs = path.split("/").filter(Boolean);
  // Only handle single-segment, non-reserved paths.
  if (segs.length !== 1) return;
  const slug = decodeURIComponent(segs[0]);
  if (RESERVED.has(slug)) return;

  let link: any = null;
  if (/^\d+$/.test(slug)) {
    link = await fetchLinkByLegacyId(Number(slug));
  } else {
    link = await fetchLink(slug);
  }

  if (link) {
    // Render bio pages through the Rawabet Vue page so legacy media and missing
    // migrated destinations use the shared frontend normalizers.
    if (link.type === "biolink") return;
    if (link.type !== "biolink" && link.location_url) {
      return sendRedirect(event, link.location_url, 302);
    }
    const blocks = link.type === "biolink" ? await fetchBlocks(link.id) : [];
    const html = renderBioPage(link, blocks);
    setResponseHeader(event, "Content-Type", "text/html; charset=utf-8");
    return html;
  }

  const cp = await fetchContentPage(slug);
  if (cp) {
    const html = renderContentPage(cp);
    setResponseHeader(event, "Content-Type", "text/html; charset=utf-8");
    return html;
  }

  // not found -> fall through to Vue app (which shows 404)
  return;
});
