import Inison from "inison";

export function useRawabet() {
  const config = useRuntimeConfig();
  const apiBase = config.public?.apiBase || "https://eu.api.inicontent.com/";
  const dbSlug = "rawabet";

  const dataUrl = (table: string) => `${apiBase}${dbSlug}/${table}`;

  const fetchList = async (table: string, where?: Record<string, any>, opts?: Record<string, any>) => {
    const params: Record<string, any> = { locale: "ar" };
    params.options = Inison.stringify({ page: 1, perPage: opts?.perPage ?? 100, ...opts });
    if (where) params.where = Inison.stringify(where);
    const res: any = await $fetch(dataUrl(table), { params }).catch(() => null);
    return res?.result ?? [];
  };

  const fetchLink = async (slug: string) => {
    const rows = await fetchList("links", { url: slug }, { perPage: 1 });
    return rows?.[0] ?? null;
  };

  const fetchLinkByLegacyId = async (id: number) => {
    const rows = await fetchList("links", { legacy_id: id }, { perPage: 1 });
    return rows?.[0] ?? null;
  };

  const fetchBlocks = async (linkId: any) => {
    const rows = await fetchList("link_blocks", { link: linkId }, { perPage: -1, sort: { order: 1 } });
    return (rows ?? []).sort((a: any, b: any) => (a?.order ?? 0) - (b?.order ?? 0));
  };

  const fetchContentPage = async (slug: string) => {
    const rows = await fetchList("content_pages", { slug }, { perPage: 1 });
    return rows?.[0] ?? null;
  };

  const fetchPage = async (slug: string) => {
    const rows = await fetchList("pages", { slug }, { perPage: 1 });
    return rows?.[0] ?? null;
  };

  const assetUrl = (v: any): string | null => {
    if (!v) return null;
    if (typeof v === "string") return v;
    if (typeof v === "object") return v.publicURL ?? v.url ?? v.src ?? null;
    return null;
  };

  return { fetchLink, fetchLinkByLegacyId, fetchBlocks, fetchContentPage, fetchPage, assetUrl, dbSlug, apiBase };
}
