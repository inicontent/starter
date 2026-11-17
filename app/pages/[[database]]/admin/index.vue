<template>
  <main class="overview" :dir="isArabic ? 'rtl' : 'ltr'" :lang="locale">
    <div class="overview__shell">
      <section class="welcome">
        <div>
          <p class="eyebrow">{{ t('workspace') }}</p>
          <h1>{{ t('welcome') }}</h1>
          <p class="welcome__copy">{{ t('intro') }}</p>
        </div>
        <div class="welcome__actions">
          <button class="language-toggle" type="button" @click="setLocale(isArabic ? 'en' : 'ar')">
            {{ isArabic ? 'English' : 'العربية' }}
          </button>
          <NuxtLink class="button button--primary" to="/admin/tables/links">
            <span aria-hidden="true">＋</span>{{ t('createLink') }}
          </NuxtLink>
        </div>
      </section>

      <section class="stats" :aria-label="t('summary')">
        <article class="stat-card stat-card--featured">
          <div class="stat-card__top"><span>{{ t('totalClicks') }}</span><span class="stat-icon stat-icon--orange" aria-hidden="true"><Icon name="tabler:chart-bar" size="18" /></span></div>
          <strong>{{ formatNumber(totalClicks) }}</strong>
          <small>{{ t('clicksAcrossLinks') }}</small>
        </article>
        <article class="stat-card">
          <div class="stat-card__top"><span>{{ t('yourLinks') }}</span><span class="stat-icon stat-icon--purple" aria-hidden="true"><Icon name="tabler:link" size="18" /></span></div>
          <strong>{{ formatNumber(links.length) }}</strong>
          <small>{{ formatNumber(bioPages) }} {{ t('bioPages') }} · {{ formatNumber(shortLinks) }} {{ t('shortLinks') }}</small>
        </article>
        <article class="stat-card">
          <div class="stat-card__top"><span>{{ t('activeLinks') }}</span><span class="stat-icon stat-icon--green" aria-hidden="true"><Icon name="tabler:circle-check" size="18" /></span></div>
          <strong>{{ formatNumber(activeLinks) }}</strong>
          <small>{{ t('readyToShare') }}</small>
        </article>
      </section>

      <section class="content-grid">
        <article class="panel popular-panel">
          <div class="panel__heading">
            <div><p class="eyebrow">{{ t('performance') }}</p><h2>{{ t('popularLinks') }}</h2></div>
            <NuxtLink class="text-link" to="/admin/tables/links">{{ t('viewAll') }} <span aria-hidden="true">→</span></NuxtLink>
          </div>

          <div v-if="pending" class="loading-state"><span class="spinner" aria-hidden="true"></span>{{ t('loading') }}</div>
          <div v-else-if="error" class="message message--error" role="alert">
            <span>{{ error }}</span><button type="button" @click="loadLinks">{{ t('tryAgain') }}</button>
          </div>
          <div v-else-if="topLinks.length" class="popular-list">
            <article v-for="(link, index) in topLinks" :key="link.id" class="popular-item">
              <div class="popular-item__rank">{{ String(index + 1).padStart(2, '0') }}</div>
              <div class="popular-item__main">
                <div class="popular-item__title-row">
                  <div class="popular-item__name-wrap">
                    <strong>{{ link.title || link.url || t('untitled') }}</strong>
                    <span class="popular-item__url" dir="ltr">/{{ link.url }}</span>
                  </div>
                  <span class="click-count">{{ formatNumber(link.clicks) }} <small>{{ t('clicks') }}</small></span>
                </div>
                <div class="progress-track"><span :style="{ width: `${clickWidth(link)}%` }"></span></div>
              </div>
              <NuxtLink class="icon-button" :to="`/admin/tables/links/${link.id}/edit`" :aria-label="`${t('edit')} ${link.title || link.url}`"><Icon name="tabler:pencil" size="16" /></NuxtLink>
            </article>
          </div>
          <div v-else class="empty-state">
            <span class="empty-state__icon" aria-hidden="true"><Icon name="tabler:link" size="22" /></span>
            <div><strong>{{ t('noLinksYet') }}</strong><p>{{ t('noLinksHelp') }}</p></div>
            <NuxtLink class="button button--primary" to="/admin/tables/links">{{ t('createFirstLink') }} <span aria-hidden="true">→</span></NuxtLink>
          </div>
        </article>

        <aside class="side-column">
          <article class="profile-card">
            <div class="profile-card__top"><span class="profile-icon" aria-hidden="true"><Icon name="tabler:user-circle" size="23" /></span><span class="live-pill"><i></i>{{ mainBio ? t('published') : t('notCreated') }}</span></div>
            <p class="eyebrow">{{ t('yourBioPage') }}</p>
            <h2>{{ mainBio ? (mainBio.title || mainBio.url) : t('onePageForEverything') }}</h2>
            <p>{{ mainBio ? t('bioReadyText') : t('bioEmptyText') }}</p>
            <div v-if="mainBio" class="profile-url" dir="ltr">
              <span>{{ publicUrl(mainBio) }}</span>
              <button type="button" :aria-label="t('copyPageLink')" @click="copyPublicUrl(mainBio)">{{ copied ? '✓' : '⧉' }}</button>
            </div>
            <NuxtLink class="button button--light" :to="mainBio ? `/admin/tables/links/${mainBio.id}/edit` : '/admin/tables/links'">
              {{ mainBio ? t('editPage') : t('makeYourPage') }} <span aria-hidden="true">→</span>
            </NuxtLink>
          </article>

          <article class="quick-card">
            <p class="eyebrow">{{ t('nextSteps') }}</p>
            <NuxtLink to="/admin/tables/links" class="quick-action"><span class="quick-action__icon"><Icon name="tabler:link" size="18" /></span><span><strong>{{ t('manageLinks') }}</strong><small>{{ t('manageLinksHelp') }}</small></span><span class="quick-arrow">→</span></NuxtLink>
            <NuxtLink to="/admin/analytics" class="quick-action"><span class="quick-action__icon quick-action__icon--muted"><Icon name="tabler:chart-bar" size="18" /></span><span><strong>{{ t('analytics') }}</strong><small>{{ t('performance') }}</small></span><span class="quick-arrow">→</span></NuxtLink>
            <NuxtLink v-if="mainBio" :to="publicUrl(mainBio)" target="_blank" class="quick-action"><span class="quick-action__icon quick-action__icon--muted"><Icon name="tabler:external-link" size="18" /></span><span><strong>{{ t('viewPublicPage') }}</strong><small>{{ t('viewPublicPageHelp') }}</small></span><span class="quick-arrow">→</span></NuxtLink>
            <div v-else class="quick-action quick-action--hint"><span class="quick-action__icon quick-action__icon--muted"><Icon name="tabler:sparkles" size="18" /></span><span><strong>{{ t('shareMore') }}</strong><small>{{ t('shareMoreHelp') }}</small></span></div>
          </article>
        </aside>
      </section>

      <footer class="footer-note"><span class="footer-note__spark">✦</span>{{ t('footerTip') }}</footer>
    </div>
  </main>
