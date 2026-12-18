<template>
  <div class="bio-block" :data-type="block.type">
    <!-- heading -->
    <component
      v-if="block.type === 'heading'"
      :is="headingTag"
      class="bio-heading"
    >
      {{ block.settings?.text ?? '' }}
    </component>

    <!-- paragraph -->
    <p v-else-if="block.type === 'paragraph'" class="bio-paragraph" v-html="block.settings?.text ?? ''" />

    <!-- avatar -->
    <img
      v-else-if="block.type === 'avatar'"
      class="bio-avatar"
      :src="imgUrl(block.settings?.image, 'avatar')"
      :alt="block.settings?.name ?? ''"
    />

    <!-- image -->
    <img
      v-else-if="block.type === 'image'"
      class="bio-image"
      :src="imgUrl(block.settings?.image, 'main')"
      :alt="block.settings?.alt ?? ''"
    />

    <!-- link / big_link -->
    <a
      v-else-if="(block.type === 'link' || block.type === 'big_link') && linkHref(block)"
      class="bio-link"
      :class="block.type === 'big_link' ? 'bio-link--big' : ''"
      :href="linkHref(block)"
      :target="block.settings?.open_in_new_tab ? '_blank' : undefined"
      :rel="block.settings?.open_in_new_tab ? 'noopener noreferrer' : undefined"
      :style="linkStyle(block)"
    >
      <span class="bio-link__icon-shell" aria-hidden="true"><SocialAppIcon :label="block.settings?.name ?? block.settings?.text ?? block.settings?.title" :url="linkHref(block)" :image="imgUrl(block.settings?.image, 'thumbnail')" /></span>
      <span>{{ block.settings?.name ?? block.settings?.text ?? block.settings?.title ?? '' }}</span>
    </a>

    <div
      v-else-if="block.type === 'link' || block.type === 'big_link'"
      class="bio-link bio-link--disabled"
      :class="block.type === 'big_link' ? 'bio-link--big' : ''"
      :style="linkStyle(block)"
    >
      <span class="bio-link__icon-shell" aria-hidden="true"><SocialAppIcon :label="block.settings?.name ?? block.settings?.text ?? block.settings?.title" :url="linkHref(block)" :image="imgUrl(block.settings?.image, 'thumbnail')" /></span>
      <span>{{ block.settings?.name ?? block.settings?.text ?? block.settings?.title ?? '' }}</span>
    </div>

    <!-- divider -->
    <hr v-else-if="block.type === 'divider'" class="bio-divider" />

    <!-- socials -->
    <div v-else-if="block.type === 'socials'" class="bio-socials">
      <a
        v-for="(s, i) in socialList"
        :key="i"
        class="bio-social"
        :href="s.url"
        target="_blank"
        rel="noopener"
      >
        <span class="bio-social__icon" aria-hidden="true"><SocialAppIcon :label="s.label" :url="s.url" /></span>
        <span>{{ s.label }}</span>
      </a>
    </div>

    <!-- video -->
    <div v-else-if="block.type === 'video'" class="bio-video">
      <video v-if="block.settings?.url" controls :src="block.settings.url" class="bio-video__el" />
    </div>

    <!-- youtube -->
    <div v-else-if="block.type === 'youtube'" class="bio-youtube">
      <iframe
        v-if="embedUrl(block.settings?.url)"
        :src="embedUrl(block.settings.url)"
        class="bio-youtube__frame"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
      />
    </div>

    <!-- image grid -->
    <div v-else-if="block.type === 'image_grid'" class="bio-grid">
      <img v-for="(img, i) in gridImages" :key="i" :src="imgUrl(img, 'main')" class="bio-grid__img" />
    </div>

    <!-- image slider -->
    <div v-else-if="block.type === 'image_slider'" class="bio-slider">
      <img v-for="(img, i) in gridImages" :key="i" :src="imgUrl(img, 'main')" class="bio-slider__img" />
    </div>

    <!-- product -->
    <div v-else-if="block.type === 'product'" class="bio-product">
      <img v-if="imgUrl(block.settings?.image, 'main')" :src="imgUrl(block.settings.image, 'main')" class="bio-product__img" />
      <div class="bio-product__body">
        <h3>{{ block.settings?.title }}</h3>
        <p v-if="block.settings?.price" class="bio-product__price">{{ block.settings.price }}</p>
        <a v-if="block.settings?.url || block.location_url" class="bio-link" :href="block.settings?.url || block.location_url" target="_blank" rel="noopener">
          {{ block.settings?.button ?? 'View' }}
        </a>
      </div>
    </div>

    <!-- service -->
    <div v-else-if="block.type === 'service'" class="bio-service">
      <h3>{{ block.settings?.title }}</h3>
      <p v-if="block.settings?.description">{{ block.settings.description }}</p>
      <a v-if="block.settings?.url || block.location_url" class="bio-link" :href="block.settings?.url || block.location_url" target="_blank" rel="noopener">
        {{ block.settings?.button ?? 'View' }}
      </a>
    </div>

    <!-- cta -->
    <a
      v-else-if="block.type === 'cta'"
      class="bio-cta"
      :href="block.settings?.url || block.location_url"
      target="_blank"
      rel="noopener"
    >
      {{ block.settings?.text ?? 'Click here' }}
    </a>

    <!-- review -->
    <div v-else-if="block.type === 'review'" class="bio-review">
      <p v-if="block.settings?.text">{{ block.settings.text }}</p>
      <p v-if="block.settings?.rating" class="bio-review__rating">
        {{ '★'.repeat(Number(block.settings.rating) || 0) }}
      </p>
    </div>

    <!-- email collector -->
    <div v-else-if="block.type === 'email_collector'" class="bio-collector">
      <p v-if="block.settings?.text">{{ block.settings.text }}</p>
      <form class="bio-collector__form" @submit.prevent>
        <input type="email" :placeholder="block.settings?.placeholder ?? 'Email'" />
        <button type="submit">{{ block.settings?.button ?? 'Subscribe' }}</button>
      </form>
    </div>

    <!-- phone collector -->
    <div v-else-if="block.type === 'phone_collector'" class="bio-collector">
      <p v-if="block.settings?.text">{{ block.settings.text }}</p>
      <form class="bio-collector__form" @submit.prevent>
        <input type="tel" :placeholder="block.settings?.placeholder ?? 'Phone'" />
        <button type="submit">{{ block.settings?.button ?? 'Submit' }}</button>
      </form>
    </div>

    <!-- file -->
    <a
      v-else-if="block.type === 'file'"
      class="bio-link"
      :href="block.location_url || block.settings?.file"
      target="_blank"
      rel="noopener"
    >
      {{ block.settings?.text ?? 'Download file' }}
    </a>

    <!-- pdf document -->
    <a
      v-else-if="block.type === 'pdf_document'"
      class="bio-link"
      :href="block.location_url || block.settings?.file"
      target="_blank"
      rel="noopener"
    >
      {{ block.settings?.text ?? 'View PDF' }}
    </a>

    <!-- countdown -->
    <div v-else-if="block.type === 'countdown'" class="bio-countdown">
      <p v-if="block.settings?.text">{{ block.settings.text }}</p>
      <p v-if="block.settings?.date">{{ block.settings.date }}</p>
    </div>

    <!-- external item -->
    <a
      v-else-if="block.type === 'external_item'"
      class="bio-link"
      :href="block.settings?.url || block.location_url"
      target="_blank"
      rel="noopener"
    >
      {{ block.settings?.title ?? block.settings?.text ?? 'Open' }}
    </a>

    <!-- vcard -->
    <a
      v-else-if="block.type === 'vcard'"
      class="bio-link"
      :href="block.location_url || block.settings?.file"
      target="_blank"
      rel="noopener"
    >
      {{ block.settings?.text ?? 'Download contact' }}
    </a>

    <!-- fallback -->
    <div v-else class="bio-fallback">
      <span class="bio-fallback__type">{{ block.type }}</span>
      <pre v-if="settingsJson" class="bio-fallback__json">{{ settingsJson }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ block: any }>();
