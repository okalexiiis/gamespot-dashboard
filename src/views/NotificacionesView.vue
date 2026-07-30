<template>
  <div>
    <div class="page-header">
      <h1 class="page-title">🔔 Notificaciones</h1>
    </div>

    <div v-if="success" class="success-banner">{{ success }}</div>
    <div v-if="error" class="error-banner">{{ error }}</div>

    <div class="card" style="max-width: 560px;">
      <h2 style="font-size: 16px; font-weight: 700; margin-bottom: 16px;">Enviar notificación a un usuario</h2>
      <form @submit.prevent="send">
        <div class="form-group">
          <label>ID de usuario (UUID)</label>
          <input v-model="form.idUsuario" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" required />
        </div>
        <div class="form-group">
          <label>Título</label>
          <input v-model="form.titulo" placeholder="Nuevo lanzamiento disponible" maxlength="200" required />
        </div>
        <div class="form-group">
          <label>Mensaje</label>
          <textarea v-model="form.mensaje" placeholder="El juego ya está disponible para reservar." maxlength="1000" rows="3" required></textarea>
        </div>
        <div class="form-group">
          <label>Tipo (opcional)</label>
          <select v-model="form.tipo">
            <option value="">— Sin tipo —</option>
            <option value="lanzamiento">Lanzamiento</option>
            <option value="trailer">Trailer</option>
            <option value="alerta">Alerta</option>
            <option value="mi_lista">Mi Lista</option>
            <option value="recompensa">Recompensa</option>
          </select>
        </div>
        <button class="btn btn-primary" type="submit" :disabled="saving">
          <span v-if="saving" class="spinner"></span>
          {{ saving ? 'Enviando…' : 'Enviar notificación' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { api } from '../services/api.js';

const form = ref({ idUsuario: '', titulo: '', mensaje: '', tipo: '' });
const saving = ref(false);
const error = ref(null);
const success = ref(null);

async function send() {
  saving.value = true;
  error.value = null;
  success.value = null;
  try {
    const body = { ...form.value };
    if (!body.tipo) delete body.tipo;
    await api.post('/notificaciones', body);
    success.value = '✓ Notificación enviada correctamente.';
    form.value = { idUsuario: '', titulo: '', mensaje: '', tipo: '' };
  } catch (e) {
    error.value = e.message || 'Error al enviar la notificación.';
  } finally {
    saving.value = false;
  }
}
</script>
