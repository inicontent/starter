export type RawabetLocale = "ar" | "en";

/** Share the active Inicontent language cookie with the Rawabet screens. */
export function useRawabetLocale() {
  const language = useScopedCookie<LanguagesType>("language", "rawabet");
  const locale = computed<RawabetLocale>(() => language.value === "en" ? "en" : "ar");
  const isArabic = computed(() => locale.value === "ar");

  function setLocale(next: RawabetLocale) {
    language.value = next as LanguagesType;
  }

  return { language, locale, isArabic, setLocale };
}