const { assetUrl } = useRawabetAssets();

const headingTag = computed(() => {
  const t = props.block?.settings?.heading_type;
  return t === "h2" ? "h2" : t === "h3" ? "h3" : "h1";
});

const imgUrl = (v: any, kind: 'avatar' | 'thumbnail' | 'main' = 'main'): string | null => assetUrl(v, kind);

const linkHref = (block: any): string | undefined => {
  const value = block?.location_url ?? block?.settings?.url ?? block?.settings?.href;
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
};

const linkStyle = (block: any) => ({
  backgroundColor: block?.settings?.background_color || undefined,
  color: block?.settings?.text_color || undefined,
});

const gridImages = computed(() => {
  const s = props.block?.settings ?? {};
  return Array.isArray(s.images) ? s.images : s.image ? [s.image] : [];
});

const socialList = computed(() => {
  const s = props.block?.settings ?? {};
  const out: { label: string; url: string }[] = [];
  for (const [k, v] of Object.entries(s)) {
    if (typeof v === "string" && /^https?:\/\//.test(v)) {
      out.push({ label: k, url: v });
    }
  }
  return out;
});

const embedUrl = (v: any): string | null => {
  if (!v) return null;
  const s = String(v);
  const m = s.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (m) return `https://www.youtube.com/embed/${m[1]}`;
  return s;
};

