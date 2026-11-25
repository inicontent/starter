<template>
  <main class="landing" :dir="isArabic ? 'rtl' : 'ltr'" :lang="locale">
    <header class="topbar">
      <a class="brand" href="/" aria-label="rawa.bet home">
        <img class="brand-mark" :src="brandIcon" alt="" /><span class="brand-wordmark"><span>RAWABET</span><span lang="ar" dir="rtl">روابط</span></span>
      </a>
      <nav class="topnav" :aria-label="t('navigation')">
        <a href="#features">{{ t('features') }}</a>
        <a href="#how-it-works">{{ t('how') }}</a>
      </nav>
      <div class="top-actions">
        <div class="language-switch" :aria-label="t('language')">
          <button :class="{ active: locale === 'ar' }" @click="setLocale('ar')">عربي</button>
          <button :class="{ active: locale === 'en' }" @click="setLocale('en')">EN</button>
        </div>
        <NuxtLink class="button button--small button--dark" to="/admin">{{ t('signIn') }}</NuxtLink>
      </div>
    </header>

    <section class="hero">
      <div class="hero-copy">
        <div class="eyebrow"><span class="live-dot" />{{ t('eyebrow') }}</div>
        <h1>{{ t('headlineA') }} <span>{{ t('headlineB') }}</span></h1>
        <p class="hero-description">{{ t('description') }}</p>
        <div class="hero-actions">
          <NuxtLink class="button button--primary" to="/admin">{{ t('getStarted') }} <span aria-hidden="true">{{ isArabic ? '←' : '→' }}</span></NuxtLink>
          <a class="text-link" href="#features">{{ t('explore') }} <span aria-hidden="true">↓</span></a>
        </div>
        <div class="proof"><div class="avatar-stack"><i>س</i><i>م</i><i>ر</i><i>+</i></div><span>{{ t('proof') }}</span></div>
      </div>

      <div class="preview-wrap" aria-label="Profile preview">
        <div class="orbit orbit--one" /><div class="orbit orbit--two" />
        <div class="profile-card">
          <div class="card-top"><span class="card-label">{{ t('previewLabel') }}</span><span class="more">•••</span></div>
          <div class="profile-avatar">ن</div>
          <h2>{{ t('profileName') }}</h2>
          <p class="profile-handle">@{{ t('handle') }}</p>
          <p class="profile-bio">{{ t('profileBio') }}</p>
          <div class="profile-link profile-link--bright"><span class="link-icon">✦</span><span>{{ t('linkOne') }}</span><b>↗</b></div>
          <div class="profile-link"><span class="link-icon link-icon--pink">♫</span><span>{{ t('linkTwo') }}</span><b>↗</b></div>
          <div class="profile-link"><span class="link-icon link-icon--blue">◎</span><span>{{ t('linkThree') }}</span><b>↗</b></div>
          <div class="profile-socials"><span>◎</span><span>𝕏</span><span>in</span><span>♪</span></div>
          <div class="card-brand">{{ t('madeWith') }} <strong>rawa.bet</strong></div>
        </div>
        <div class="float-tag float-tag--top"><span>↗</span>{{ t('tagClicks') }}</div>
        <div class="float-tag float-tag--bottom"><span class="mini-bars"><i/><i/><i/><i/><i/></span>{{ t('tagVisitors') }}</div>
        <div class="spark spark--one">✳</div><div class="spark spark--two">✦</div>
      </div>
      <div class="hero-glow" />
    </section>

    <section class="trust-row" aria-label="Platform benefits">
      <span>{{ t('trustLead') }}</span><b class="trust-item"><Icon name="tabler:link" size="14" />{{ t('trustOne') }}</b><b class="trust-item"><Icon name="tabler:chart-bar" size="14" />{{ t('trustTwo') }}</b><b class="trust-item"><Icon name="tabler:qrcode" size="14" />{{ t('trustThree') }}</b><b class="trust-item"><Icon name="tabler:palette" size="14" />{{ t('trustFour') }}</b>
    </section>

    <section id="features" class="features-section">
      <div class="section-heading"><span class="eyebrow">{{ t('featuresEyebrow') }}</span><h2>{{ t('featuresTitle') }}</h2><p>{{ t('featuresDescription') }}</p></div>
      <div class="feature-grid">
        <article class="feature-card feature-card--large"><div class="feature-icon feature-icon--orange"><Icon name="tabler:link" size="19" /></div><h3>{{ t('featureLinks') }}</h3><p>{{ t('featureLinksText') }}</p><div class="mini-link-list"><div><i>✦</i>{{ t('linkOne') }}<b>↗</b></div><div><i>◎</i>{{ t('linkThree') }}<b>↗</b></div></div></article>
        <article class="feature-card"><div class="feature-icon feature-icon--violet"><Icon name="tabler:chart-bar" size="19" /></div><h3>{{ t('featureInsights') }}</h3><p>{{ t('featureInsightsText') }}</p><div class="chart"><div class="chart-labels"><span>{{ t('visitors') }}</span><strong>2,481 <small>+18%</small></strong></div><div class="chart-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><div class="chart-days"><span>Sat</span><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span></div></div></article>
        <article class="feature-card"><div class="feature-icon feature-icon--mint"><Icon name="tabler:qrcode" size="19" /></div><h3>{{ t('featureQr') }}</h3><p>{{ t('featureQrText') }}</p><a class="qr-art" href="https://rawa.bet" target="_blank" rel="noopener noreferrer" aria-label="Open rawa.bet. Scan this QR code to visit rawa.bet"><svg viewBox="0 0 25 25" role="img" aria-label="QR code for https://rawa.bet" shape-rendering="crispEdges"><path :d="qrPath" /></svg><small>rawa.bet</small></a></article>
      </div>
    </section>

    <section id="how-it-works" class="closing"><div><span class="eyebrow">{{ t('closingEyebrow') }}</span><h2>{{ t('closingTitle') }}</h2><p>{{ t('closingText') }}</p></div><NuxtLink class="button button--primary" to="/admin">{{ t('getStarted') }} <span aria-hidden="true">{{ isArabic ? '←' : '→' }}</span></NuxtLink></section>

    <footer class="footer"><a class="brand" href="/"><img class="brand-mark" :src="brandIcon" alt="" /><span class="brand-wordmark"><span>RAWABET</span><span lang="ar" dir="rtl">روابط</span></span></a><span>© {{ new Date().getFullYear() }} rawa.bet</span><div><NuxtLink to="/privacy-policy">{{ t('privacy') }}</NuxtLink><NuxtLink to="/terms-conditions">{{ t('terms') }}</NuxtLink></div></footer>
  </main>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'public' });

