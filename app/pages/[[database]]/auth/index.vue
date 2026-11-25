<template>
  <RawabetAuthPanel />
</template>

<script setup lang="ts">
definePageMeta({
  layout: "dashboard",
  middleware: ["database", "user", "dashboard", "global"],
});
</script>