const settingsJson = computed(() => {
  try {
    return JSON.stringify(props.block?.settings ?? {}, null, 2);
  } catch {
    return null;
  }
});
</script>

<style scoped>
.bio-block {
  margin: 0.8rem 0;
  animation: bio-enter 420ms both;
}
.bio-heading {
  margin: 0.55rem 0;
  font-size: clamp(1.3rem, 5vw, 1.8rem);
  font-weight: 750;
  line-height: 1.25;
  text-wrap: balance;
}
.bio-paragraph {
  margin: 0.65rem 0;
  font-size: 1rem;
  line-height: 1.9;
  opacity: 0.92;
}
.bio-avatar {
  display: block;
  width: 112px;
  height: 112px;
  margin: 0 auto;
  border: 3px solid rgba(255, 255, 255, 0.8);
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 16px 38px rgba(0, 0, 0, 0.24), 0 0 0 7px rgba(255, 255, 255, 0.09);
}
.bio-image {
  display: block;
  max-width: 100%;
  margin: 0.8rem auto;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 20px;
  object-fit: cover;
  box-shadow: 0 16px 38px rgba(0, 0, 0, 0.2);
}
.bio-link {
  position: relative;
  display: flex;
  min-height: 58px;
  align-items: center;
  justify-content: center;
  padding: 0.9rem 1.2rem;
  margin: 0.7rem 0;
  border: 1px solid rgba(255, 255, 255, 0.56);
  border-radius: 17px;
  background: rgba(255, 255, 255, 0.94);
  color: #171719;
  text-align: center;
  text-decoration: none;
  font-weight: 700;
  line-height: 1.45;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.14);
  transition: transform 170ms ease, box-shadow 170ms ease, background 170ms ease;
  -webkit-tap-highlight-color: transparent;
}
.bio-link:hover {
  transform: translateY(-2px);
  background: #fff;
  box-shadow: 0 15px 32px rgba(0, 0, 0, 0.2);
}
.bio-link:focus-visible,
.bio-social:focus-visible,
.bio-cta:focus-visible {
  outline: 3px solid rgba(255, 168, 113, 0.9);
  outline-offset: 3px;
}
.bio-link__icon-shell {
  position: absolute;
  inset-inline-start: 0.9rem;
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.16);
  color: inherit;
  backdrop-filter: blur(8px);
}
.bio-link__icon-shell :deep(svg) { display: block; }
.bio-link--disabled {
  cursor: default;
}
.bio-link--big {
  min-height: 68px;
  padding: 1.05rem 1.35rem;
  border-radius: 19px;
  font-size: 1.08rem;
}
.bio-divider {
  width: 100%;
  border: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.32);
  margin: 1.4rem 0;
}
.bio-socials {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  justify-content: center;
  margin: 1rem 0;
}
.bio-social {
  display: inline-flex;
  min-height: 42px;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 0.9rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  color: inherit;
  text-decoration: none;
  font-size: 0.88rem;
  font-weight: 600;
  backdrop-filter: blur(12px);
  transition: background 160ms ease, transform 160ms ease;
}
.bio-social:hover {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.2);
}
.bio-social__icon { display: inline-flex; align-items: center; justify-content: center; opacity: 0.94; }
.bio-social__icon :deep(svg) { display: block; }
.bio-video,
.bio-youtube {
  overflow: hidden;
  margin: 0.9rem 0;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  background: rgba(0, 0, 0, 0.18);
  box-shadow: 0 16px 38px rgba(0, 0, 0, 0.18);
}
.bio-video__el,
.bio-youtube__frame {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  border: 0;
}
.bio-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}
.bio-grid__img,
.bio-slider__img {
  display: block;
  width: 100%;
  max-height: 340px;
  border-radius: 16px;
  object-fit: cover;
}
.bio-slider {
  display: flex;
  gap: 0.7rem;
  overflow-x: auto;
  padding: 0.2rem 0 0.75rem;
  scroll-snap-type: x mandatory;
}
.bio-slider__img {
  flex: 0 0 min(82%, 340px);
  scroll-snap-align: center;
}
.bio-product,
.bio-service,
.bio-review,
.bio-collector,
.bio-countdown {
  padding: 1.1rem;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 19px;
  margin: 0.8rem 0;
  background: rgba(255, 255, 255, 0.11);
  color: inherit;
  backdrop-filter: blur(14px);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.12);
}
.bio-product h3,
.bio-service h3 {
  margin: 0 0 0.45rem;
  font-size: 1.12rem;
}
.bio-product p,
.bio-service p,
.bio-review p,
.bio-collector p,
.bio-countdown p {
  margin: 0.45rem 0;
  line-height: 1.75;
}
.bio-product__img {
  display: block;
  width: 100%;
  max-height: 240px;
  margin-bottom: 0.9rem;
  border-radius: 14px;
  object-fit: cover;
}
.bio-product__price,
.bio-review__rating {
  color: #ffd38b;
  font-weight: 700;
}
.bio-cta {
  display: flex;
  min-height: 58px;
  align-items: center;
  justify-content: center;
  padding: 0.9rem 1.2rem;
  border: 1px solid rgba(255, 200, 147, 0.7);
  border-radius: 17px;
  margin: 0.8rem 0;
  background: linear-gradient(135deg, #ffad72, #ff754c);
  color: #1e1815;
  text-align: center;
  text-decoration: none;
  font-weight: 750;
  box-shadow: 0 12px 26px rgba(231, 104, 63, 0.24);
  transition: transform 160ms ease, box-shadow 160ms ease;
}
.bio-cta:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 32px rgba(231, 104, 63, 0.3);
}
.bio-collector__form {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.55rem;
  margin-top: 0.8rem;
}
.bio-collector__form input,
.bio-collector__form button {
  min-height: 46px;
  padding: 0.65rem 0.8rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  font: inherit;
}
.bio-collector__form input {
  min-width: 0;
  background: rgba(255, 255, 255, 0.93);
  color: #171719;
}
.bio-collector__form button {
  border-color: transparent;
  background: #ff8958;
  color: #201714;
  font-weight: 700;
  cursor: pointer;
}
.bio-fallback {
  padding: 1rem;
  border: 1px dashed rgba(255, 255, 255, 0.35);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.08);
}
.bio-fallback__json {
  overflow: auto;
  max-height: 280px;
  font-size: 0.75rem;
}
@keyframes bio-enter {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
@media (max-width: 480px) {
  .bio-page { padding-inline: 0.85rem; }
  .bio-block { margin-block: 0.65rem; }
  .bio-link { min-height: 54px; padding-inline: 1rem; }
  .bio-grid { gap: 0.45rem; }
}
@media (prefers-reduced-motion: reduce) {
  .bio-block { animation: none; }
  .bio-link, .bio-social, .bio-cta { transition: none; }
}
</style>
