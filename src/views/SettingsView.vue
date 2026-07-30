<template>
  <div>
    <div class="page-header"><h1 class="page-title">⚙️ Configuración</h1></div>

    <div class="settings-card">
      <h2>Conexión API</h2>
      <div class="form-grid">
        <div class="field">
          <label>URL base de la API</label>
          <input v-model="apiUrl" type="text" placeholder="http://localhost:3000/api/v1" />
        </div>
        <div class="field">
          <label>Bearer Token (admin)</label>
          <input v-model="token" type="password" placeholder="Pega aquí el token de sesión" />
        </div>
        <div>
          <button class="btn btn-primary" @click="save" :disabled="checking">
            <span v-if="checking" class="spinner"></span>
            {{ checking ? 'Verificando…' : 'Guardar y verificar' }}
          </button>
          <div v-if="status" :class="['status-badge', status === 'ok' ? 'status-ok' : 'status-err']">
            {{ status === 'ok' ? '🟢 API accesible' : '🔴 No se puede conectar: ' + statusMsg }}
          </div>
        </div>
      </div>
    </div>

    <div class="settings-card">
      <h2>Obtener token</h2>
      <p style="color:var(--muted); font-size:13px; line-height:1.7">
        Si no tienes un token de admin, regístrate o haz login desde la API:
      </p>
      <pre style="background:var(--surface2); border-radius:8px; padding:14px; font-size:12px; margin-top:12px; overflow-x:auto; color:var(--text)">curl -s -X POST {{ apiUrl }}/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","contrasena":"tu_contraseña"}'</pre>
      <p style="color:var(--muted); font-size:12px; margin-top:8px">Copia el campo <code style="color:var(--accent)">token</code> de la respuesta.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const apiUrl   = ref('http://localhost:3000/api/v1');
const token    = ref('');
const checking = ref(false);
const status   = ref('');
const statusMsg = ref('');

onMounted(() => {
  apiUrl.value = localStorage.getItem('gs_api_url') || 'http://localhost:3000/api/v1';
  token.value  = localStorage.getItem('gs_token') || '';
});

async function save() {
  localStorage.setItem('gs_api_url', apiUrl.value);
  localStorage.setItem('gs_token',   token.value);
  checking.value = true;
  status.value   = '';
  try {
    const base = apiUrl.value.replace(/\/api\/v1\/?$/, '');
    const res  = await fetch(base + '/health');
    status.value = res.ok ? 'ok' : 'err';
    if (!res.ok) statusMsg.value = `${res.status}`;
  } catch (e) {
    status.value   = 'err';
    statusMsg.value = e.message;
  } finally {
    checking.value = false;
  }
}
</script>
