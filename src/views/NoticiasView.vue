<template>
  <div>
    <div class="page-header">
      <h1 class="page-title">📰 Noticias</h1>
      <button class="btn btn-primary" @click="openCreate">+ Nueva noticia</button>
    </div>
    <div v-if="error" class="error-banner">{{ error }}</div>
    <DataTable :columns="columns" :rows="rows" :loading="loading" id-key="idNoticia"
      @edit="openEdit" @delete="askDelete" />
    <ModalForm v-if="showModal" :title="editing ? 'Editar noticia' : 'Nueva noticia'"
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

const BASE = '/noticias';
const columns = [
  { key: 'titulo',          label: 'Título' },
  { key: 'slug',            label: 'Slug' },
  { key: 'destacada',       label: 'Destacada' },
  { key: 'fechaPublicacion', label: 'Publicación' },
];
const fields = [
  { key: 'titulo',        label: 'Título',         type: 'text',     required: true },
  { key: 'resumen',       label: 'Resumen',        type: 'textarea' },
  { key: 'contenido',     label: 'Contenido',      type: 'textarea', required: true },
  { key: 'imagenPortada', label: 'Imagen portada', type: 'file', folder: 'noticias', accept: 'image/*' },
  { key: 'destacada',     label: 'Destacada',      type: 'boolean' },
];

function generateSlug(titulo) {
  return titulo
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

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

function openCreate() { editing.value = null; form.value = { destacada: false }; formError.value = ''; showModal.value = true; }
function openEdit(row) { editing.value = row; form.value = { ...row }; formError.value = ''; showModal.value = true; }
function askDelete(row) { deleting.value = row; }

async function handleSave(model) {
  saving.value = true; formError.value = '';
  try {
    if (!editing.value) {
      model.slug = generateSlug(model.titulo);
      model.fechaPublicacion = new Date().toISOString().split('T')[0];
    }
    if (editing.value) await api.put(`${BASE}/${editing.value.idNoticia}`, model);
    else await api.post(BASE, model);
    showModal.value = false; await load();
  } catch (e) { formError.value = e.message; }
  finally { saving.value = false; }
}
async function handleDelete() {
  try { await api.delete(`${BASE}/${deleting.value.idNoticia}`); deleting.value = null; await load(); }
  catch (e) { error.value = e.message; deleting.value = null; }
}
</script>
