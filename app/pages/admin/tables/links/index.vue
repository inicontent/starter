<template>
  <main class="links-page" :dir="isArabic ? 'rtl' : 'ltr'" :lang="locale">
    <header class="page-header">
      <div>
        <div class="crumb">{{ t('workspace') }} <span>/</span> {{ t('links') }}</div>
        <h1>{{ t('links') }}</h1>
        <p>{{ t('subtitle') }}</p>
      </div>
      <button class="primary-button" @click="showCreate = true"><span>＋</span>{{ t('create') }}</button>
    </header>

    <section class="toolbar">
      <div class="search"><span aria-hidden="true">⌕</span><input v-model="search" :placeholder="t('search')" /></div>
      <div class="filters">
        <button :class="{ selected: filter === 'all' }" @click="filter = 'all'">{{ t('all') }} <span>{{ links.length }}</span></button>
        <button :class="{ selected: filter === 'biolink' }" @click="filter = 'biolink'">{{ t('biolinks') }}</button>
        <button :class="{ selected: filter === 'redirect' }" @click="filter = 'redirect'">{{ t('redirects') }}</button>
        <button :class="{ selected: filter === 'file' }" @click="filter = 'file'">{{ t('files') }}</button>
      </div>
      <div class="language-switch"><button :class="{ active: locale === 'ar' }" @click="setLocale('ar')">عربي</button><button :class="{ active: locale === 'en' }" @click="setLocale('en')">EN</button></div>
    </section>

    <div v-if="error" class="notice notice--error">{{ error }}</div>
    <div v-if="success" class="notice notice--success">{{ success }}</div>

    <section v-if="pending" class="state-card"><span class="spinner" />{{ t('loading') }}</section>
    <section v-else-if="filteredLinks.length === 0" class="empty-card">
      <div class="empty-icon">↗</div><h2>{{ search || filter !== 'all' ? t('noMatches') : t('emptyTitle') }}</h2><p>{{ search || filter !== 'all' ? t('noMatchesText') : t('emptyText') }}</p>
      <button v-if="!search && filter === 'all'" class="primary-button" @click="showCreate = true">＋ {{ t('create') }}</button>
    </section>

    <section v-else class="table-card">
      <div class="table-scroll"><table>
        <thead><tr><th>{{ t('name') }}</th><th>{{ t('type') }}</th><th>{{ t('destination') }}</th><th>{{ t('visits') }}</th><th>{{ t('status') }}</th><th><span class="sr-only">{{ t('actions') }}</span></th></tr></thead>
        <tbody><tr v-for="link in filteredLinks" :key="link.id">
          <td><div class="link-name"><span class="link-symbol" :class="link.type === 'biolink' ? 'link-symbol--bio' : ''"><Icon :name="link.type === 'biolink' ? 'tabler:user-circle' : 'tabler:link'" size="19" /></span><div><strong>{{ link.title || link.url || t('untitled') }}</strong><a :href="publicUrl(link)" target="_blank" rel="noopener">rawa.bet/{{ link.url }} <span>↗</span></a></div></div></td>
          <td><span class="type-pill">{{ typeLabel(link) }}</span></td>
          <td><span class="destination" :title="link.location_url || ''">{{ link.type === 'biolink' ? t('profilePage') : (link.location_url || '—') }}</span></td>
          <td><strong class="visits">{{ Number(link.clicks || 0).toLocaleString(locale === 'ar' ? 'ar' : 'en') }}</strong></td>
          <td><span class="status-pill" :class="link.is_enabled === false ? 'status-pill--off' : ''"><i />{{ link.is_enabled === false ? t('disabled') : t('active') }}</span></td>
          <td><div class="row-actions"><NuxtLink :to="`/admin/tables/links/${link.id}/edit`" :aria-label="t('edit')"><Icon name="tabler:pencil" size="16" /></NuxtLink><NuxtLink :to="`/admin/analytics/${encodeURIComponent(String(link.id))}`" :aria-label="t('analytics')"><Icon name="tabler:chart-bar" size="16" /></NuxtLink><button :aria-label="t('copy')" @click="copyLink(link)"><Icon name="tabler:copy" size="16" /></button><button :aria-label="t('toggle')" :disabled="busyId === link.id" @click="toggleLink(link)"><Icon :name="link.is_enabled === false ? 'tabler:player-play' : 'tabler:player-pause'" size="16" /></button></div></td>
        </tr></tbody>
      </table></div>
      <footer class="table-footer">{{ t('showing') }} {{ filteredLinks.length }} {{ t('of') }} {{ links.length }}</footer>
    </section>

    <div v-if="showCreate" class="modal-backdrop" @click.self="closeCreate">
      <form class="modal" @submit.prevent="createLink">
        <button class="modal-close" type="button" :aria-label="t('close')" @click="closeCreate">×</button>
        <div class="modal-icon">＋</div><h2>{{ t('createTitle') }}</h2><p>{{ t('createHelp') }}</p>
        <label>{{ t('linkName') }}<input v-model.trim="form.title" required maxlength="120" :placeholder="t('namePlaceholder')" /></label>
        <label>{{ t('slug') }}<div class="slug-input"><span>rawa.bet/</span><input v-model.trim="form.url" required maxlength="80" pattern="[A-Za-z0-9_-]+" :placeholder="t('slugPlaceholder')" /></div></label>
        <label>{{ t('kind') }}<select v-model="form.type"><option value="biolink">{{ t('biolinkOption') }}</option><option value="redirect">{{ t('redirectOption') }}</option><option value="file">{{ t('fileOption') }}</option></select></label>
        <label v-if="form.type === 'redirect'">{{ t('destinationUrl') }}<input v-model.trim="form.location_url" type="url" required placeholder="https://example.com" /></label>
        <label v-if="form.type === 'file'">{{ t('chooseFile') }}<select v-model="form.assetId" required><option value="" disabled>{{ assetsPending ? t('loading') : t('chooseFile') }}</option><option v-for="asset in fileAssets" :key="asset.id" :value="String(asset.id)">{{ asset.name }}.{{ asset.extension }}</option></select></label>
        <p v-if="form.type === 'file' && !assetsPending && fileAssets.length === 0" class="asset-hint">{{ t('noFiles') }} <NuxtLink to="/admin/tables/assets">{{ t('uploadFiles') }}</NuxtLink></p>
        <div v-if="formError" class="form-error">{{ formError }}</div>
        <div class="modal-actions"><button type="button" class="secondary-button" @click="closeCreate">{{ t('cancel') }}</button><button class="primary-button" type="submit" :disabled="saving">{{ saving ? t('saving') : t('create') }}</button></div>
      </form>
    </div>
  </main>
