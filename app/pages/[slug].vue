<template>
  <RawabetPublicPage :slug="slug" />
</template>

<script setup lang="ts">
definePageMeta({ layout: 'public', middleware: ['database'] });
const route = useRoute();
const slug = String(route.params.slug || '');

// Keep the sign-in route on its database-scoped page. The root admin path has
// an explicit page alias and should remain at /admin.
if (slug === 'auth') {
  const database = String(useRuntimeConfig().public.database || 'rawabet');
  await navigateTo(`/${encodeURIComponent(database)}/auth`, { replace: true });
}

</script>
