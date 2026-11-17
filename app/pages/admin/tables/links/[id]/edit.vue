<template>
  <main class="editor-page" :dir="isArabic ? 'rtl' : 'ltr'" :lang="locale">
    <header class="editor-header">
      <div class="header-left">
        <NuxtLink to="/admin/tables/links" class="back-link"><span>←</span>{{ t('back') }}</NuxtLink>
        <div class="title-row"><div><h1>{{ link?.title || t('editPage') }}</h1><p>{{ t('editorIntro') }}</p></div><span class="public-pill"><i/>{{ t('public') }}</span></div>
      </div>
      <div class="header-actions">
        <div class="language-switch"><button :class="{active:locale==='ar'}" @click="setLocale('ar')">عربي</button><button :class="{active:locale==='en'}" @click="setLocale('en')">EN</button></div>
        <a class="preview-button" :href="`/${encodeURIComponent(String(link?.url || ''))}`" target="_blank" rel="noopener">↗ {{ t('preview') }}</a>
        <button class="save-button" :disabled="saving" @click="savePage">{{ saving ? t('saving') : '✓ '+t('save') }}</button>
      </div>
    </header>

    <div v-if="error" class="message message--error">{{ error }}</div>
    <div v-if="success" class="message message--success">{{ success }}</div>
    <div v-if="loading" class="loading"><span class="spinner"/>{{ t('loading') }}</div>
    <div v-else-if="link" class="editor-layout">
      <aside class="settings-column">
        <div class="tabs"><button :class="{active:tab==='content'}" @click="tab='content'">{{ t('content') }}</button><button :class="{active:tab==='design'}" @click="tab='design'">{{ t('design') }}</button></div>

        <section v-if="tab==='content'" class="panel">
          <div class="panel-heading"><span class="panel-icon">Aa</span><div><h2>{{ t('pageInfo') }}</h2><p>{{ t('pageInfoHelp') }}</p></div></div>
          <label>{{ t('pageTitle') }}<input v-model.trim="draft.title" maxlength="120" :placeholder="t('namePlaceholder')" /></label>
          <label>{{ t('pageUrl') }}<div class="slug-input"><span>rawa.bet/</span><input v-model.trim="draft.url" maxlength="80" pattern="[A-Za-z0-9_-]+" /></div></label>
          <label class="switch-row"><span><strong>{{ t('pageEnabled') }}</strong><small>{{ t('pageEnabledHelp') }}</small></span><input v-model="draft.is_enabled" type="checkbox" class="switch" /></label>
        </section>

        <section v-if="tab==='content'" class="blocks-section">
          <div class="section-title"><div><h2>{{ t('blocks') }}</h2><p>{{ t('blocksHelp') }}</p></div><span class="count-badge">{{ blocks.length }}</span></div>
          <div v-if="blocks.length" class="block-list">
            <article v-for="(block,index) in blocks" :key="block.id" class="block-card" :class="{selected:activeBlock?.id===block.id}">
              <button class="block-main" @click="selectBlock(block)"><span class="drag">⠿</span><span class="block-type-icon">{{ blockIcon(block.type) }}</span><span class="block-main-text"><strong>{{ blockLabel(block.type) }}</strong><small>{{ blockSummary(block) }}</small></span><span class="chevron">{{ activeBlock?.id===block.id?'⌄':'›' }}</span></button>
              <div v-if="activeBlock?.id===block.id" class="block-editor">
                <label v-if="hasField(block.type,'text')">{{ t('text') }}<textarea v-model="block.settings.text" rows="3" /></label>
                <label v-if="hasField(block.type,'url')">{{ t('destinationUrl') }}<input v-model.trim="block.settings.url" :placeholder="block.type==='youtube'?'https://youtu.be/...':'https://example.com'" /></label>
                <label v-if="block.type==='heading'">{{ t('headingSize') }}<select v-model="block.settings.heading_type"><option value="h1">H1</option><option value="h2">H2</option><option value="h3">H3</option></select></label>
                <label v-if="block.type==='link' || block.type==='big_link'">{{ t('buttonLabel') }}<input v-model.trim="block.settings.name" /></label>
                <label v-if="block.type==='link' || block.type==='big_link'">{{ t('destinationUrl') }}<input v-model.trim="block.location_url" placeholder="https://example.com" dir="ltr" /></label>
                <label v-if="block.type==='image' || block.type==='avatar'">{{ t('imageUrl') }}<input v-model.trim="block.settings.image" placeholder="https://…" /></label>
                <label v-if="block.type==='image'">{{ t('altText') }}<input v-model.trim="block.settings.alt" /></label>
                <label v-if="block.type==='cta'">{{ t('buttonLabel') }}<input v-model.trim="block.settings.text" /></label>
                <label v-if="block.type==='review'">{{ t('rating') }}<select v-model.number="block.settings.rating"><option v-for="n in 5" :key="n" :value="n">{{ n }} ★</option></select></label>
                <div v-if="!hasField(block.type,'text') && !hasField(block.type,'url') && !['image','avatar','review'].includes(block.type)" class="simple-note">{{ t('blockHint') }}</div>
                <div class="block-actions"><button class="danger-link" @click="removeBlock(block)">{{ t('remove') }}</button><div><button :disabled="index===0" :aria-label="t('moveUp')" @click="moveBlock(index,-1)">↑</button><button :disabled="index===blocks.length-1" :aria-label="t('moveDown')" @click="moveBlock(index,1)">↓</button><button class="mini-save" :disabled="savingBlock===block.id" @click="saveBlock(block)">{{ savingBlock===block.id?t('saving'):t('saveBlock') }}</button></div></div>
              </div>
            </article>
          </div>
          <div v-else class="no-blocks">{{ t('noBlocks') }}</div>
          <div class="add-block-wrap">
            <button class="add-block" @click="showBlockPicker=!showBlockPicker"><span>＋</span>{{ t('addBlock') }}</button>
            <div v-if="showBlockPicker" class="block-picker">
              <button v-for="type in blockTypes" :key="type" @click="addBlock(type)"><span>{{ blockIcon(type) }}</span>{{ blockLabel(type) }}</button>
            </div>
          </div>
        </section>

        <section v-if="tab==='design'" class="panel design-panel">
          <div class="panel-heading"><span class="panel-icon panel-icon--purple">◐</span><div><h2>{{ t('appearance') }}</h2><p>{{ t('appearanceHelp') }}</p></div></div>
          <label>{{ t('background') }}<div class="color-row"><input v-model="draft.settings.background_color_one" type="color"/><input v-model="draft.settings.background_color_one" class="color-value"/></div></label>
          <label>{{ t('textColor') }}<div class="color-row"><input v-model="draft.settings.text_color" type="color"/><input v-model="draft.settings.text_color" class="color-value"/></div></label>
          <label>{{ t('pageWidth') }}<select v-model.number="draft.settings.width"><option :value="6">{{ t('narrow') }}</option><option :value="8">{{ t('standard') }}</option><option :value="10">{{ t('wide') }}</option><option :value="12">{{ t('extraWide') }}</option></select></label>
          <label>{{ t('brandingText') }}<input v-model.trim="draft.settings.branding" :placeholder="t('brandingPlaceholder')" /></label>
          <label class="switch-row"><span><strong>{{ t('showBranding') }}</strong><small>{{ t('showBrandingHelp') }}</small></span><input v-model="draft.settings.display_branding" type="checkbox" class="switch" /></label>
          <div class="design-note">{{ t('mediaNote') }}</div>
        </section>
      </aside>

      <section class="preview-column">
        <div class="preview-toolbar"><div><span class="preview-dot"/>{{ t('livePreview') }}</div><div class="device-switch"><button :class="{active:device==='mobile'}" @click="device='mobile'">▯</button><button :class="{active:device==='desktop'}" @click="device='desktop'">▭</button></div></div>
        <div class="preview-stage"><div class="preview-frame" :class="`preview-frame--${device}`"><BioPage :link="previewLink" :blocks="blocks" :locale="locale" /></div></div>
        <div class="preview-tip">✦ {{ t('previewHint') }}</div>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