const { locale, isArabic, setLocale } = useRawabetLocale();
const { brandIcon } = useRawabetAssets();

const copy = {
  ar: {
    navigation: 'التنقل الرئيسي', language: 'اللغة', features: 'المميزات', how: 'كيف تعمل', signIn: 'تسجيل الدخول', eyebrow: 'صفحتك الرقمية تبدأ من هنا',
    headlineA: 'كل روابطك،', headlineB: 'في مكان واحد.', description: 'أنشئ صفحة أنيقة تجمع روابطك ومحتواك — وشاركها برابط واحد. بسيطة لك، واضحة لجمهورك.',
    getStarted: 'ابدأ الآن', explore: 'اكتشف المميزات', proof: 'انضم إلى المبدعين وأصحاب المشاريع', previewLabel: 'معاينة الصفحة', profileName: 'نور العلوي', handle: 'nourcreates', profileBio: 'صانعة محتوى | أشارككم أفكاري وإلهامي اليومي ✨',
    linkOne: 'أحدث أعمالي', linkTwo: 'تابعني على تيك توك', linkThree: 'تواصل معي', madeWith: 'صُنع باستخدام', tagClicks: 'نقرات الرابط', tagVisitors: 'زوار هذا الأسبوع', trustLead: 'كل ما تحتاجه لتبدأ:', trustOne: 'روابط مرتبة', trustTwo: 'إحصاءات واضحة', trustThree: 'رمز QR خاص بك', trustFour: 'صفحة تناسبك',
    featuresEyebrow: 'كل شيء ببساطة', featuresTitle: 'أدواتك الأساسية، بلا تعقيد', featuresDescription: 'كل ما تحتاجه لتشارك حضورك الرقمي وتنميه، من مكان واحد.', featureLinks: 'اجمع روابطك', featureLinksText: 'رتّب روابطك المهمة في صفحة واحدة وشاركها أينما تريد.', featureInsights: 'اعرف ما يلقى اهتماماً', featureInsightsText: 'تابع الزيارات والنقرات لتفهم جمهورك بشكل أفضل.', visitors: 'الزيارات', featureQr: 'شارك برمز QR', featureQrText: 'أنشئ رمزاً لصفحتك واطبعه أو شاركه في أي مكان.', closingEyebrow: 'خطوتك التالية', closingTitle: 'صفحتك جاهزة لتُبنى.', closingText: 'ابدأ بإنشاء صفحة تجمع كل ما تريد مشاركته.', privacy: 'الخصوصية', terms: 'الشروط'
  },
  en: {
    navigation: 'Main navigation', language: 'Language', features: 'Features', how: 'How it works', signIn: 'Sign in', eyebrow: 'Your digital home starts here',
    headlineA: 'All your links,', headlineB: 'one simple page.', description: 'Create a beautiful home for your links and content, then share it with one URL. Easy for you, clear for everyone.',
    getStarted: 'Get started', explore: 'Explore features', proof: 'Join creators and small businesses', previewLabel: 'YOUR PAGE PREVIEW', profileName: 'Nour Alami', handle: 'nourcreates', profileBio: 'Creator · Sharing ideas, inspiration, and little moments ✨',
    linkOne: 'See my latest work', linkTwo: 'Follow on TikTok', linkThree: 'Get in touch', madeWith: 'Made with', tagClicks: 'link clicks', tagVisitors: 'visitors this week', trustLead: 'Everything you need:', trustOne: 'Organized links', trustTwo: 'Clear insights', trustThree: 'Your own QR code', trustFour: 'Make it yours',
    featuresEyebrow: 'Everything, made simple', featuresTitle: 'The essentials, without the clutter', featuresDescription: 'The tools you need to share and grow your digital presence, all in one place.', featureLinks: 'Bring your links together', featureLinksText: 'Keep your important links on one page and share them anywhere.', featureInsights: 'See what gets attention', featureInsightsText: 'Track visits and clicks to understand your audience.', visitors: 'VISITORS', featureQr: 'Share with a QR code', featureQrText: 'Create a code for your page and print it or share it anywhere.', closingEyebrow: 'Your next step', closingTitle: 'Your page is ready to take shape.', closingText: 'Start building a page for everything you want to share.', privacy: 'Privacy', terms: 'Terms'
  }
} as const;

