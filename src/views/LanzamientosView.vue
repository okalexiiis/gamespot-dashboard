<template>
  <div>
    <div class="page-header">
      <h1 class="page-title">🚀 Próximos Lanzamientos</h1>
      <button class="btn btn-primary" @click="openCreate">+ Nuevo lanzamiento</button>
    </div>
    <div v-if="error" class="error-banner">{{ error }}</div>
    <DataTable :columns="columns" :rows="rows" :loading="loading" id-key="idLanzamiento"
      @edit="openEdit" @delete="askDelete" />
    <ModalForm v-if="showModal" :title="editing ? 'Editar lanzamiento' : 'Nuevo lanzamiento'"
      :fields="fields" :model="form" :saving="saving" :error="formError"
      @save="handleSave" @close="showModal = false" />
    <ConfirmDialog :visible="!!deleting" @confirm="handleDelete" @cancel="deleting = null" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../services/api.js';
import DataTable from '../components/DataTable.vue';
import ModalForm from '../components/ModalForm.vue';
import ConfirmDialog from '../components/ConfirmDialog.vue';

const BASE = '/proximos-lanzamientos';
const columns = [
  { key: 'idJuego',           label: 'ID Juego' },
  { key: 'fechaLanzamiento',  label: 'Fecha lanzamiento' },
  { key: 'ventanaLanzamiento', label: 'Ventana' },
  { key: 'destacado',         label: 'Destacado' },
];
const fields = [
  { key: 'idJuego',           label: 'ID Juego',           type: 'text', required: true },
  { key: 'fechaLanzamiento',  label: 'Fecha lanzamiento',  type: 'date' },
  { key: 'ventanaLanzamiento', label: 'Ventana (ej: Q3 2025)', type: 'text' },
  { key: 'descripcion',       label: 'Descripción',        type: 'textarea' },
  { key: 'bannerUrl',         label: 'Banner URL',         type: 'text' },
  { key: 'destacado',         label: 'Destacado',          type: 'boolean' },
];

const rows = ref([]); const loading = ref(false); const error = ref('');
const showModal = ref(false); const editing = ref(null); const form = ref({});
const saving = ref(false); const formError = ref(''); const deleting = ref(null);

async function load() {
  loading.value = true; error.value = '';
  try { const r = await api.get(BASE); rows.value = r.data ?? r; }
  catch (e) { error.value = e.message; }
  finally { loading.value = false; }
}
onMounted(load);

function openCreate() { editing.value = null; form.value = { destacado: false }; formError.value = ''; showModal.value = true; }
function openEdit(row) { editing.value = row; form.value = { ...row }; formError.value = ''; showModal.value = true; }
function askDelete(row) { deleting.value = row; }

async function handleSave(model) {
  saving.value = true; formError.value = '';
  try {
    if (editing.value) await api.put(`${BASE}/${editing.value.idLanzamiento}`, model);
    else await api.post(BASE, model);
    showModal.value = false; await load();
  } catch (e) { formError.value = e.message; }
  finally { saving.value = false; }
}
async function handleDelete() {
  try { await api.delete(`${BASE}/${deleting.value.idLanzamiento}`); deleting.value = null; await load(); }
  catch (e) { error.value = e.message; deleting.value = null; }
}
</script>