</template>

<script setup lang="ts">
import Inison from 'inison';

definePageMeta({ alias: ['/admin'], layout: 'dashboard', middleware: ['database', 'user', 'dashboard', 'global'] });

const config = useRuntimeConfig();
const { locale, isArabic, setLocale } = useRawabetLocale();
const links = ref<any[]>([]);
const pending = ref(true);
const error = ref('');
const copied = ref(false);
const apiBase = config.public?.apiBase || 'https://eu.api.inicontent.com/';
const texts = {
  ar: {
    workspace:'مساحة عملك',welcome:'مرحباً بك في روابط',analytics:'التحليلات',intro:'كل ما تحتاج معرفته عن روابطك وصفحتك، في نظرة واحدة.',createLink:'إنشاء رابط',summary:'ملخص الأداء',totalClicks:'إجمالي النقرات',clicksAcrossLinks:'نقرة على جميع روابطك',yourLinks:'روابطك',bioPages:'صفحات شخصية',shortLinks:'روابط مختصرة',activeLinks:'روابط نشطة',readyToShare:'جاهزة للمشاركة',overviewReady:'لوحة عملك جاهزة — تابع ما يلقى اهتماماً.',startToday:'ابدأ بإنشاء أول رابط لك اليوم.',performance:'الأكثر تفاعلاً',popularLinks:'روابطك الأكثر زيارة',viewAll:'إدارة الروابط',loading:'جارٍ تحميل ملخصك...',tryAgain:'إعادة المحاولة',untitled:'بدون اسم',clicks:'نقرة',edit:'تعديل',published:'منشورة',notCreated:'ابدأ الآن',yourBioPage:'صفحتك الشخصية',onePageForEverything:'كل شيء في صفحة واحدة',bioReadyText:'صفحتك جاهزة للمشاركة. أضف روابطك المهمة وشاركها مع جمهورك.',bioEmptyText:'أنشئ صفحة تجمع أهم روابطك لتشاركها برابط واحد.',copyPageLink:'نسخ رابط الصفحة',editPage:'تعديل الصفحة',makeYourPage:'إنشاء صفحتك',nextSteps:'خطوات سريعة',manageLinks:'إدارة الروابط',manageLinksHelp:'أنشئ أو عدّل روابطك وصفحاتك.',viewPublicPage:'عرض صفحتك',viewPublicPageHelp:'شاهد الصفحة كما يراها الزوار.',shareMore:'اجعل المشاركة أسهل',shareMoreHelp:'صفحة واحدة تجمع كل ما تريد مشاركته.',noLinksYet:'مساحتك جاهزة للانطلاق',noLinksHelp:'أنشئ أول رابط أو صفحة شخصية للبدء.',createFirstLink:'إنشاء أول رابط',loadError:'تعذر تحميل الروابط.',footerTip:'نصيحة: اجمع أهم حساباتك في صفحتك الشخصية ليسهل على الآخرين العثور عليك.'
  },
  en: {
    workspace:'YOUR WORKSPACE',welcome:'Welcome to rawa.bet',analytics:'Analytics',intro:'The essentials about your links and page, all in one clear view.',createLink:'Create a link',summary:'Performance summary',totalClicks:'Total clicks',clicksAcrossLinks:'Clicks across all your links',yourLinks:'Your links',bioPages:'bio pages',shortLinks:'short links',activeLinks:'Active links',readyToShare:'Ready to share',overviewReady:'Your workspace is ready — see what people are clicking.',startToday:'Start by creating your first link today.',performance:'YOUR TOP PERFORMERS',popularLinks:'Most visited links',viewAll:'Manage links',loading:'Loading your overview...',tryAgain:'Try again',untitled:'Untitled',clicks:'clicks',edit:'Edit',published:'Published',notCreated:'Get started',yourBioPage:'YOUR BIO PAGE',onePageForEverything:'Everything in one place',bioReadyText:'Your page is ready to share. Add your important links and send it to your audience.',bioEmptyText:'Create a page for your most important links and share one simple URL.',copyPageLink:'Copy page link',editPage:'Edit page',makeYourPage:'Create your page',nextSteps:'QUICK ACTIONS',manageLinks:'Manage your links',manageLinksHelp:'Create or update your links and pages.',viewPublicPage:'View your public page',viewPublicPageHelp:'See your page the way visitors do.',shareMore:'Make sharing easier',shareMoreHelp:'Bring everything you want to share together.',noLinksYet:'Your workspace is ready to go',noLinksHelp:'Create your first link or bio page to get started.',createFirstLink:'Create your first link',loadError:'Could not load your links.',footerTip:'Tip: Put your most important profiles on your bio page so people can find you easily.'
  }
} as const;
const t = (key: keyof typeof texts.en) => texts[locale.value][key];
const totalClicks = ref(0);
const activeLinks = computed(() => links.value.filter(link => link.is_enabled !== false).length);
const bioLinks = computed(() => links.value.filter(link => link.type === 'biolink'));
const bioPages = computed(() => bioLinks.value.length);
const shortLinks = computed(() => links.value.length - bioPages.value);
const mainBio = computed(() => bioLinks.value[0] || null);
const topLinks = computed(() => [...links.value].sort((a, b) => (Number(b.clicks) || 0) - (Number(a.clicks) || 0)).slice(0, 3));

