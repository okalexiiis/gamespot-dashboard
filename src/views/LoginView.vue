<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-logo">Spot<span>game</span> Admin</div>
      <form @submit.prevent="submit">
        <div v-if="error" class="error-banner">{{ error }}</div>
        <div class="field">
          <label for="username">Usuario</label>
          <input id="username" v-model="username" type="text" required autocomplete="username" placeholder="Tu usuario o correo" />
        </div>
        <div class="field">
          <label for="contrasena">Contraseña</label>
          <input id="contrasena" v-model="contrasena" type="password" required autocomplete="current-password" placeholder="••••••••" />
        </div>
        <button type="submit" class="btn btn-primary btn-block" :disabled="loading">
          <span v-if="loading" class="spinner"></span>
          {{ loading ? 'Iniciando…' : 'Iniciar sesión' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { api } from '../services/api.js';

const router = useRouter();
const route  = useRoute();

const username   = ref('');
const contrasena = ref('');
const loading    = ref(false);
const error      = ref('');

async function submit() {
  loading.value = true;
  error.value = '';
  try {
    const res = await api.post('/auth/login', { username: username.value, contrasena: contrasena.value });
    localStorage.setItem('gs_token', res.token);
    router.push(route.query.redirect || '/juegos');
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg);
}
.login-card {
  width: 100%;
  max-width: 380px;
  padding: 40px 32px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
}
.login-logo {
  font-size: 22px;
  font-weight: 700;
  color: var(--text);
  margin-bottom: 28px;
  text-align: center;
}
.login-logo span { color: var(--accent); }
.btn-block { width: 100%; margin-top: 8px; }
</style>