const qrMatrix = [
  '111111100111001111111','100000100100001000001','101110101011101011101','101110100100001011101','101110100100001011101','100000100110001000001','111111101010101111111','000000001011100000000','111011111010111000100','011101011011101110001','111101101111110010111','100110011001100010010','000000100101010101000','000000001001110110011','111111101110100010111','100000101100000110010','101110101010100001001','101110100001110011000','101110101011111010101','100000101100100010010','111111101111110011011'
];
const qrPath = computed(() => qrMatrix.flatMap((row, y) => [...row].flatMap((module, x) => module === '1' ? [`M${x + 2} ${y + 2}h1v1h-1z`] : [])).join(''));
const t = (key: keyof typeof copy.ar) => copy[locale.value as 'ar' | 'en'][key];

useHead(() => ({
  title: locale.value === 'ar' ? 'rawa.bet — كل روابطك في مكان واحد' : 'rawa.bet — all your links in one place',
  meta: [{ name: 'description', content: locale.value === 'ar' ? 'أنشئ صفحة تجمع روابطك ومحتواك وشاركها برابط واحد.' : 'Create one beautiful page for your links and content.' }],
  htmlAttrs: { lang: locale.value, dir: isArabic.value ? 'rtl' : 'ltr' }
}));
</script>

<style scoped>
:global(*){box-sizing:border-box}:global(html){scroll-behavior:smooth;background:#0b0c0f}:global(body){margin:0;font-family:"Cairo Variable", Cairo, system-ui, sans-serif}
.landing{--muted:#999aa1;--line:rgba(255,255,255,.09);--orange:#ff6b35;min-height:100vh;overflow:hidden;background:radial-gradient(ellipse at 77% 15%,rgba(133,69,38,.13),transparent 37%),#0b0c0f;color:#f5f4f2;color-scheme:dark}.topbar,.hero,.trust-row,.features-section,.closing,.footer{width:min(1160px,calc(100% - 64px));margin-inline:auto}.topbar{height:82px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);position:relative;z-index:2}.brand{display:flex;align-items:center;gap:9px;color:#f8f7f5;text-decoration:none;font-weight:700;font-size:19px;letter-spacing:-.8px}.brand-mark{display:block;width:32px;height:32px;object-fit:contain}.brand-wordmark{display:flex;align-items:center;gap:7px;color:#fff;font-size:14px;font-weight:800;letter-spacing:.4px}.brand-wordmark [lang="ar"]{font-size:15px;letter-spacing:0}.topnav,.top-actions{display:flex;align-items:center;gap:28px}.topnav a,.footer a{color:#b9b9bd;text-decoration:none;font-size:13px}.topnav a:hover,.footer a:hover{color:#fff}.top-actions{gap:18px}.language-switch{display:flex;gap:3px;padding:3px;border:1px solid var(--line);border-radius:8px}.language-switch button{border:0;background:transparent;color:#93949a;padding:6px 9px;border-radius:5px;font:inherit;font-size:11px;cursor:pointer}.language-switch button.active{background:#25262a;color:#fff}.button{display:inline-flex;align-items:center;justify-content:center;gap:17px;border-radius:8px;padding:14px 19px;text-decoration:none;font-size:13px;font-weight:700;transition:transform .2s,background .2s}.button:hover{transform:translateY(-2px)}.button--small{padding:10px 15px}.button--dark{background:#f2f0eb;color:#161616}.button--primary{background:var(--orange);color:#111}.button--primary:hover{background:#ff8051}
.hero{min-height:590px;display:grid;grid-template-columns:1fr 1fr;align-items:center;position:relative;padding-block:53px 45px}.hero-copy{position:relative;z-index:1;max-width:500px}.eyebrow{display:inline-flex;align-items:center;gap:9px;color:#c6a18d;font-size:11px;font-weight:600;letter-spacing:.9px;text-transform:uppercase}.live-dot{width:6px;height:6px;background:var(--orange);border-radius:50%;box-shadow:0 0 12px #ff6b35}.hero h1{font-size:clamp(46px,6.3vw,76px);line-height:1.1;letter-spacing:-4px;margin:24px 0 18px;font-weight:600}.hero h1 span{display:block;color:var(--orange)}.hero-description{max-width:410px;color:#a5a5ac;font-size:16px;line-height:1.85;margin:0}.hero-actions{display:flex;align-items:center;gap:25px;margin-top:28px}.text-link{color:#ddd;text-decoration:none;font-size:12px}.text-link span{color:var(--orange);margin-inline-start:7px}.proof{display:flex;align-items:center;gap:11px;margin-top:38px;color:#85858c;font-size:11px}.avatar-stack{display:flex;direction:ltr}.avatar-stack i{display:grid;place-items:center;width:25px;height:25px;margin-left:-6px;border:2px solid #0d0e10;border-radius:50%;background:#a86948;color:white;font-style:normal;font-size:10px}.avatar-stack i:nth-child(2){background:#677d80}.avatar-stack i:nth-child(3){background:#86708c}.avatar-stack i:last-child{background:#27282c;color:#ccc}
.preview-wrap{height:505px;position:relative;display:grid;place-items:center;isolation:isolate}.hero-glow{position:absolute;width:410px;height:410px;border-radius:50%;background:radial-gradient(circle,rgba(255,107,53,.11),transparent 68%);top:50%;right:10%;transform:translateY(-50%);pointer-events:none}.orbit{position:absolute;border:1px solid rgba(255,255,255,.055);border-radius:50%;width:440px;height:440px}.orbit--two{width:370px;height:370px;border-color:rgba(255,107,53,.09)}.profile-card{z-index:1;position:relative;width:266px;padding:17px 18px 15px;border:1px solid rgba(255,255,255,.13);border-radius:18px;background:linear-gradient(155deg,rgba(36,36,39,.96),rgba(19,19,22,.98));box-shadow:0 34px 100px rgba(0,0,0,.65),0 0 80px rgba(255,107,53,.05);text-align:center;transform:rotate(2deg)}.card-top{display:flex;justify-content:space-between;align-items:center;color:#72737a;font-size:8px;letter-spacing:1px}.more{letter-spacing:2px}.profile-avatar{margin:14px auto 10px;width:57px;height:57px;display:grid;place-items:center;border-radius:50%;background:linear-gradient(140deg,#f2ac78,#bb6046);color:#432b24;font-size:28px;border:3px solid rgba(255,255,255,.12)}.profile-card h2{font-size:16px;margin:0 0 3px}.profile-handle{font-size:9px;color:#8c8c94;margin:0}.profile-bio{margin:10px 0 14px;color:#b8b8be;font-size:9px;line-height:1.5}.profile-link{height:37px;padding:0 10px;margin:7px 0;border:1px solid rgba(255,255,255,.1);border-radius:7px;display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.035);font-size:9px;text-align:start}.profile-link>span:nth-child(2){flex:1}.profile-link b{color:#888;font-size:11px}.profile-link--bright{border-color:rgba(255,107,53,.42);background:rgba(255,107,53,.12)}.link-icon{display:grid;place-items:center;width:20px;height:20px;background:#f8914f;border-radius:5px;color:#111;font-size:10px}.link-icon--pink{background:#e983a4}.link-icon--blue{background:#72a5ed}.profile-socials{display:flex;justify-content:center;gap:13px;color:#a4a4ab;font-size:10px;margin:14px 0 11px}.card-brand{border-top:1px solid var(--line);padding-top:11px;color:#73747a;font-size:8px}.card-brand strong{color:#d2d1ce}.float-tag{position:absolute;z-index:2;display:flex;align-items:center;gap:9px;padding:11px 13px;border:1px solid rgba(255,255,255,.12);border-radius:9px;background:#1b1b1e;color:#d9d9dc;font-size:9px;box-shadow:0 10px 30px #0008}.float-tag--top{top:106px;right:3px}.float-tag--top span{width:20px;height:20px;display:grid;place-items:center;color:#7fdb9b;background:#183527;border-radius:6px}.float-tag--bottom{bottom:92px;left:13px}.mini-bars{display:flex;align-items:end;gap:2px;height:18px}.mini-bars i{width:3px;border-radius:2px;background:#ff8a57;height:8px}.mini-bars i:nth-child(2){height:13px}.mini-bars i:nth-child(3){height:10px}.mini-bars i:nth-child(4){height:17px}.mini-bars i:nth-child(5){height:12px}.spark{position:absolute;color:var(--orange);font-size:24px}.spark--one{right:15%;top:100px}.spark--two{left:16%;bottom:118px;color:#98796b;font-size:18px}
.trust-row{border-block:1px solid var(--line);min-height:77px;display:flex;align-items:center;justify-content:space-between;gap:20px;color:#96969d;font-size:10px}.trust-row b{font-weight:500;color:#c3c2c1;font-size:11px}.trust-row .trust-item{display:flex;align-items:center;gap:7px}.trust-item :deep(svg){color:#d18d68}.trust-row b:first-letter{color:#d18d68}.features-section{padding-block:112px 107px}.section-heading{text-align:center;margin-bottom:42px}.section-heading h2,.closing h2{font-size:36px;letter-spacing:-1.5px;margin:12px 0}.section-heading p,.closing p{color:#92929a;font-size:13px;margin:0}.feature-grid{display:grid;grid-template-columns:1.1fr 1fr 1fr;gap:14px}.feature-card{position:relative;min-height:268px;padding:22px;border:1px solid var(--line);border-radius:12px;background:linear-gradient(145deg,#151619,#101113);overflow:hidden}.feature-icon{width:34px;height:34px;border-radius:9px;display:grid;place-items:center;font-size:17px;margin-bottom:18px}.feature-icon--orange{background:rgba(255,107,53,.14);color:#ff8a5c}.feature-icon--violet{background:rgba(153,122,255,.14);color:#ae98ff}.feature-icon--mint{background:rgba(89,202,165,.14);color:#76d8b6}.feature-card h3{font-size:14px;margin:0 0 7px}.feature-card p{color:#92929a;line-height:1.7;font-size:11px;margin:0;max-width:270px}.mini-link-list{display:flex;gap:7px;flex-direction:column;margin-top:18px}.mini-link-list div{height:31px;border:1px solid var(--line);border-radius:6px;background:#1a1b1e;display:flex;align-items:center;gap:7px;padding:0 8px;font-size:8px;color:#d1d0ce}.mini-link-list i{font-style:normal;color:var(--orange)}.mini-link-list b{margin-inline-start:auto;color:#777}.chart{margin-top:23px;padding:11px;border:1px solid var(--line);border-radius:8px;background:#121316}.chart-labels{display:flex;justify-content:space-between;color:#8f9097;font-size:8px}.chart-labels strong{font-size:11px;color:#eee}.chart-labels small{font-size:7px;color:#70d4a0}.chart-bars{display:flex;align-items:end;gap:5px;height:54px;margin-top:7px;border-bottom:1px solid var(--line);background:repeating-linear-gradient(to bottom,transparent 0,transparent 17px,rgba(255,255,255,.045) 18px)}.chart-bars i{flex:1;border-radius:3px 3px 0 0;background:linear-gradient(#ff925f,#cb5d3a);height:40%}.chart-bars i:nth-child(2){height:57%}.chart-bars i:nth-child(3){height:48%}.chart-bars i:nth-child(4){height:78%}.chart-bars i:nth-child(5){height:58%}.chart-bars i:nth-child(6){height:88%}.chart-bars i:nth-child(7){height:66%}.chart-bars i:nth-child(8){height:73%}.chart-bars i:nth-child(9){height:49%}.chart-bars i:nth-child(10){height:91%}.chart-bars i:nth-child(11){height:70%}.chart-bars i:nth-child(12){height:100%}.chart-days{display:flex;justify-content:space-between;color:#66676d;font-size:6px;padding-top:5px}.qr-art{position:absolute;right:20px;bottom:17px;width:112px;height:122px;padding:8px 8px 5px;display:grid;grid-template-rows:1fr auto;place-items:center;background:#f4f3ef;border-radius:9px;color:#171719;text-decoration:none;transform:rotate(-5deg);box-shadow:0 8px 24px #0003}.qr-art svg{width:100%;height:100%;background:#fff;border-radius:3px}.qr-art path{fill:#121315}.qr-art small{font-size:8px;font-weight:800;line-height:1.2}.closing{display:flex;align-items:center;justify-content:space-between;padding:32px 36px;margin-bottom:66px;border:1px solid rgba(255,107,53,.2);border-radius:13px;background:radial-gradient(ellipse at 85% 50%,rgba(255,107,53,.11),transparent 40%),#131416}.closing h2{font-size:26px;margin:8px 0}.closing p{font-size:11px}.footer{min-height:78px;border-top:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;color:#77787f;font-size:10px}.footer .brand{font-size:15px}.footer div{display:flex;gap:20px}.footer a{font-size:10px}
[dir="rtl"] .hero h1{letter-spacing:0;line-height:1.3}[dir="rtl"] .section-heading h2,[dir="rtl"] .closing h2{letter-spacing:0}[dir="rtl"] .hero-copy{text-align:right}[dir="rtl"] .hero-actions,[dir="rtl"] .proof{justify-content:flex-start}[dir="rtl"] .profile-card{transform:rotate(-2deg)}[dir="rtl"] .float-tag--top{right:auto;left:3px}[dir="rtl"] .float-tag--bottom{left:auto;right:13px}
@media(max-width:800px){.topbar,.hero,.trust-row,.features-section,.closing,.footer{width:min(100% - 38px,600px)}.topnav{display:none}.hero{grid-template-columns:1fr;padding-top:66px}.hero-copy{text-align:center;margin:auto}.hero-description{margin:auto}.hero-actions,.proof{justify-content:center}.preview-wrap{height:430px;margin-top:15px}.orbit{width:350px;height:350px}.orbit--two{width:300px;height:300px}.float-tag--top{right:calc(50% - 166px)}.float-tag--bottom{left:calc(50% - 165px)}.trust-row{flex-wrap:wrap;justify-content:center;padding-block:17px;gap:13px 22px}.trust-row>span{width:100%;text-align:center}.features-section{padding-block:80px}.feature-grid{grid-template-columns:1fr}.feature-card{min-height:240px}.closing{gap:18px;padding:25px;align-items:flex-start;flex-direction:column}.footer{flex-wrap:wrap;gap:15px;padding-block:20px}.footer>span{order:3;width:100%}.hero h1{letter-spacing:-2.5px}}
@media(max-width:430px){.topbar,.hero,.trust-row,.features-section,.closing,.footer{width:calc(100% - 32px)}.topbar{height:70px}.brand{font-size:16px}.top-actions{gap:8px}.button--small{padding:9px 10px;font-size:11px}.language-switch button{padding:5px 6px}.hero h1{font-size:45px}.hero-description{font-size:14px}.preview-wrap{transform:scale(.94);margin-inline:-12px}.section-heading h2{font-size:29px}.footer div{gap:12px}}
</style>