function formatNumber(value: unknown) {
  return (Number(value) || 0).toLocaleString(locale.value === 'ar' ? 'ar' : 'en');
}
function clickWidth(link: any) {
  const max = Math.max(...topLinks.value.map(item => Number(item.clicks) || 0), 1);
  return Math.max(5, Math.round(((Number(link.clicks) || 0) / max) * 100));
}
function publicUrl(link: any) {
  return `${import.meta.client ? window.location.origin : 'https://rawa.bet'}/${encodeURIComponent(String(link.url || ''))}`;
}
async function copyPublicUrl(link: any) {
  try {
    await navigator.clipboard.writeText(publicUrl(link));
    copied.value = true;
    window.setTimeout(() => copied.value = false, 1800);
  } catch { copied.value = false; }
}
async function loadLinks() {
  pending.value = true;
  error.value = '';
  try {
    const options = encodeURIComponent(Inison.stringify({ page: 1, perPage: -1, sort: { createdAt: -1 } }));
    const [response, clicksResponse]: any[] = await Promise.all([
      $fetch(`${apiBase}rawabet/links?options=${options}&locale=${locale.value}`, { credentials: 'include' }),
      $fetch(`${apiBase}rawabet/links/sum?columns=clicks`, { credentials: 'include' })
    ]);
    if (response?.result === null || clicksResponse?.result === null) throw new Error(response?.message || clicksResponse?.message || t('loadError'));
    links.value = Array.isArray(response?.result) ? response.result : [];
    totalClicks.value = Number(clicksResponse?.result) || 0;
  } catch (e: any) {
    error.value = e?.data?.message || e?.data?.error || e?.message || t('loadError');
  } finally {
    pending.value = false;
  }
}
onMounted(loadLinks);
watch(locale, () => {
  if (import.meta.client && !pending.value) loadLinks();
});
useHead(() => ({ title: `${t('welcome')} — ${locale.value === 'ar' ? 'روابط' : 'rawa.bet'}`, htmlAttrs: { lang: locale.value, dir: isArabic.value ? 'rtl' : 'ltr' } }));
</script>

