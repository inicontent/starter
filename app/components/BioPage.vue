<template>
  <div class="bio-page" :style="pageStyle">
    <div class="bio-page__inner" :style="{ maxWidth: width }">
      <div v-if="brandingText && link?.settings?.display_branding !== false" class="bio-branding">
        {{ brandingText }}
      </div>

      <div v-if="blocks.length === 0" class="bio-empty">
        {{ locale === 'ar' ? 'لا توجد كتل' : 'No blocks' }}
      </div>

      <BioBlock v-for="b in blocks" :key="b.id" :block="b" />

      <footer v-if="link?.settings?.display_branding !== false" class="bio-footer">
        <a href="https://rawa.bet" target="_blank" rel="noopener" class="bio-footer__link">
          {{ locale === 'ar' ? 'مدعوم من rawa.bet' : 'Powered by rawa.bet' }}
        </a>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ link: any; blocks: any[]; locale?: string }>();
const locale = computed(() => props.locale ?? "ar");

const brandingText = computed(() => {
  const value = props.link?.settings?.branding;
  if (!value) return '';
  if (typeof value === 'object') return value.name ?? value.title ?? value.text ?? '';
  if (typeof value !== 'string') return String(value);
  try {
    const parsed = JSON.parse(value);
    if (parsed && typeof parsed === 'object') return parsed.name ?? parsed.title ?? parsed.text ?? '';
  } catch { /* Branding is already plain text. */ }
  return value;
});

const pageStyle = computed(() => {
  const s = props.link?.settings ?? {};
  const bgType = s.background_type || "color";
  const c1 = s.background_color_one || s.background || "#0f172a";
  const c2 = s.background_color_two || c1;
  const bg =
    bgType === "gradient"
      ? `linear-gradient(135deg, ${c1}, ${c2})`
      : c1;
  return {
    background: bg,
    color: s.text_color || "#fff",
    fontFamily: s.font || "inherit",
    fontSize: s.font_size ? `${s.font_size}px` : "16px",
  };
});

const width = computed(() => {
  const w = props.link?.settings?.width;
  const n = Number(w);
  if (!w || !Number.isFinite(n)) return "480px";
  // source stores a coarse scale (8 -> ~480px); clamp to a sane bio-page width
  const px = Math.min(900, Math.max(320, n * 60));
  return `${px}px`;
});
</script>

<style scoped>
.bio-page {
  min-height: 100vh;
  padding: clamp(2.25rem, 8vh, 5rem) 1rem 2rem;
  box-sizing: border-box;
  font-family: "Cairo Variable", sans-serif;
  line-height: 1.65;
}
.bio-page__inner {
  width: 100%;
  margin: 0 auto;
}
.bio-branding {
  width: fit-content;
  max-width: 100%;
  margin: 0 auto 1.5rem;
  padding: 0.55rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  color: inherit;
  text-align: center;
  font-size: 0.9rem;
  font-weight: 600;
  backdrop-filter: blur(12px);
}
.bio-empty {
  padding: 2.25rem 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.08);
  color: inherit;
  text-align: center;
  opacity: 0.8;
}
.bio-footer {
  margin-top: 2.5rem;
  color: inherit;
  text-align: center;
  opacity: 0.72;
  font-size: 0.78rem;
}
.bio-footer__link {
  display: inline-flex;
  align-items: center;
  padding: 0.45rem 0.85rem;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  color: inherit;
  text-decoration: none;
  transition: opacity 160ms ease, transform 160ms ease;
}
.bio-footer__link:hover {
  opacity: 1;
  transform: translateY(-2px);
}
</style>
