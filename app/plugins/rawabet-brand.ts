export default defineNuxtPlugin(() => {
  const database = useState<Database | undefined>('database');
  const { brandIcon } = useRawabetAssets();

  watch(() => database.value?.slug, (slug) => {
    if (slug !== 'rawabet' || !database.value || database.value.icon?.publicURL === brandIcon) return;
    database.value = {
      ...database.value,
      icon: { ...(database.value.icon as any), publicURL: brandIcon },
    } as Database;
  }, { immediate: true });
});
