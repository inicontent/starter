<template>
  <main class="rawabet-auth-page" :dir="isArabic ? 'rtl' : 'ltr'">
    <div class="rawabet-auth-page__glow rawabet-auth-page__glow--one" aria-hidden="true" />
    <div class="rawabet-auth-page__glow rawabet-auth-page__glow--two" aria-hidden="true" />
    <section class="rawabet-auth-panel">
      <header class="rawabet-auth-intro">
        <img class="rawabet-auth-mark" :src="brandIcon" alt="rawa.bet" />
        <p class="rawabet-auth-eyebrow">{{ isArabic ? "مساحتك في rawa.bet" : "YOUR RAWABET SPACE" }}</p>
        <h1>{{ isArabic ? "مرحباً بعودتك" : "Welcome back" }}</h1>
        <p class="rawabet-auth-subtitle">{{ isArabic ? "سجّل الدخول لمتابعة إدارة روابطك وصفحتك." : "Sign in to manage your links and profile page." }}</p>
      </header>
      <div class="rawabet-auth-form">
        <Auth />
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
const database = useState<Database>("database");
const { brandIcon } = useRawabetAssets();
const language = useScopedCookie<LanguagesType>("language", database.value?.slug);
const isArabic = computed(() => language.value === "ar");
</script>

<style scoped>
.rawabet-auth-page {
  position: relative;
  display: grid;
  min-height: calc(100dvh - 112px);
  place-items: center;
  overflow: hidden;
  padding: clamp(22px, 5vw, 56px) 18px;
  isolation: isolate;
  color-scheme: dark;
  background: radial-gradient(ellipse at 8% 12%, rgba(255, 125, 77, 0.11), transparent 34%),
    radial-gradient(ellipse at 92% 90%, rgba(121, 102, 255, 0.12), transparent 36%),
    #0b0c0f;
}

.rawabet-auth-page__glow {
  position: absolute;
  z-index: -1;
  width: min(54vw, 500px);
  aspect-ratio: 1;
  border-radius: 50%;
  filter: blur(1px);
  pointer-events: none;
}

.rawabet-auth-page__glow--one {
  top: -35%;
  inset-inline-start: -20%;
  background: radial-gradient(circle, rgba(255, 128, 79, 0.13), transparent 68%);
}

.rawabet-auth-page__glow--two {
  right: -19%;
  bottom: -42%;
  background: radial-gradient(circle, rgba(118, 101, 255, 0.15), transparent 68%);
}

.rawabet-auth-panel {
  width: min(100%, 448px);
  padding: clamp(22px, 5vw, 38px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 30px;
  background: rgba(20, 21, 24, 0.88);
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.28), 0 2px 8px rgba(0, 0, 0, 0.14);
  backdrop-filter: blur(20px);
}

.rawabet-auth-intro {
  margin-bottom: 22px;
  text-align: center;
}

.rawabet-auth-mark {
  display: block;
  width: 58px;
  height: 58px;
  object-fit: contain;
  margin: 0 auto 15px;
  border-radius: 16px;
  box-shadow: 0 12px 28px rgba(255, 117, 76, 0.14);
}

.rawabet-auth-eyebrow {
  margin: 0 0 7px;
  color: #ff9a69;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.rawabet-auth-intro h1 {
  margin: 0;
  color: #f7f5f2;
  font-size: clamp(1.65rem, 5vw, 2rem);
  font-weight: 700;
  line-height: 1.35;
}

.rawabet-auth-subtitle {
  max-width: 33ch;
  margin: 9px auto 0;
  color: #a7a7ad;
  font-size: 0.95rem;
  line-height: 1.8;
}

/* The layer's Auth component has multiple roots, so a class on <Auth> never
   reaches its inner card. Wrap it instead and flatten that card into the panel. */
.rawabet-auth-form {
  width: 100%;
}

.rawabet-auth-form :deep(.n-card) {
  width: 100% !important;
  max-width: none !important;
  margin: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}

.rawabet-auth-form :deep(.n-card-content) {
  padding: 0;
}

.rawabet-auth-form :deep(.n-card:hover) {
  box-shadow: none;
}

.rawabet-auth-form :deep(.n-tabs-nav) {
  margin-bottom: 10px;
}

.rawabet-auth-form :deep(.n-tabs-tab) {
  font-weight: 600;
}

.rawabet-auth-form :deep(.n-form-item) {
  margin-bottom: 16px;
}

.rawabet-auth-form :deep(.n-form-item-label__text) {
  color: #dedee2;
  font-weight: 600;
}

.rawabet-auth-form :deep(.n-input) {
  min-height: 49px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.045);
  transition: border-color 160ms ease, box-shadow 160ms ease, background 160ms ease;
}

.rawabet-auth-form :deep(.n-input__input-el),
.rawabet-auth-form :deep(.n-input__textarea-el) {
  color: #f7f5f2 !important;
  -webkit-text-fill-color: #f7f5f2;
  caret-color: #ff8958;
  opacity: 1;
}

.rawabet-auth-form :deep(.n-input__input-el:-webkit-autofill),
.rawabet-auth-form :deep(.n-input__input-el:-webkit-autofill:hover),
.rawabet-auth-form :deep(.n-input__input-el:-webkit-autofill:focus) {
  -webkit-text-fill-color: #f7f5f2;
  box-shadow: 0 0 0 1000px #202126 inset;
  transition: background-color 99999s ease-out;
}

.rawabet-auth-form :deep(.n-input__placeholder) {
  color: rgba(255, 255, 255, 0.62);
  opacity: 1;
}

.rawabet-auth-form :deep(.n-input__icon),
.rawabet-auth-form :deep(.n-input__suffix .n-icon),
.rawabet-auth-form :deep(.n-input__eye) {
  color: rgba(255, 255, 255, 0.58);
}

.rawabet-auth-form :deep(.n-input:hover),
.rawabet-auth-form :deep(.n-input.n-input--focus) {
  border-color: rgba(255, 145, 95, 0.72);
  background: rgba(255, 255, 255, 0.07);
}

.rawabet-auth-form :deep(.n-input.n-input--focus) {
  box-shadow: 0 0 0 3px rgba(255, 145, 95, 0.14);
}

.rawabet-auth-form :deep(.n-button) {
  min-height: 48px;
  border-radius: 14px;
  font-weight: 700;
}

.rawabet-auth-form :deep(.n-button--primary-type) {
  --n-color: #ff8958 !important;
  --n-color-hover: #ffa06f !important;
  --n-color-pressed: #ea7045 !important;
  --n-text-color: #191719 !important;
  --n-text-color-hover: #191719 !important;
  --n-text-color-pressed: #191719 !important;
}

.rawabet-auth-form :deep(.n-button-group) {
  width: 100%;
  gap: 9px;
}

@media (max-width: 480px) {
  .rawabet-auth-page {
    min-height: calc(100dvh - 96px);
    padding-inline: 14px;
  }

  .rawabet-auth-panel {
    border-radius: 24px;
  }
}
</style>
