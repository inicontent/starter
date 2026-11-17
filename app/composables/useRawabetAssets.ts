const RAWABET_BRAND_LOGO = '/uploads/main/4e8408ac55a6684410d9342356de2791.png';
const RAWABET_BRAND_ICON = '/uploads/main/6d232c19bf76bf5ff1cf8609087558c2.png';

type LegacyAssetKind = 'avatar' | 'thumbnail' | 'main';

export function useRawabetAssets() {
  const config = useRuntimeConfig();
  const base = String(config.public?.rawabetLegacyBase || 'https://rawa.bet').replace(/\/+$/, '');
  const brandLogo = `${base}${RAWABET_BRAND_LOGO}`;
  const brandIcon = `${base}${RAWABET_BRAND_ICON}`;

  function assetUrl(value: any, kind: LegacyAssetKind = 'main'): string | null {
    if (!value) return null;
    const raw = typeof value === 'string'
      ? value
      : value.publicURL ?? value.url ?? value.src ?? value.path ?? value.name ?? null;
    if (!raw || typeof raw !== 'string') return null;
    if (/^(?:https?:|data:|blob:)/i.test(raw)) return raw;
    const path = raw.replace(/^\/+/, '');
    if (path.startsWith('uploads/')) return `${base}/${path}`;
    const folder = kind === 'avatar' ? 'avatars' : kind === 'thumbnail' ? 'block_thumbnail_images' : 'main';
    return `${base}/uploads/${folder}/${encodeURIComponent(path)}`;
  }

  return { base, brandLogo, brandIcon, assetUrl };
}
