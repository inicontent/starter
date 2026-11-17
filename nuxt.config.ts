const rawabetLegacyBase = (process.env.rawabetLegacyBase || "https://rawa.bet").replace(/\/+$/, "");

export default defineNuxtConfig({
  compatibilityDate: "latest",
  extends: ["inicontent"],
  css: ["~/assets/main.css"],
  app: {
    head: {
      link: [{
        rel: "icon",
        type: "image/png",
        href: `${rawabetLegacyBase}/uploads/main/6d232c19bf76bf5ff1cf8609087558c2.png`,
      }],
    },
  },
  devServer: { port: 3434 },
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