import Inison from 'inison';

definePageMeta({ middleware:['database','user','dashboard','table','global'], layout:'dashboard' });
const route=useRoute();
const config=useRuntimeConfig();
const id=String(route.params.id || '');
const { locale, isArabic, setLocale } = useRawabetLocale();
const loading=ref(true), saving=ref(false), savingBlock=ref<any>(null), error=ref(''), success=ref('');
const tab=ref<'content'|'design'>('content'), device=ref<'mobile'|'desktop'>('mobile'), showBlockPicker=ref(false);
const link=ref<any>(null), blocks=ref<any[]>([]), activeBlock=ref<any>(null);
const draft=reactive<any>({title:'',url:'',is_enabled:true,settings:{}});
const apiBase=config.public?.apiBase||'https://eu.api.inicontent.com/';
const base=`${apiBase}rawabet`;
const copy={
 ar:{back:'العودة إلى الروابط',editPage:'تعديل الصفحة',editorIntro:'عدّل صفحتك وشاهد التغييرات مباشرة.',public:'صفحتك منشورة',preview:'معاينة الصفحة',save:'حفظ التغييرات',saving:'جارٍ الحفظ...',loading:'جارٍ تحميل الصفحة...',content:'المحتوى',design:'التصميم',pageInfo:'معلومات الصفحة',pageInfoHelp:'الاسم والرابط وحالة النشر.',pageTitle:'اسم الصفحة',namePlaceholder:'مثال: صفحتي الشخصية',pageUrl:'الرابط المختصر',pageEnabled:'الصفحة مفعّلة',pageEnabledHelp:'يمكن للزوار فتح صفحتك.',blocks:'محتوى الصفحة',blocksHelp:'أضف ورتّب المحتوى الذي تريد مشاركته.',text:'النص',destinationUrl:'رابط الوجهة',headingSize:'حجم العنوان',buttonLabel:'نص الزر',imageUrl:'رابط الصورة',altText:'وصف الصورة',rating:'التقييم',blockHint:'هذا النوع من الكتل لا يحتاج إعدادات إضافية حالياً.',remove:'حذف',moveUp:'تحريك للأعلى',moveDown:'تحريك للأسفل',saveBlock:'حفظ الكتلة',noBlocks:'أضف أول كتلة لبناء صفحتك.',addBlock:'إضافة محتوى',appearance:'مظهر الصفحة',appearanceHelp:'اختر ألواناً ومساحة تناسب محتواك.',background:'لون الخلفية',textColor:'لون النص',pageWidth:'عرض الصفحة',narrow:'ضيّق',standard:'قياسي',wide:'عريض',extraWide:'عريض جداً',brandingText:'اسم العلامة',brandingPlaceholder:'اسمك أو اسم مشروعك',showBranding:'إظهار العلامة',showBrandingHelp:'اعرض اسم العلامة أعلى الصفحة.',mediaNote:'يمكنك إضافة رابط صورة الآن. سيتم نقل ملفات الوسائط عند توفر أرشيف الرفع.',livePreview:'معاينة مباشرة',previewHint:'المعاينة تعرض ترتيب الكتل وشكل الصفحة على الهاتف.',blockAdded:'تمت إضافة الكتلة.',blockSaved:'تم حفظ الكتلة.',blockRemoved:'تم حذف الكتلة.',pageSaved:'تم حفظ الصفحة.',saveFailed:'تعذر حفظ التغييرات.',loadFailed:'تعذر تحميل الصفحة.',removeConfirm:'هل تريد حذف هذه الكتلة؟',invalidSlug:'استخدم أحرفاً إنجليزية وأرقاماً وشرطة فقط.',slugConflict:'هذا الرابط مستخدم بالفعل.',blockType:{heading:'عنوان',paragraph:'فقرة نصية',link:'رابط',big_link:'رابط بارز',avatar:'صورة شخصية',image:'صورة',youtube:'فيديو يوتيوب',cta:'زر إجراء',divider:'فاصل',socials:'روابط اجتماعية',review:'تقييم'}},
 en:{back:'Back to links',editPage:'Edit page',editorIntro:'Update your page and preview changes as you go.',public:'Page is published',preview:'Preview page',save:'Save changes',saving:'Saving...',loading:'Loading your page...',content:'Content',design:'Design',pageInfo:'Page details',pageInfoHelp:'Set the name, URL, and publishing status.',pageTitle:'Page name',namePlaceholder:'e.g. My profile',pageUrl:'Short URL',pageEnabled:'Page is enabled',pageEnabledHelp:'Visitors can open your page.',blocks:'Page content',blocksHelp:'Add and arrange the content you want to share.',text:'Text',destinationUrl:'Destination URL',headingSize:'Heading size',buttonLabel:'Button label',imageUrl:'Image URL',altText:'Image description',rating:'Rating',blockHint:'This block does not need extra settings yet.',remove:'Remove',moveUp:'Move up',moveDown:'Move down',saveBlock:'Save block',noBlocks:'Add your first block to build your page.',addBlock:'Add content',appearance:'Page appearance',appearanceHelp:'Choose colors and a width that fit your content.',background:'Background color',textColor:'Text color',pageWidth:'Page width',narrow:'Narrow',standard:'Standard',wide:'Wide',extraWide:'Extra wide',brandingText:'Brand name',brandingPlaceholder:'Your name or business',showBranding:'Show branding',showBrandingHelp:'Show your brand name above the page.',mediaNote:'You can add image URLs now. Media files can be migrated when the upload archive is available.',livePreview:'Live preview',previewHint:'Preview the block order and how your page looks on mobile.',blockAdded:'Block added.',blockSaved:'Block saved.',blockRemoved:'Block removed.',pageSaved:'Page saved.',saveFailed:'Could not save your changes.',loadFailed:'Could not load the page.',removeConfirm:'Remove this block?',invalidSlug:'Use English letters, numbers, underscores, or hyphens.',slugConflict:'This URL is already in use.',blockType:{heading:'Heading',paragraph:'Text',link:'Link',big_link:'Featured link',avatar:'Profile photo',image:'Image',youtube:'YouTube video',cta:'Call to action',divider:'Divider',socials:'Social links',review:'Review'}}
} as const;
const t=(key:Exclude<keyof typeof copy.ar,'blockType'>)=>copy[locale.value as 'ar'|'en'][key];
const blockTypes=['heading','paragraph','link','big_link','avatar','image','youtube','cta','divider','socials','review'];
const previewLink=computed(()=>({...link.value,title:draft.title,url:draft.url,is_enabled:draft.is_enabled,settings:{...(link.value?.settings||{}),...draft.settings}}));
function errText(e:any){return e?.data?.message||e?.message||t('saveFailed')}
function blockLabel(type:string){return copy[locale.value as 'ar'|'en'].blockType[type as keyof typeof copy.ar.blockType]||type}
function blockIcon(type:string){return ({heading:'T',paragraph:'¶',link:'↗',big_link:'✦',avatar:'◉',image:'▧',youtube:'▷',cta:'➜',divider:'─',socials:'◎',review:'★'} as Record<string,string>)[type]||'◈'}
function blockSummary(block:any){return String(block.settings?.name||block.settings?.text||block.settings?.title||block.location_url||block.settings?.url||'').slice(0,44)||blockLabel(block.type)}
function hasField(type:string,key:string){return key==='text'?['heading','paragraph','cta','review'].includes(type):key==='url'?type==='youtube':false}
function normalizeLabel(value:any){return String(value??'').replace(/\s+/g,' ').trim().toLocaleLowerCase()}
async function loadLegacyLinkTargets(pageSlug:string, pageBlocks:any[]){
 const missing=pageBlocks.filter(block=>(block.type==='link'||block.type==='big_link')&&!(block.location_url||block.settings?.url||block.settings?.href));
 if(!missing.length)return;
 try{
  const legacy:any=await $fetch(`/api/rawabet/legacy-biolink/${encodeURIComponent(pageSlug)}`);
  const byLabel=new Map<string,string>();
  for(const item of legacy?.links??[]){const key=normalizeLabel(item.label);if(key&&!byLabel.has(key))byLabel.set(key,item.href)}
  for(const block of missing){const label=block.settings?.name||block.settings?.title||block.settings?.text;const destination=byLabel.get(normalizeLabel(label));if(destination)block.location_url=destination}
 }catch{/* Keep the link editable even when the legacy page is unavailable. */}
}
function selectBlock(block:any){activeBlock.value=activeBlock.value?.id===block.id?null:block}
function sortBlocks(){blocks.value.sort((a,b)=>(Number(a.order)||0)-(Number(b.order)||0))}
async function loadPage(){
 loading.value=true;error.value='';
 try{
  const [linkRes,blockRes]:any[]=await Promise.all([
   $fetch(`${base}/links/${encodeURIComponent(id)}`,{credentials:'include'}),
   $fetch(`${base}/link_blocks?where=${encodeURIComponent(Inison.stringify({link:id}))}&options=${encodeURIComponent(Inison.stringify({page:1,perPage:-1,sort:{order:1}}))}&locale=${locale.value}`,{credentials:'include'})
  ]);
  if(linkRes?.result===null||!linkRes?.result)throw new Error(linkRes?.message||t('loadFailed'));
  if(blockRes?.result===null)throw new Error(blockRes?.message||t('loadFailed'));
  link.value=linkRes.result;
  const savedSettings=link.value.settings||{};
  const savedBackground=savedSettings.background_color_one||savedSettings.background||'#0f172a';
  Object.assign(draft,{title:link.value.title||'',url:link.value.url||'',is_enabled:link.value.is_enabled!==false,settings:{text_color:'#ffffff',width:8,display_branding:true,...savedSettings,background_color_one:savedBackground,background_color_two:savedSettings.background_color_two||savedBackground}});
  blocks.value=Array.isArray(blockRes?.result)?blockRes.result:[];
  for(const block of blocks.value){
   block.settings={...(block.settings||{})};
   if(block.type==='link'||block.type==='big_link'){
    block.settings.name=block.settings.name||block.settings.text||block.settings.title||'';
    block.location_url=block.location_url||block.settings.url||block.settings.href||'';
   }
  }
  sortBlocks();
  await loadLegacyLinkTargets(link.value.url,blocks.value);
 }catch(e:any){error.value=errText(e)}finally{loading.value=false}
}
async function savePage(){
 if(!/^[A-Za-z0-9_-]+$/.test(draft.url)){error.value=t('invalidSlug');return}
 saving.value=true;error.value='';success.value='';
 try{
  const response:any=await $fetch(`${base}/links/${encodeURIComponent(id)}`,{method:'PUT',credentials:'include',body:{title:draft.title,url:draft.url,is_enabled:draft.is_enabled,settings:draft.settings}});
  if(response?.result===null)throw new Error(response?.message||t('saveFailed'));
  link.value={...link.value,...response.result};success.value=t('pageSaved');
 }catch(e:any){error.value=errText(e)}finally{saving.value=false}
}
function defaultSettings(type:string){
 const values:any={heading:{text:locale.value==='ar'?'عنوان جديد':'New heading',heading_type:'h2'},paragraph:{text:locale.value==='ar'?'اكتب وصفاً قصيراً عنك أو عن مشروعك.':'Add a short description about you or your business.'},link:{name:locale.value==='ar'?'رابط جديد':'New link'},big_link:{name:locale.value==='ar'?'رابط مميز':'Featured link'},avatar:{name:'',image:''},image:{alt:'',image:''},youtube:{url:''},cta:{text:locale.value==='ar'?'اضغط هنا':'Click here',url:'https://'},divider:{},socials:{},review:{text:'',rating:5}};
 return values[type]||{};
}
async function addBlock(type:string){
 showBlockPicker.value=false;error.value='';
 try{
  const order=blocks.value.length?Math.max(...blocks.value.map(b=>Number(b.order)||0))+1:1;
  const response:any=await $fetch(`${base}/link_blocks`,{method:'POST',credentials:'include',body:{link:link.value.id,type,settings:defaultSettings(type),...(type==='link'||type==='big_link'?{location_url:null}:{}),order,clicks:0,is_enabled:true}});
  if(response?.result===null||!response?.result)throw new Error(response?.message||t('saveFailed'));
  const created=Array.isArray(response.result)?response.result[0]:response.result;
  blocks.value.push(created);activeBlock.value=created;success.value=t('blockAdded');
 }catch(e:any){error.value=errText(e)}
}
async function saveBlock(block:any){
 savingBlock.value=block.id;error.value='';success.value='';
 try{
  const body:any={settings:block.settings,order:block.order};
  if(block.type==='link'||block.type==='big_link')body.location_url=String(block.location_url||'').trim()||null;
  const response:any=await $fetch(`${base}/link_blocks/${encodeURIComponent(String(block.id))}`,{method:'PUT',credentials:'include',body});
  if(response?.result===null)throw new Error(response?.message||t('saveFailed'));
  success.value=t('blockSaved');
 }catch(e:any){error.value=errText(e)}finally{savingBlock.value=null}
}
async function removeBlock(block:any){
 if(!window.confirm(t('removeConfirm')))return;
 error.value='';success.value='';
 try{
  const response:any=await $fetch(`${base}/link_blocks/${encodeURIComponent(String(block.id))}`,{method:'DELETE',credentials:'include'});
  if(response?.result===null)throw new Error(response?.message||t('saveFailed'));
  blocks.value=blocks.value.filter(b=>b.id!==block.id);activeBlock.value=null;await persistOrder();success.value=t('blockRemoved');
 }catch(e:any){error.value=errText(e)}
}
async function moveBlock(index:number,direction:number){
 const target=index+direction;if(target<0||target>=blocks.value.length)return;
 const copy=[...blocks.value];[copy[index],copy[target]]=[copy[target],copy[index]];blocks.value=copy;
 blocks.value.forEach((b,i)=>b.order=i+1);await persistOrder();
}
async function persistOrder(){
 try{
  for(const block of blocks.value){const response:any=await $fetch(`${base}/link_blocks/${encodeURIComponent(String(block.id))}`,{method:'PUT',credentials:'include',body:{order:block.order}});if(response?.result===null)throw new Error(response?.message||t('saveFailed'))}
 }catch(e:any){error.value=errText(e);await loadPage()}
}
onMounted(loadPage);
useHead(()=>({title:`${t('editPage')} — rawa.bet`,htmlAttrs:{lang:locale.value,dir:isArabic.value?'rtl':'ltr'}}));
</script>

