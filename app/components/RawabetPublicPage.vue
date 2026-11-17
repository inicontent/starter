<template>
  <main class="public-page" :lang="locale" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <BioPage v-if="data?.link" :link="data.link" :blocks="data.blocks" :locale="locale" />
    <BlockS v-else-if="data?.page?.content" v-model="data.page.content" />
    <section v-else-if="pending" class="public-state" role="status">{{ locale === 'ar' ? 'جارٍ تحميل الصفحة…' : 'Loading page…' }}</section>
    <section v-else class="public-state" role="alert">{{ locale === 'ar' ? 'تعذر العثور على هذه الصفحة.' : 'This page could not be found.' }}</section>
  </main>
</template>

<script setup lang="ts">
const props = defineProps<{ slug: string }>();
const localeCookie = useScopedCookie<LanguagesType>('language', 'rawabet');
const locale = computed(() => localeCookie.value || 'ar');
const { fetchLink, fetchBlocks, fetchPage } = useRawabet();
const { brandIcon } = useRawabetAssets();

const { data, pending, error } = await useAsyncData('rawabet-public-' + props.slug, async () => {
  const link = await fetchLink(props.slug);
  if (link && link.is_enabled !== false) {
    const blocks = (await fetchBlocks(link.id)).filter((block: any) => block.is_enabled !== false);
    const needsLegacyTargets = blocks.some((block: any) =>
      (block.type === 'link' || block.type === 'big_link') &&
      !(block.location_url || block.settings?.url || block.settings?.href),
    );

    if (needsLegacyTargets) {
      try {
        const legacy: any = await $fetch('/api/rawabet/legacy-biolink/' + encodeURIComponent(props.slug));
        const byLabel = new Map<string, string>();
        for (const item of legacy?.links ?? []) {
          const key = normalizeLabel(item.label);
          if (key && !byLabel.has(key)) byLabel.set(key, item.href);
        }
        for (const block of blocks) {
          if (block.type !== 'link' && block.type !== 'big_link') continue;
          if (block.location_url || block.settings?.url || block.settings?.href) continue;
          const label = block.settings?.name || block.settings?.title || block.settings?.text;
          const destination = byLabel.get(normalizeLabel(label));
          if (destination) block.location_url = destination;
        }
      } catch {
        // Still show the migrated content when the old source cannot be reached.
      }
    }
    return { link, blocks, page: null };
  }

  const page = await fetchPage(props.slug);
  return page?.content ? { link: null, blocks: [], page } : null;
});

function normalizeLabel(value: unknown) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().toLocaleLowerCase();
}

if (error.value) throw createError({ statusCode: 502, statusMessage: 'Could not load page' });
if (!data.value) throw createError({ statusCode: 404, statusMessage: 'Page not found' });

const title = computed(() => {
  const branding: any = data.value?.link?.settings?.branding;
  if (branding && typeof branding === 'object') return branding.name || branding.title || branding.text || data.value?.link?.url;
  if (typeof branding === 'string') {
    try {
      const parsed = JSON.parse(branding);
      if (parsed && typeof parsed === 'object') return parsed.name || parsed.title || parsed.text || data.value?.link?.url;
    } catch { /* Plain-text branding. */ }
    return branding || data.value?.link?.url;
  }
  return data.value?.page?.seo?.title || data.value?.page?.name || data.value?.link?.url || 'rawa.bet';
});
useHead(() => ({
  title: title.value + ' — rawa.bet',
  link: [{ rel: 'icon', type: 'image/png', href: brandIcon }],
}));
</script>

<style scoped>
.public-page{min-height:100vh}.public-state{display:grid;min-height:100vh;place-items:center;padding:24px;color:#777;font:16px "Cairo Variable",Cairo,system-ui,sans-serif}
</style>
