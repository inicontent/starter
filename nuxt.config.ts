export default defineNuxtConfig({
  compatibilityDate: "latest",
  extends: ["inicontent"],
  css: ["~/assets/main.css"],
  app: {
    head: {
      link: [{
        rel: "icon",
        type: "image/svg+xml",
        href: "/brand-mark.svg",
      }],
    },
  },
  devServer: { port: 3434 },
  pwa: {
    workbox: {
      // These pages are rendered as full HTML by the Nitro slug middleware.
      // Without this, the service worker's navigateFallback answers their
      // navigations with the SPA shell, which then resolves to a 404/auth page.
      navigateFallbackDenylist: [
        /^\/(privacy-policy|cookies-policy|terms-conditions|how-to-use)(?:[?#]|$)/,
      ],
    },
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.apiBase || "https://eu.api.inicontent.com/",
      rawabetLegacyBase: process.env.rawabetLegacyBase || "https://rawa.bet",
    },
  },


  hooks: {
    "pages:extend": (pages) => {
      console.log("PAGES:", pages.map(p => p.name + " => " + p.path).join(" | "));
    },
  },
});