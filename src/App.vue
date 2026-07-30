<template>
  <div class="layout">
    <AppSidebar v-if="route.name !== 'login'" />
    <main class="main">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router';
import AppSidebar from './components/AppSidebar.vue';

const route = useRoute();
</script>