<style scoped>
:global(body){background:#f5f6f8}.editor-page{--ink:#24252a;--muted:#8d8f98;--line:#e9eaee;--orange:#f27445;min-height:100vh;padding:27px clamp(16px,3vw,42px) 45px;background:#f5f6f8;color:var(--ink);font-family:"Cairo Variable", Cairo, system-ui, sans-serif}.editor-header{max-width:1500px;margin:0 auto 22px;display:flex;justify-content:space-between;align-items:flex-end;gap:20px}.back-link{display:inline-flex;gap:8px;align-items:center;margin-bottom:18px;color:#83858e;text-decoration:none;font-size:11px}.back-link:hover{color:var(--orange)}.title-row{display:flex;gap:15px;align-items:center}.title-row h1{font-size:24px;letter-spacing:-.6px;margin:0 0 5px}.title-row p{margin:0;color:#92939a;font-size:11px}.public-pill{display:inline-flex;align-items:center;gap:6px;border:1px solid #dcefe2;background:#f2fbf5;color:#518860;padding:6px 9px;border-radius:20px;font-size:9px}.public-pill i,.preview-dot{width:6px;height:6px;border-radius:50%;background:#58b875}.header-actions{display:flex;align-items:center;gap:8px}.language-switch,.device-switch{display:flex;gap:2px;padding:3px;border:1px solid #e5e6e9;border-radius:7px;background:#fff}.language-switch button,.device-switch button{border:0;border-radius:4px;background:transparent;color:#8e8f97;padding:6px 8px;font:inherit;font-size:10px;cursor:pointer}.language-switch button.active,.device-switch button.active{background:#25262b;color:#fff}.preview-button,.save-button{height:34px;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 12px;border:1px solid #e4e5e9;border-radius:6px;background:#fff;color:#55565e;text-decoration:none;font:inherit;font-size:10px;cursor:pointer}.save-button{border-color:var(--orange);background:var(--orange);color:#171717;font-weight:700}.save-button:disabled{opacity:.6}.message{max-width:1500px;margin:0 auto 12px;padding:10px 13px;border-radius:6px;font-size:11px}.message--error{background:#fff0ed;color:#b43c22}.message--success{background:#effaf3;color:#257448}.loading{height:250px;display:flex;align-items:center;justify-content:center;gap:12px;color:#777;font-size:12px}.spinner{width:22px;height:22px;border:2px solid #e5e5e8;border-top-color:var(--orange);border-radius:50%;animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}.editor-layout{max-width:1500px;margin:auto;display:grid;grid-template-columns:minmax(340px,470px) minmax(370px,1fr);gap:20px;align-items:start}.settings-column{display:flex;flex-direction:column;gap:13px;max-height:calc(100vh - 145px);overflow:auto;padding-inline-end:3px}.settings-column::-webkit-scrollbar{width:5px}.settings-column::-webkit-scrollbar-thumb{background:#d6d7db;border-radius:5px}.tabs{display:flex;gap:5px;padding:4px;border:1px solid var(--line);border-radius:8px;background:#fff}.tabs button{flex:1;border:0;border-radius:5px;padding:9px;background:transparent;color:#888a92;font:inherit;font-size:11px;cursor:pointer}.tabs button.active{background:#f5f5f6;color:#26272c;font-weight:700}.panel,.blocks-section{border:1px solid var(--line);border-radius:9px;background:#fff}.panel{padding:18px}.panel-heading{display:flex;align-items:center;gap:10px;margin-bottom:18px}.panel-icon{width:32px;height:32px;display:grid;place-items:center;border-radius:8px;background:#fff0e8;color:#ed7041;font-size:12px;font-weight:700}.panel-icon--purple{background:#f0edff;color:#8a74e5}.panel-heading h2,.section-title h2{margin:0 0 4px;font-size:12px}.panel-heading p,.section-title p{margin:0;color:#95969d;font-size:9px}.panel label{display:block;margin-top:13px;color:#55565d;font-size:10px;font-weight:600}.panel label>input:not([type=checkbox]),.panel select,.block-editor input,.block-editor textarea,.block-editor select{display:block;width:100%;height:36px;margin-top:6px;padding:0 9px;border:1px solid #e6e7ea;border-radius:6px;outline:none;background:#fff;color:#37383e;font:inherit;font-size:10px}.panel label>input:focus,.panel select:focus,.block-editor input:focus,.block-editor textarea:focus,.block-editor select:focus{border-color:#f0a182;box-shadow:0 0 0 2px #ffede5}.slug-input{height:36px;display:flex;align-items:center;gap:3px;margin-top:6px;padding:0 9px;border:1px solid #e6e7ea;border-radius:6px;direction:ltr;color:#9a9ba1;font-size:9px}.slug-input input{flex:1;min-width:0;border:0!important;box-shadow:none!important;margin:0!important;padding:0!important;font:inherit;font-size:10px;color:#37383e;outline:0}.switch-row{display:flex!important;align-items:center;justify-content:space-between;gap:10px}.switch-row strong,.switch-row small{display:block}.switch-row strong{font-size:10px;color:#555}.switch-row small{font-size:9px;font-weight:400;color:#96979e;margin-top:3px}.switch{appearance:none;width:30px;height:17px;flex-shrink:0;border:0;border-radius:20px;background:#d8d9dd;position:relative;cursor:pointer;transition:.15s}.switch:before{content:'';position:absolute;top:2px;left:2px;width:13px;height:13px;border-radius:50%;background:#fff;box-shadow:0 1px 2px #0002;transition:.15s}.switch:checked{background:#72c68b}.switch:checked:before{left:15px}.blocks-section{padding:16px}.section-title{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}.count-badge{min-width:22px;height:22px;display:grid;place-items:center;border-radius:7px;background:#f4f4f6;color:#777;font-size:9px}.block-list{display:flex;flex-direction:column;gap:7px}.block-card{border:1px solid #e9eaed;border-radius:7px;background:#fff;overflow:hidden}.block-card.selected{border-color:#f2b195;box-shadow:0 0 0 2px #fff0e9}.block-main{width:100%;min-height:51px;border:0;background:transparent;display:flex;align-items:center;gap:8px;padding:7px 9px;text-align:start;cursor:pointer}.drag{color:#c1c2c7;font-size:16px;cursor:grab}.block-type-icon{width:26px;height:26px;display:grid;place-items:center;border-radius:6px;background:#f6f4ff;color:#8975db;font-size:12px;font-weight:700}.block-main-text{min-width:0;flex:1}.block-main-text strong,.block-main-text small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.block-main-text strong{font-size:10px}.block-main-text small{margin-top:3px;color:#999aa1;font-size:8px}.chevron{color:#a0a1a7;font-size:17px}.block-editor{padding:0 12px 11px 42px;border-top:1px solid #f0f0f2}.block-editor label{display:block;margin-top:10px;color:#65666d;font-size:9px;font-weight:600}.block-editor textarea{height:auto;min-height:59px;padding:8px;resize:vertical}.block-editor input,.block-editor select{height:32px}.simple-note{padding:10px 0;color:#9a9ba2;font-size:9px}.block-actions{display:flex;align-items:center;justify-content:space-between;margin-top:11px}.block-actions>div{display:flex;align-items:center;gap:4px}.block-actions button{min-width:25px;height:25px;border:1px solid #e8e8eb;border-radius:5px;background:#fff;color:#777;font:inherit;font-size:10px;cursor:pointer}.block-actions button:disabled{opacity:.4;cursor:default}.block-actions .danger-link{border:0;color:#ba5143;background:transparent}.block-actions .mini-save{padding:0 8px;border-color:#f2aa8a;background:#fff6f1;color:#d05d35;font-size:9px}.no-blocks{padding:18px 0;color:#9a9ba2;text-align:center;font-size:10px}.add-block-wrap{position:relative;margin-top:10px}.add-block{width:100%;height:36px;border:1px dashed #d8d9dd;border-radius:6px;background:#fbfbfc;color:#696a71;font:inherit;font-size:10px;cursor:pointer}.add-block span{margin-inline-end:7px;color:var(--orange);font-size:15px}.block-picker{position:absolute;z-index:4;inset-inline:0;top:41px;display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:7px;border:1px solid #e5e6e9;border-radius:8px;background:#fff;box-shadow:0 12px 35px #2222}.block-picker button{height:32px;display:flex;align-items:center;gap:8px;border:0;border-radius:5px;background:#fff;color:#55565d;text-align:start;padding:0 8px;font:inherit;font-size:9px;cursor:pointer}.block-picker button:hover{background:#f7f7f9}.block-picker button span{color:#e77a4e;font-size:13px}.design-panel .color-row{display:flex;align-items:center;gap:8px;margin-top:6px}.color-row input[type=color]{width:35px;height:31px;padding:2px;border:1px solid #e6e7ea;border-radius:5px;background:white}.color-row .color-value{flex:1;height:31px;padding:0 8px;border:1px solid #e6e7ea;border-radius:5px;font:inherit;font-size:10px;text-transform:uppercase}.design-note{margin-top:18px;padding:10px;border-radius:6px;background:#faf7f3;color:#91877f;font-size:9px;line-height:1.6}.preview-column{position:sticky;top:20px;min-height:calc(100vh - 145px);border:1px solid #e8e9ed;border-radius:10px;background:#eaebef;overflow:hidden}.preview-toolbar{height:47px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;border-bottom:1px solid #dedfe4;background:#f8f8fa}.preview-toolbar>div:first-child{display:flex;align-items:center;gap:7px;color:#686970;font-size:9px}.preview-dot{background:#62bd7b}.device-switch{background:#fff}.device-switch button{font-size:13px;min-width:25px;padding:3px}.preview-stage{min-height:500px;display:flex;align-items:center;justify-content:center;padding:25px 15px;background-image:radial-gradient(#d2d3d8 1px,transparent 1px);background-size:14px 14px}.preview-frame{height:min(700px,calc(100vh - 260px));min-height:490px;overflow:auto;border:6px solid #292a2d;border-radius:25px;background:#101114;box-shadow:0 18px 45px #20212b30;transition:width .2s}.preview-frame--mobile{width:min(100%,350px)}.preview-frame--desktop{width:min(100%,720px);border-width:4px;border-radius:13px}.preview-frame :deep(.bio-page){min-height:100%;padding:28px 17px}.preview-frame :deep(.bio-page__inner){max-width:100%!important}.preview-frame :deep(.bio-block){margin:11px 0}.preview-frame :deep(.bio-heading){font-size:20px}.preview-frame :deep(.bio-paragraph){font-size:12px}.preview-frame :deep(.bio-link){font-size:11px}.preview-tip{padding:10px 15px;border-top:1px solid #dedfe4;background:#f8f8fa;color:#92939a;font-size:9px;text-align:center}.editor-page :deep(.bio-page){min-height:100%;}.editor-page :deep(.bio-footer){padding-bottom:8px}.editor-page :deep(.bio-image){max-height:150px;object-fit:cover}
@media(max-width:920px){.editor-header{align-items:flex-start;flex-direction:column}.header-actions{width:100%;justify-content:flex-end}.editor-layout{grid-template-columns:1fr}.settings-column{max-height:none;overflow:visible}.preview-column{position:relative;top:auto;min-height:auto}.preview-stage{min-height:570px}.preview-frame{height:560px}}
@media(max-width:480px){.editor-page{padding:18px 11px 30px}.title-row{align-items:flex-start;flex-direction:column;gap:8px}.title-row h1{font-size:21px}.header-actions{gap:5px}.preview-button,.save-button{padding:0 8px;font-size:9px}.language-switch button{padding:5px}.preview-stage{min-height:530px;padding:15px 8px}.preview-frame{height:510px;min-height:510px}}

/* Dashboard readability: keep the miniature profile preview at its real scale. */
.editor-page { font-size: 15px; }
.editor-page .back-link, .editor-page .title-row p, .editor-page .message, .editor-page .preview-toolbar > div:first-child, .editor-page .preview-tip { font-size: 13px; }
.editor-page .title-row h1 { font-size: 26px; }
.editor-page .public-pill, .editor-page .language-switch button, .editor-page .preview-button, .editor-page .save-button { font-size: 12px; }
.editor-page .tabs button { font-size: 14px; }
.editor-page .panel-heading h2, .editor-page .section-title h2 { font-size: 15px; }
.editor-page .panel-heading p, .editor-page .section-title p { font-size: 12px; }
.editor-page .panel label, .editor-page .block-editor label { font-size: 13px; }
.editor-page .panel input, .editor-page .panel select, .editor-page .panel textarea, .editor-page .block-editor input, .editor-page .block-editor select, .editor-page .block-editor textarea { font-size: 14px; }
.editor-page .switch-row strong { font-size: 13px; }
.editor-page .switch-row small, .editor-page .count-badge, .editor-page .block-main-text small, .editor-page .simple-note, .editor-page .design-note, .editor-page .no-blocks { font-size: 12px; }
.editor-page .block-main-text strong { font-size: 13px; }
.editor-page .block-actions button, .editor-page .block-actions .mini-save, .editor-page .add-block, .editor-page .block-picker button { font-size: 12px; }
@media (max-width: 480px) {
  .editor-page .title-row h1 { font-size: 23px; }
  .editor-page .preview-button, .editor-page .save-button { font-size: 11px; }
}
</style>
