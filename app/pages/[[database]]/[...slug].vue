<template>
  <RawabetPublicPage :slug="slug" />
</template>

<script setup lang="ts">
definePageMeta({ layout: 'public', middleware: ['database'] });
const route = useRoute();
const slug = ([] as string[]).concat(route.params.slug ?? []).join('/');
</script>
