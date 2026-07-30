<template>
  <div>
    <div class="page-header">
      <h1 class="page-title">🎭 Géneros</h1>
      <button class="btn btn-primary" @click="openCreate">+ Nuevo género</button>
    </div>
    <div v-if="error" class="error-banner">{{ error }}</div>
    <DataTable :columns="columns" :rows="rows" :loading="loading" id-key="idGenero"
      @edit="openEdit" @delete="askDelete" />
    <ModalForm v-if="showModal" :title="editing ? 'Editar género' : 'Nuevo género'"
      :fields="fields" :model="form" :saving="saving" :error="formError"
      @save="handleSave" @close="showModal = false" />
    <ConfirmDialog :visible="!!deleting" @confirm="handleDelete" @cancel="deleting = null" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../services/api.js';
import DataTable    from '../components/DataTable.vue';
import ModalForm    from '../components/ModalForm.vue';
import ConfirmDialog from '../components/ConfirmDialog.vue';

const BASE = '/catalogs/generos';

const columns = [
  { key: 'nombre',      label: 'Nombre' },
  { key: 'descripcion', label: 'Descripción' },
  { key: 'iconoUrl',    label: 'Icono URL' },
];
const fields = [
  { key: 'nombre',      label: 'Nombre',      type: 'text',     required: true },
  { key: 'descripcion', label: 'Descripción',  type: 'textarea' },
  { key: 'iconoUrl',    label: 'Icono URL',    type: 'text' },
];

const rows = ref([]); const loading = ref(false); const error = ref('');
const showModal = ref(false); const editing = ref(null); const form = ref({});
const saving = ref(false); const formError = ref(''); const deleting = ref(null);

async function load() {
  loading.value = true; error.value = '';
  try { rows.value = (await api.get(BASE)).data ?? await api.get(BASE); }
  catch (e) { error.value = e.message; }
  finally { loading.value = false; }
}
onMounted(load);

function openCreate() { editing.value = null; form.value = {}; formError.value = ''; showModal.value = true; }
function openEdit(row) { editing.value = row; form.value = { ...row }; formError.value = ''; showModal.value = true; }
function askDelete(row) { deleting.value = row; }

async function handleSave(model) {
  saving.value = true; formError.value = '';
  try {
    if (editing.value) await api.put(`${BASE}/${editing.value.idGenero}`, model);
    else await api.post(BASE, model);
    showModal.value = false; await load();
  } catch (e) { formError.value = e.message; }
  finally { saving.value = false; }
}

async function handleDelete() {
  try { await api.delete(`${BASE}/${deleting.value.idGenero}`); deleting.value = null; await load(); }
  catch (e) { error.value = e.message; deleting.value = null; }
}
</script>