</template>

<script setup lang="ts">
import Inison from 'inison';

definePageMeta({ middleware:['database','user','dashboard','table','global'], layout:'dashboard' });

const config = useRuntimeConfig();
const { locale, isArabic, setLocale } = useRawabetLocale();
const search = ref('');
const filter = ref<'all' | 'biolink' | 'redirect' | 'file'>('all');
const assets = ref<any[]>([]);
const assetsPending = ref(false);
const links = ref<any[]>([]);
const pending = ref(true);
const showCreate = ref(false);
const saving = ref(false);
const busyId = ref<any>(null);
const error = ref('');
const success = ref('');
const formError = ref('');
const form = reactive({ title: '', url: '', type: 'biolink' as 'biolink' | 'redirect' | 'file', location_url: '', assetId: '' });
const apiBase = config.public?.apiBase || 'https://eu-api.inicontent.com/';
const endpoint = `${apiBase}rawabet/links`;
const copy = {
  ar: { workspace:'مساحة العمل',links:'روابطي',subtitle:'أنشئ روابطك وصفحاتك وأدرها من مكان واحد.',create:'إنشاء رابط',search:'ابحث بالاسم أو الرابط...',all:'الكل',biolinks:'صفحاتي',shortLinks:'روابط مختصرة',redirects:'إعادة توجيه',files:'ملفات',analytics:'التحليلات',redirectOption:'إعادة توجيه إلى رابط',fileOption:'رابط ملف',chooseFile:'اختر ملفاً',noFiles:'لا توجد ملفات مرفوعة بعد.',uploadFiles:'افتح الملفات لرفع ملف',loading:'جارٍ تحميل روابطك...',noMatches:'لا توجد نتائج',noMatchesText:'جرّب تغيير كلمات البحث أو الفلتر.',emptyTitle:'ابدأ بإنشاء أول رابط',emptyText:'اجمع روابطك وصفحاتك في مكان واحد وشاركها بسهولة.',name:'الاسم',type:'النوع',destination:'الوجهة',visits:'الزيارات',status:'الحالة',actions:'الإجراءات',untitled:'بدون اسم',profilePage:'صفحة الملف الشخصي',active:'نشط',disabled:'متوقف',edit:'تعديل',copy:'نسخ الرابط',toggle:'تغيير الحالة',showing:'عرض',of:'من',createTitle:'أنشئ رابطاً جديداً',createHelp:'اختر نوع الرابط وأعطه اسماً واضحاً.',linkName:'اسم الرابط',namePlaceholder:'مثال: صفحتي الشخصية',slug:'الرابط المختصر',slugPlaceholder:'my-page',kind:'نوع الرابط',biolinkOption:'صفحة روابط شخصية',shortLinkOption:'رابط مختصر',destinationUrl:'رابط الوجهة',cancel:'إلغاء',saving:'جارٍ الحفظ...',close:'إغلاق',copySuccess:'تم نسخ الرابط.',updated:'تم تحديث الرابط.',created:'تم إنشاء الرابط.',saveFailed:'تعذر حفظ التغييرات. حاول مرة أخرى.',slugExists:'تعذر إنشاء الرابط. قد يكون الاسم مستخدماً بالفعل.',badSlug:'استخدم أحرفاً إنجليزية وأرقاماً وشرطة فقط.' },
  en: { workspace:'Workspace',links:'My links',subtitle:'Create and manage your links and pages in one place.',create:'Create link',search:'Search by name or URL...',all:'All',biolinks:'Bio pages',shortLinks:'Short links',redirects:'Redirects',files:'Files',analytics:'Analytics',redirectOption:'Redirect to a URL',fileOption:'Link to a file',chooseFile:'Choose a file',noFiles:'No uploaded files yet.',uploadFiles:'Open files to upload one',loading:'Loading your links...',noMatches:'No results found',noMatchesText:'Try changing your search or filter.',emptyTitle:'Create your first link',emptyText:'Bring your links and pages together, then share them with ease.',name:'Name',type:'Type',destination:'Destination',visits:'Visits',status:'Status',actions:'Actions',untitled:'Untitled',profilePage:'Bio page',active:'Active',disabled:'Disabled',edit:'Edit',copy:'Copy link',toggle:'Change status',showing:'Showing',of:'of',createTitle:'Create a new link',createHelp:'Choose a link type and give it a clear name.',linkName:'Link name',namePlaceholder:'e.g. My profile',slug:'Short URL',slugPlaceholder:'my-page',kind:'Link type',biolinkOption:'Bio page',shortLinkOption:'Short link',destinationUrl:'Destination URL',cancel:'Cancel',saving:'Saving...',close:'Close',copySuccess:'Link copied.',updated:'Link updated.',created:'Link created.',saveFailed:'Could not save your changes. Try again.',slugExists:'Could not create the link. This URL may already be in use.',badSlug:'Use English letters, numbers, underscores, or hyphens.' }
} as const;
const t = (key: keyof typeof copy.ar) => copy[locale.value as 'ar'|'en'][key];
const fileAssets = computed(() => assets.value.filter(asset => asset?.type !== 'dir' && asset?.publicURL));
const isFileLink = (link: any) => link?.settings?.target_kind === 'file' || /\.(?:pdf|docx?|xlsx?|pptx?|csv|zip|rar|png|jpe?g|gif|webp|mp4|mp3)(?:[?#].*)?$/i.test(String(link?.location_url || ''));
const filteredLinks = computed(() => links.value.filter(link => {
  const kindMatches = filter.value === 'all' || (filter.value === 'biolink' ? link.type === 'biolink' : link.type === 'link' && (filter.value === 'file' ? isFileLink(link) : !isFileLink(link)));
  return kindMatches && `${link.title || ''} ${link.url || ''} ${link.location_url || ''}`.toLowerCase().includes(search.value.toLowerCase());
}));

function publicUrl(link:any) { return `/${encodeURIComponent(String(link.url || ''))}`; }
function typeLabel(link:any) { return link.type === 'biolink' ? t('biolinks') : isFileLink(link) ? t('files') : t('redirects'); }
function closeCreate() { showCreate.value = false; formError.value = ''; Object.assign(form, { title:'', url:'', type:'biolink', location_url:'', assetId:'' }); }
function apiError(payload:any) { return payload?.message || payload?.error || ''; }
async function loadAssets() {
  assetsPending.value = true;
  try {
    const options = encodeURIComponent(Inison.stringify({ page:1, perPage:-1, sort:{ createdAt:-1 } }));
    const response:any = await $fetch(`${apiBase}rawabet/assets?options=${options}&locale=${locale.value}`, { credentials:'include' });
    assets.value = Array.isArray(response?.result) ? response.result : [];
  } catch { assets.value = []; }
  finally { assetsPending.value = false; }
}
async function loadLinks() {
  pending.value = true; error.value = '';
  try {
    const options = encodeURIComponent(Inison.stringify({ page:1, perPage:-1, sort:{ createdAt:-1 } }));
    const response:any = await $fetch(`${endpoint}?options=${options}&locale=${locale.value}`, { credentials:'include' });
    if (response?.result === null) throw new Error(apiError(response) || t('saveFailed'));
    links.value = Array.isArray(response?.result) ? response.result : [];
  } catch (e:any) { error.value = e?.data?.message || e?.message || t('saveFailed'); }
  finally { pending.value = false; }
}
async function createLink() {
  formError.value = '';
  if (!/^[A-Za-z0-9_-]+$/.test(form.url)) { formError.value = t('badSlug'); return; }
  saving.value = true;
  try {
    const selectedFile = fileAssets.value.find(asset => String(asset.id) === form.assetId);
    if (form.type === 'file' && !selectedFile) { formError.value = t('chooseFile'); return; }
    const payload:any = await $fetch(endpoint, { method:'POST', credentials:'include', body:{ title:form.title, url:form.url, type:form.type === 'biolink' ? 'biolink' : 'link', location_url:form.type === 'biolink' ? '' : form.type === 'file' ? selectedFile.publicURL : form.location_url, settings:form.type === 'file' ? { target_kind:'file' } : form.type === 'redirect' ? { target_kind:'redirect' } : {}, clicks:0, is_enabled:true, is_verified:false } });
    if (payload?.result === null) throw new Error(apiError(payload) || t('saveFailed'));
    success.value = t('created'); closeCreate(); await loadLinks();
  } catch (e:any) { formError.value = e?.data?.message || e?.message || t('slugExists'); }
  finally { saving.value = false; }
}
async function toggleLink(link:any) {
  busyId.value = link.id; error.value=''; success.value='';
  try {
    const payload:any = await $fetch(`${endpoint}/${encodeURIComponent(String(link.id))}`, { method:'PUT', credentials:'include', body:{ is_enabled:link.is_enabled === false } });
    if (payload?.result === null) throw new Error(apiError(payload) || t('saveFailed'));
    link.is_enabled = link.is_enabled === false; success.value=t('updated');
  } catch (e:any) { error.value=e?.data?.message || e?.message || t('saveFailed'); }
  finally { busyId.value=null; }
}
async function copyLink(link:any) {
  try { await navigator.clipboard.writeText(`${window.location.origin}${publicUrl(link)}`); success.value=t('copySuccess'); }
  catch { error.value=t('saveFailed'); }
}
onMounted(() => { void loadLinks(); void loadAssets(); });
watch(locale, () => { if (import.meta.client && !pending.value) { void loadLinks(); void loadAssets(); } });
useHead(() => ({ title: `${t('links')} — rawa.bet`, htmlAttrs:{lang:locale.value,dir:isArabic.value?'rtl':'ltr'} }));
</script>

<style scoped>
:global(body){background:#f7f7f8}.links-page{--ink:#202126;--muted:#888b95;--line:#e9e9ec;--orange:#f76d3b;min-height:100vh;padding:38px clamp(20px,5vw,64px);background:#f7f7f8;color:var(--ink);font-family:"Cairo Variable", Cairo, system-ui, sans-serif}.page-header{max-width:1200px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;gap:20px}.crumb{font-size:11px;color:#8b8c93;margin-bottom:12px}.crumb span{margin-inline:7px;color:#c1c1c5}.page-header h1{font-size:27px;letter-spacing:-.7px;margin:0 0 7px}.page-header p{font-size:12px;color:var(--muted);margin:0}.primary-button,.secondary-button{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:7px;padding:11px 15px;background:var(--orange);color:#1c1c1c;font:inherit;font-size:12px;font-weight:700;cursor:pointer;transition:filter .2s}.primary-button:hover{filter:brightness(1.04)}.primary-button:disabled{opacity:.6;cursor:wait}.toolbar{max-width:1200px;margin:33px auto 18px;display:flex;align-items:center;gap:12px}.search{height:38px;width:250px;border:1px solid #e5e5e8;border-radius:7px;background:#fff;display:flex;align-items:center;gap:7px;padding-inline:10px;color:#8c8d94}.search span{font-size:19px}.search input{border:0;outline:0;min-width:0;width:100%;font:inherit;font-size:11px;color:#333}.filters{display:flex;gap:5px}.filters button{border:1px solid transparent;border-radius:6px;background:transparent;padding:8px 10px;color:#85868c;font:inherit;font-size:11px;cursor:pointer}.filters button.selected{border-color:#e8e8eb;background:#fff;color:#27282c}.filters button span{margin-inline-start:5px;color:#a0a1a7}.language-switch{margin-inline-start:auto;display:flex;gap:2px;padding:3px;border:1px solid #e7e7ea;border-radius:7px;background:#fff}.language-switch button{border:0;background:transparent;color:#8d8e95;padding:5px 8px;border-radius:4px;font:inherit;font-size:10px;cursor:pointer}.language-switch button.active{background:#24252a;color:#fff}.notice{max-width:1200px;margin:0 auto 14px;padding:11px 13px;border-radius:7px;font-size:12px}.notice--error,.form-error{background:#fff0ed;color:#b43c22;border:1px solid #f4d0c7}.notice--success{background:#effaf3;color:#257448;border:1px solid #d0ebd9}.table-card,.empty-card,.state-card{max-width:1200px;margin:0 auto;background:#fff;border:1px solid #ebebee;border-radius:9px;box-shadow:0 2px 7px #23232b05}.table-scroll{overflow:auto}table{width:100%;border-collapse:collapse;min-width:760px}th{text-align:start;padding:13px 17px;color:#8b8d95;background:#fafafb;border-bottom:1px solid #eeeeef;font-size:10px;font-weight:600}td{padding:13px 17px;border-bottom:1px solid #f0f0f1;font-size:11px}tbody tr:last-child td{border-bottom:0}tbody tr:hover{background:#fdfdfd}.link-name{display:flex;align-items:center;gap:10px;min-width:180px}.link-symbol{width:34px;height:34px;display:grid;place-items:center;border-radius:8px;background:#fff1e9;color:#ee7546;font-size:16px}.link-symbol--bio{background:#f0ecff;color:#8a70e9}.link-name strong{display:block;font-size:11px;font-weight:650;margin-bottom:4px}.link-name a{color:#999aa1;text-decoration:none;font-size:9px}.link-name a:hover{color:#e66b3b}.link-name a span{color:#c1c1c4}.type-pill{display:inline-block;border-radius:20px;padding:5px 8px;background:#f5f5f6;color:#73747d;font-size:9px}.destination{display:block;max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#85868c;font-size:10px;direction:ltr;text-align:left}.visits{font-variant-numeric:tabular-nums;font-size:11px}.status-pill{display:inline-flex;align-items:center;gap:5px;color:#51845f;font-size:10px}.status-pill i{width:6px;height:6px;border-radius:50%;background:#62bb7b}.status-pill--off{color:#9899a0}.status-pill--off i{background:#c4c5ca}.row-actions{display:flex;justify-content:flex-end;gap:4px}.row-actions button,.row-actions a{width:27px;height:27px;border:1px solid transparent;background:transparent;border-radius:5px;display:grid;place-items:center;color:#85868d;text-decoration:none;font:inherit;font-size:13px;cursor:pointer}.row-actions button:hover,.row-actions a:hover{border-color:#e7e7e9;background:#fff;color:#292a2e}.row-actions button:disabled{opacity:.45;cursor:wait}.table-footer{padding:12px 17px;border-top:1px solid #f0f0f1;color:#92939a;font-size:10px}.empty-card,.state-card{min-height:285px;display:flex;align-items:center;justify-content:center;flex-direction:column;text-align:center;padding:30px}.state-card{min-height:200px;color:#777;font-size:12px;gap:12px}.spinner{width:22px;height:22px;border:2px solid #eee;border-top-color:var(--orange);border-radius:50%;animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}.empty-icon{width:48px;height:48px;border-radius:14px;background:#fff1e9;color:#ed7041;display:grid;place-items:center;font-size:23px}.empty-card h2{margin:16px 0 6px;font-size:16px}.empty-card p{margin:0 0 17px;color:#8e8f97;font-size:11px}.modal-backdrop{position:fixed;z-index:50;inset:0;display:grid;place-items:center;padding:20px;background:rgba(19,20,23,.52);backdrop-filter:blur(3px)}.modal{position:relative;width:min(100%,430px);padding:28px;border:1px solid #eee;border-radius:13px;background:white;box-shadow:0 28px 90px #0003}.modal-close{position:absolute;top:14px;inset-inline-end:15px;width:27px;height:27px;border:0;background:#f4f4f5;border-radius:6px;color:#777;font-size:20px;cursor:pointer}.modal-icon{width:38px;height:38px;border-radius:10px;display:grid;place-items:center;background:#fff0e8;color:#ed6d3d;font-size:20px}.modal h2{margin:17px 0 5px;font-size:20px}.modal>p{margin:0 0 22px;color:#8c8d94;font-size:11px}.modal label{display:block;margin-top:15px;color:#55565d;font-size:10px;font-weight:600}.modal label>input,.modal select,.slug-input{width:100%;height:39px;margin-top:6px;border:1px solid #e6e6e9;border-radius:6px;background:#fff;font:inherit;font-size:11px;color:#292a30}.modal label>input,.modal select{padding:0 10px}.slug-input{display:flex;align-items:center;padding-inline:10px;direction:ltr}.slug-input span{flex-shrink:0;color:#9899a0;font-size:10px}.slug-input input{min-width:0;flex:1;border:0;outline:0;font:inherit;font-size:11px}.form-error{margin-top:12px;padding:9px;border-radius:6px;font-size:10px}.asset-hint{margin:10px 0 0;color:#85868c;font-size:11px}.asset-hint a{color:#e66b3b;font-weight:700}.modal-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:24px}.secondary-button{background:#f2f2f4;color:#555}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
@media(max-width:700px){.links-page{padding:25px 15px}.page-header{align-items:flex-start}.page-header h1{font-size:24px}.toolbar{flex-wrap:wrap;margin-top:25px}.search{width:100%}.filters{order:2;overflow:auto}.language-switch{order:1}.table-card{margin-top:4px}.empty-card{min-height:250px}.modal{padding:23px}}

/* Dashboard readability */
.links-page { font-size: 16px; }
.links-page .crumb { font-size: 13px; }
.links-page .page-header h1 { font-size: 28px; }
.links-page .page-header p { font-size: 15px; }
.links-page .primary-button, .links-page .secondary-button { font-size: 14px; }
.links-page .search input, .links-page .filters button, .links-page .language-switch button { font-size: 14px; }
.links-page th { font-size: 12px; }
.links-page td { font-size: 14px; }
.links-page .link-name strong { font-size: 14px; }
.links-page .link-name a { font-size: 12px; }
.links-page .type-pill, .links-page .status-pill, .links-page .destination { font-size: 12px; }
.links-page .visits { font-size: 14px; }
.links-page .row-actions button, .links-page .row-actions a { font-size: 15px; }
.links-page .table-footer, .links-page .state-card { font-size: 13px; }
.links-page .empty-card h2 { font-size: 19px; }
.links-page .empty-card p { font-size: 14px; }
.links-page .modal h2 { font-size: 22px; }
.links-page .modal > p { font-size: 14px; }
.links-page .modal label { font-size: 13px; }
.links-page .modal input, .links-page .modal select, .links-page .slug-input { font-size: 14px; }
.links-page .form-error { font-size: 13px; }
</style>
