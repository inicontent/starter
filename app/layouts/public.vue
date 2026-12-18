<template>
  <div class="public-layout">
    <slot />
  </div>
</template>

<script setup lang="ts">
// Lightweight layout for public pages — avoids the database middleware's
// metadata fetch (which requires a session) and the layer's ThemeConfig
// dependency that crashes for anonymous visitors.
</script>

<style scoped>
.public-layout {
  min-height: 100vh;
}
</style>
