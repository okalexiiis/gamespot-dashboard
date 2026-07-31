<template>
  <div>
    <div class="page-header">
      <h1 class="page-title">🎬 Trailers</h1>
      <button class="btn btn-primary" @click="openCreate">+ Nuevo trailer</button>
    </div>
    <div v-if="error" class="error-banner">{{ error }}</div>

    <DataTable :columns="columns" :rows="rows" :loading="loading" id-key="idTrailer">
      <template #actions="{ row }">
        <button class="btn btn-ghost btn-sm" @click="openEdit(row)">Editar</button>
        <button class="btn btn-warn btn-sm" @click="openModerar(row)">Moderar</button>
        <button class="btn btn-danger btn-sm" @click="askDelete(row)">Eliminar</button>
      </template>
    </DataTable>

    <ModalForm v-if="showModal" :title="editing ? 'Editar trailer' : 'Nuevo trailer'"
      :fields="fields" :model="form" :saving="saving" :error="formError"
      @save="handleSave" @close="showModal = false" />

    <!-- Moderation modal -->
    <div v-if="moderating" class="overlay" @click.self="moderating = null">
      <div class="modal" style="max-width:380px">
        <h2 class="modal-title">Moderar trailer</h2>
        <p style="color:var(--muted); font-size:13px; margin-bottom:20px">
          {{ moderating.titulo }}
        </p>
        <div v-if="moderError" class="error-banner">{{ moderError }}</div>
        <div style="display:flex; gap:10px; justify-content:flex-end">
          <button class="btn btn-ghost" @click="moderating = null" :disabled="moderSaving">Cancelar</button>
          <button class="btn btn-danger" @click="doModerar('rechazado')" :disabled="moderSaving">
            <span v-if="moderSaving" class="spinner"></span> Rechazar
          </button>
          <button class="btn btn-success" @click="doModerar('aprobado')" :disabled="moderSaving">
            <span v-if="moderSaving" class="spinner"></span> Aprobar
          </button>
        </div>
      </div>
    </div>

    <ConfirmDialog :visible="!!deleting" @confirm="handleDelete" @cancel="deleting = null" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '../services/api.js';
import DataTable from '../components/DataTable.vue';
import ModalForm from '../components/ModalForm.vue';
import ConfirmDialog from '../components/ConfirmDialog.vue';

const BASE = '/trailers';
const allJuegos = ref([]);
const allCategorias = ref([]);

const columns = [
  { key: 'titulo',         label: 'Título' },
  { key: 'tipo',           label: 'Tipo' },
  { key: 'idJuego',        label: 'ID Juego' },
  { key: 'estadoRevision', label: 'Revisión' },
  { key: 'estadoArchivo',  label: 'Archivo' },
  { key: 'vistas',         label: 'Vistas' },
];

const fields = computed(() => [
  { key: 'titulo',           label: 'Título',            type: 'text',   required: true },
  { key: 'tipo', label: 'Tipo/Categoría', type: 'combobox',
    options: allCategorias.value.map(c => ({ value: c.nombre, label: c.nombre })) },
  { key: 'idJuego',          label: 'Juego',             type: 'combobox', required: true,
    options: allJuegos.value.map(j => ({ value: j.idJuego, label: j.titulo })) },
  { key: 'urlVideo',         label: 'Video',             type: 'file',   folder: 'trailers/videos',  accept: 'video/*',  required: !editing.value },
  { key: 'urlPoster',        label: 'Poster',            type: 'file',   folder: 'trailers/posters', accept: 'image/*', required: !editing.value },
  { key: 'orden',            label: 'Orden',             type: 'number' },
  { key: 'duracionSegundos', label: 'Duración (seg)',    type: 'number' },
]);

const rows = ref([]); const loading = ref(false); const error = ref('');
const showModal = ref(false); const editing = ref(null); const form = ref({});
const saving = ref(false); const formError = ref(''); const deleting = ref(null);
const moderating = ref(null); const moderSaving = ref(false); const moderError = ref('');

async function load() {
  loading.value = true; error.value = '';
  try { const r = await api.get(BASE); rows.value = r.data ?? r; }
  catch (e) { error.value = e.message; }
  finally { loading.value = false; }
}
async function loadJuegos() {
  try { const r = await api.get('/juegos'); allJuegos.value = r.data ?? r; }
  catch {}
}
async function loadCategorias() {
  try { const r = await api.get('/catalogs/categorias-trailer'); allCategorias.value = r.data ?? r; }
  catch {}
}
onMounted(() => { load(); loadJuegos(); loadCategorias(); });

function openCreate() { editing.value = null; form.value = {}; formError.value = ''; showModal.value = true; }
function openEdit(row) { editing.value = row; form.value = { ...row }; formError.value = ''; showModal.value = true; }
function askDelete(row) { deleting.value = row; }
function openModerar(row) { moderating.value = row; moderError.value = ''; }

async function handleSave(model) {
  saving.value = true; formError.value = '';
  try {
    if (editing.value) await api.put(`${BASE}/${editing.value.idTrailer}`, model);
    else await api.post(BASE, model);
    showModal.value = false; await load();
  } catch (e) { formError.value = e.message; }
  finally { saving.value = false; }
}
async function handleDelete() {
  try { await api.delete(`${BASE}/${deleting.value.idTrailer}`); deleting.value = null; await load(); }
  catch (e) { error.value = e.message; deleting.value = null; }
}
async function doModerar(estadoRevision) {
  moderSaving.value = true; moderError.value = '';
  try {
    await api.patch(`${BASE}/${moderating.value.idTrailer}/moderate`, { estadoRevision });
    moderating.value = null; await load();
  } catch (e) { moderError.value = e.message; }
  finally { moderSaving.value = false; }
}
</script>
