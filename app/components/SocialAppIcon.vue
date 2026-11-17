<template>
  <Icon v-if="platform === 'whatsapp'" name="tabler:brand-whatsapp" size="23" />
  <Icon v-else-if="platform === 'instagram'" name="tabler:brand-instagram" size="23" />
  <Icon v-else-if="platform === 'snapchat'" name="tabler:brand-snapchat" size="23" />
  <Icon v-else-if="platform === 'tiktok'" name="tabler:brand-tiktok" size="23" />
  <Icon v-else-if="platform === 'maps'" name="tabler:brand-google-maps" size="23" />
  <Icon v-else-if="platform === 'facebook'" name="tabler:brand-facebook" size="23" />
  <Icon v-else-if="platform === 'youtube'" name="tabler:brand-youtube" size="23" />
  <Icon v-else-if="platform === 'telegram'" name="tabler:brand-telegram" size="23" />
  <Icon v-else-if="platform === 'linkedin'" name="tabler:brand-linkedin" size="23" />
  <Icon v-else-if="platform === 'x'" name="tabler:brand-x" size="23" />
  <Icon v-else-if="platform === 'spotify'" name="tabler:brand-spotify" size="23" />
  <Icon v-else-if="platform === 'pinterest'" name="tabler:brand-pinterest" size="23" />
  <Icon v-else-if="platform === 'apple'" name="tabler:brand-apple" size="23" />
  <Icon v-else-if="platform === 'play'" name="tabler:brand-google-play" size="23" />
  <Icon v-else-if="platform === 'email'" name="tabler:mail" size="22" />
  <Icon v-else-if="platform === 'phone'" name="tabler:phone" size="22" />
  <img v-else-if="image" :src="image" class="social-app-icon__image" alt="" />
  <Icon v-else name="tabler:link" size="22" />
</template>

<script setup lang="ts">
const props = defineProps<{ label?: string; url?: string; image?: string | null }>();
const platform = computed(() => {
  const value = `${props.label ?? ''} ${props.url ?? ''}`.toLowerCase();
  if (/whatsapp|wa\.me/.test(value)) return 'whatsapp';
  if (/instagram|instagr\.am/.test(value)) return 'instagram';
  if (/snapchat|snap\.com/.test(value)) return 'snapchat';
  if (/tiktok/.test(value)) return 'tiktok';
  if (/maps\.app|google[^ ]*\.com\/maps|google maps/.test(value)) return 'maps';
  if (/facebook|fb\.com/.test(value)) return 'facebook';
  if (/youtube|youtu\.be/.test(value)) return 'youtube';
  if (/telegram|t\.me/.test(value)) return 'telegram';
  if (/linkedin/.test(value)) return 'linkedin';
  if (/twitter|x\.com/.test(value)) return 'x';
  if (/spotify/.test(value)) return 'spotify';
  if (/pinterest|pin\.it/.test(value)) return 'pinterest';
  if (/app store|itunes|apps\.apple/.test(value)) return 'apple';
  if (/google play|play\.google/.test(value)) return 'play';
  if (/e-?mail|mailto:/.test(value)) return 'email';
  if (/phone|call|tel:/.test(value)) return 'phone';
  return '';
});
</script>

<style scoped>
.social-app-icon__image { width: 22px; height: 22px; object-fit: contain; }
</style>