<style scoped>
:global(body){margin:0;background:#f5f6f8;color:#24252a}.overview{--ink:#24252a;--muted:#858893;--line:#eaebef;--orange:#f37445;min-height:100vh;padding:0 28px 32px;background:radial-gradient(ellipse at 83% 0%,#fff0e8 0,transparent 32%),#f5f6f8;color:var(--ink);font-family:"Cairo Variable",Cairo,system-ui,sans-serif}.overview__shell{max-width:1240px;margin:0 auto}.language-toggle{border:1px solid var(--line);background:#fff;border-radius:8px;padding:9px 13px;color:#666873;font:inherit;font-size:13px;cursor:pointer}.button{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:8px;padding:11px 15px;text-decoration:none;font:inherit;font-size:14px;font-weight:750;cursor:pointer;transition:transform .18s,box-shadow .18s}.button:hover{transform:translateY(-1px);box-shadow:0 7px 18px #20212a12}.button--primary{background:var(--orange);color:#171717}.button--small{padding:9px 14px}.welcome{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;padding:26px 0 25px}.eyebrow{margin:0 0 7px;color:#9698a1;font-size:11px;font-weight:800;letter-spacing:1.2px}.welcome h1{margin:0;font-size:clamp(27px,3vw,36px);line-height:1.25;letter-spacing:-.7px}.welcome__copy{margin:8px 0 0;color:var(--muted);font-size:15px}.welcome__actions{display:flex;align-items:center;gap:10px;flex:0 0 auto}.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px}.stat-card{min-height:145px;padding:20px 21px;border:1px solid #eaebef;border-radius:13px;background:#fff;box-shadow:0 5px 18px #292a3105}.stat-card--featured{border-color:#f2d7ca;background:linear-gradient(135deg,#fff8f4,#fff 75%)}.stat-card__top{display:flex;align-items:center;justify-content:space-between;color:#747681;font-size:14px;font-weight:650}.stat-icon{display:grid;place-items:center;width:34px;height:34px;border-radius:10px;font-size:18px;font-weight:700}.stat-icon--orange{background:#fff0e8;color:#e86c3b}.stat-icon--purple{background:#f0edff;color:#7865ce}.stat-icon--green{background:#eaf7ee;color:#398953}.stat-card>strong{display:block;margin:10px 0 2px;font-size:32px;line-height:1.05;letter-spacing:-.8px;font-weight:800}.stat-card>small{color:#9a9ca4;font-size:12px}.content-grid{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(280px,.9fr);gap:17px;margin-top:19px;align-items:start}.panel,.quick-card{border:1px solid #e9eaee;border-radius:13px;background:#fff;box-shadow:0 5px 18px #292a3105}.popular-panel{min-height:330px;padding:22px 23px}.panel__heading{display:flex;align-items:center;justify-content:space-between;gap:15px;margin-bottom:13px}.panel__heading .eyebrow{margin-bottom:3px}.panel__heading h2{margin:0;font-size:20px;letter-spacing:-.3px}.text-link{color:#dd673d;text-decoration:none;font-size:13px;font-weight:700}.text-link span{margin-inline-start:4px}.popular-list{display:flex;flex-direction:column}.popular-item{display:flex;align-items:center;gap:13px;padding:16px 0;border-bottom:1px solid #f0f0f2}.popular-item:last-child{border-bottom:0}.popular-item__rank{display:grid;place-items:center;width:36px;height:36px;flex:0 0 36px;border-radius:10px;background:#f7f7f9;color:#93959e;font-size:12px;font-weight:800}.popular-item:nth-child(1) .popular-item__rank{background:#fff0e8;color:#e86c3b}.popular-item__main{min-width:0;flex:1}.popular-item__title-row{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:9px}.popular-item__name-wrap{min-width:0;display:flex;flex-direction:column;gap:2px}.popular-item__name-wrap strong{overflow:hidden;color:#33343a;text-overflow:ellipsis;white-space:nowrap;font-size:14px}.popular-item__url{overflow:hidden;color:#a1a2a9;text-overflow:ellipsis;white-space:nowrap;font-size:11px}.click-count{flex:0 0 auto;color:#34353a;font-size:14px;font-weight:800;font-variant-numeric:tabular-nums}.click-count small{color:#999ba3;font-size:11px;font-weight:500}.progress-track{height:5px;overflow:hidden;border-radius:8px;background:#f0f1f3}.progress-track span{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#f37445,#ffb38e)}.icon-button{display:grid;place-items:center;width:32px;height:32px;border:1px solid #ececef;border-radius:8px;color:#747680;text-decoration:none;font-size:16px}.icon-button:hover{border-color:#efb49b;color:#e76b3e}.side-column{display:flex;flex-direction:column;gap:15px}.profile-card{overflow:hidden;padding:20px;border-radius:13px;background:#23252b;color:white;box-shadow:0 7px 22px #25262d18}.profile-card__top{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}.profile-icon{display:grid;place-items:center;width:37px;height:37px;border-radius:11px;background:#34363e;color:#ff9b73;font-size:24px}.live-pill{display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border:1px solid #ffffff1a;border-radius:20px;color:#d6d7dc;font-size:10px}.live-pill i{width:6px;height:6px;border-radius:50%;background:#61d182}.profile-card .eyebrow{color:#b0b1b7}.profile-card h2{margin:0;font-size:21px;line-height:1.35}.profile-card>p:not(.eyebrow){margin:7px 0 15px;color:#babbc1;font-size:13px;line-height:1.7}.profile-url{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:13px;padding:8px 9px 8px 12px;border:1px solid #ffffff20;border-radius:8px;background:#ffffff08;color:#e9e9ec;font-size:12px}.profile-url span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.profile-url button{width:27px;height:27px;flex:0 0 27px;border:0;border-radius:6px;background:#ffffff17;color:#fff;font-size:15px;cursor:pointer}.button--light{width:100%;box-sizing:border-box;background:#fff;color:#24252a}.quick-card{padding:17px 18px}.quick-card>.eyebrow{margin-bottom:7px}.quick-action{display:flex;align-items:center;gap:11px;padding:12px 0;border-bottom:1px solid #f0f0f2;color:inherit;text-decoration:none}.quick-action:last-child{border-bottom:0;padding-bottom:2px}.quick-action__icon{display:grid;place-items:center;width:34px;height:34px;flex:0 0 34px;border-radius:10px;background:#fff0e8;color:#e96e40;font-size:19px}.quick-action__icon--muted{background:#f3f3f5;color:#777983}.quick-action>span:nth-child(2){display:flex;flex:1;flex-direction:column;gap:1px;min-width:0}.quick-action strong{font-size:13px}.quick-action small{color:#9698a0;font-size:11px}.quick-arrow{color:#adafb6;font-size:15px}.quick-action:hover strong{color:#df693e}.quick-action--hint{cursor:default}.footer-note{display:flex;align-items:center;justify-content:center;gap:8px;padding-top:21px;color:#92949c;font-size:12px;text-align:center}.footer-note__spark{color:#ee875c}.loading-state{display:flex;align-items:center;justify-content:center;gap:10px;min-height:220px;color:#8a8c95;font-size:14px}.spinner{width:18px;height:18px;border:2px solid #f1d8cc;border-top-color:#ed7245;border-radius:50%;animation:spin .75s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}.message{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px;border-radius:9px;font-size:13px}.message--error{margin-top:25px;background:#fff0ed;color:#b43c22}.message button{border:0;background:none;color:inherit;text-decoration:underline;font:inherit;font-weight:700;cursor:pointer}.empty-state{display:flex;align-items:center;gap:13px;min-height:205px;padding:10px}.empty-state__icon{display:grid;place-items:center;width:42px;height:42px;flex:0 0 42px;border-radius:12px;background:#fff0e8;color:#e96e40;font-size:25px}.empty-state>div{flex:1}.empty-state strong{font-size:15px}.empty-state p{margin:3px 0 0;color:#94969e;font-size:12px}.empty-state .button{white-space:nowrap}
@media(max-width:900px){.overview{padding-inline:20px}.content-grid{grid-template-columns:minmax(0,1.35fr) minmax(250px,.9fr)}.popular-panel{padding:19px}.welcome__actions{max-width:250px}}
@media(max-width:700px){.overview{padding-inline:15px}.language-toggle{padding:7px 9px;font-size:12px}.button--small{padding:8px 10px;font-size:12px}.welcome{align-items:flex-start;flex-direction:column;padding:19px 0;gap:14px}.welcome__actions{width:100%}.welcome__actions .button{flex:1}.welcome h1{font-size:27px}.welcome__copy{font-size:14px}.stats{grid-template-columns:1fr;gap:10px}.stat-card{min-height:0;padding:15px 17px}.stat-card__top{font-size:13px}.stat-card>strong{font-size:28px}.content-grid{grid-template-columns:1fr;gap:13px;margin-top:13px}.popular-panel{min-height:0;padding:17px}.panel__heading h2{font-size:18px}.popular-item{gap:9px;padding:13px 0}.popular-item__rank{width:31px;height:31px;flex-basis:31px}.popular-item__title-row{align-items:flex-start;flex-direction:column;gap:2px}.click-count{font-size:13px}.empty-state{align-items:flex-start;flex-wrap:wrap;padding:16px 0}.empty-state .button{width:100%}.footer-note{padding:18px 8px 0;font-size:11px}}
</style>
