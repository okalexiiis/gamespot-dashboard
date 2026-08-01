<template>
  <div>
    <div class="page-header">
      <h1 class="page-title">🎮 Juegos</h1>
      <button class="btn btn-primary" @click="openCreate">+ Nuevo juego</button>
    </div>
    <div v-if="error" class="error-banner">{{ error }}</div>

    <DataTable :columns="columns" :rows="rows" :loading="loading" id-key="idJuego">
      <template #actions="{ row }">
        <button class="btn btn-ghost btn-sm" @click="openEdit(row)">Editar</button>
        <button class="btn btn-ghost btn-sm" @click="openRelaciones(row)">Relaciones</button>
        <button class="btn btn-danger btn-sm" @click="askDelete(row)">Eliminar</button>
      </template>
    </DataTable>

    <ModalForm v-if="showModal" title="Editar juego"
      :fields="fields" :model="form" :saving="saving" :error="formError"
      @save="handleSave" @close="showModal = false" />

    <GameWizard v-if="showWizard"
      :allGeneros="allGeneros"
      :allPlataformas="allPlataformas"
      @done="onWizardDone"
      @close="showWizard = false" />

    <ConfirmDialog :visible="!!deleting" @confirm="handleDelete" @cancel="deleting = null" />

    <!-- Sub-panel: géneros, plataformas & trailers -->
    <div v-if="selectedGame" class="sub-panel">
      <div class="sub-panel-header">
        <h3>Relaciones: <strong>{{ selectedGame.titulo }}</strong></h3>
        <button class="btn btn-ghost btn-sm" @click="selectedGame = null">✕ Cerrar</button>
      </div>

      <div v-if="relError" class="error-banner">{{ relError }}</div>

      <!-- Géneros -->
      <div class="rel-section">
        <h4>Géneros</h4>
        <div class="chip-row">
          <span v-for="g in gameGeneros" :key="g.idGenero" class="chip chip-active">
            {{ g.nombre }}
            <button class="chip-remove" @click="removeGenero(g.idGenero)">✕</button>
          </span>
          <span v-if="!gameGeneros.length" style="color:var(--muted); font-size:13px">Ninguno</span>
        </div>
        <div class="sub-panel-add">
          <select v-model="selGeneroId">
            <option value="">— Añadir género —</option>
            <option v-for="g in availableGeneros" :key="g.idGenero" :value="g.idGenero">{{ g.nombre }}</option>
          </select>
          <button class="btn btn-primary btn-sm" @click="addGenero" :disabled="!selGeneroId || relSaving">
            <span v-if="relSaving" class="spinner"></span> Añadir
          </button>
        </div>
      </div>

      <!-- Plataformas -->
      <div class="rel-section">
        <h4>Plataformas</h4>
        <div class="chip-row">
          <span v-for="p in gamePlataformas" :key="p.idPlataforma" class="chip chip-active">
            {{ p.nombre }}
            <button class="chip-remove" @click="removePlataforma(p.idPlataforma)">✕</button>
          </span>
          <span v-if="!gamePlataformas.length" style="color:var(--muted); font-size:13px">Ninguna</span>
        </div>
        <div class="sub-panel-add">
          <select v-model="selPlataformaId">
            <option value="">— Añadir plataforma —</option>
            <option v-for="p in availablePlataformas" :key="p.idPlataforma" :value="p.idPlataforma">{{ p.nombre }}</option>
          </select>
          <button class="btn btn-primary btn-sm" @click="addPlataforma" :disabled="!selPlataformaId || relSaving">
            <span v-if="relSaving" class="spinner"></span> Añadir
          </button>
        </div>
      </div>

      <!-- Trailers -->
      <div class="rel-section">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px">
          <h4 style="margin:0">Trailers</h4>
          <button class="btn btn-primary btn-sm" @click="showTrailerModal = true">+ Trailer</button>
        </div>
        <div class="chip-row">
          <span v-for="t in gameTrailers" :key="t.idTrailer" class="chip">
            {{ t.titulo }}
            <span style="color:var(--muted); font-size:11px; margin-left:4px">({{ t.estadoRevision }})</span>
          </span>
          <span v-if="!gameTrailers.length" style="color:var(--muted); font-size:13px">Ninguno</span>
        </div>
      </div>
    </div>

    <!-- Trailer creation modal -->
    <ModalForm v-if="showTrailerModal" title="Nuevo trailer"
      :fields="trailerFields" :model="{}" :saving="trailerSaving" :error="trailerFormError"
      @save="handleTrailerSave" @close="showTrailerModal = false" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '../services/api.js';
import DataTable from '../components/DataTable.vue';
import ModalForm from '../components/ModalForm.vue';
import ConfirmDialog from '../components/ConfirmDialog.vue';
import GameWizard from '../components/GameWizard.vue';

const BASE = '/juegos';
const columns = [
  { key: 'titulo',           label: 'Título' },
  { key: 'slug',             label: 'Slug' },
  { key: 'desarrollador',    label: 'Desarrollador' },
  { key: 'editor',           label: 'Editor' },
  { key: 'estado',           label: 'Estado' },
  { key: 'destacado',        label: 'Destacado' },
  { key: 'fechaLanzamiento', label: 'Lanzamiento' },
];
const fields = [
  { key: 'titulo',           label: 'Título',           type: 'text',     required: true },
  { key: 'slug',             label: 'Slug',              type: 'text',     required: true },
  { key: 'descripcion',      label: 'Descripción',       type: 'textarea' },
  { key: 'fechaLanzamiento', label: 'Fecha lanzamiento', type: 'date' },
  { key: 'desarrollador',    label: 'Desarrollador',     type: 'text' },
  { key: 'editor',           label: 'Editor',            type: 'text' },
  { key: 'imagenPortada',    label: 'Imagen portada',    type: 'file',   folder: 'juegos', accept: 'image/*' },
  { key: 'bannerUrl',        label: 'Banner',            type: 'file',   folder: 'juegos', accept: 'image/*' },
  { key: 'estado',           label: 'Estado',            type: 'select', options: ['anunciado', 'publicado'] },
  { key: 'destacado',        label: 'Destacado',         type: 'boolean' },
];
const trailerFields = computed(() => [
  { key: 'titulo',           label: 'Título',            type: 'text',   required: true },
  { key: 'tipo',             label: 'Tipo',              type: 'combobox',
    options: allCategorias.value.map(c => ({ value: c.nombre, label: c.nombre })) },
  { key: 'urlVideo',         label: 'Video',             type: 'file',   folder: 'trailers/videos',  accept: 'video/*',  required: true },
  { key: 'urlPoster',        label: 'Poster',            type: 'file',   folder: 'trailers/posters', accept: 'image/*', required: true },
  { key: 'orden',            label: 'Orden',             type: 'number' },
  { key: 'duracionSegundos', label: 'Duración (seg)',    type: 'number' },
]);

const rows = ref([]); const loading = ref(false); const error = ref('');
const showModal = ref(false); const showWizard = ref(false);
const editing = ref(null); const form = ref({});
const saving = ref(false); const formError = ref(''); const deleting = ref(null);

const selectedGame = ref(null);
const gameGeneros = ref([]); const gamePlataformas = ref([]); const gameTrailers = ref([]);
const allGeneros = ref([]); const allPlataformas = ref([]); const allCategorias = ref([]);
const relError = ref(''); const relSaving = ref(false);
const selGeneroId = ref(''); const selPlataformaId = ref('');

const showTrailerModal = ref(false);
const trailerSaving = ref(false); const trailerFormError = ref('');

const availableGeneros = computed(() => {
  const assigned = new Set(gameGeneros.value.map(g => g.idGenero));
  return allGeneros.value.filter(g => !assigned.has(g.idGenero));
});
const availablePlataformas = computed(() => {
  const assigned = new Set(gamePlataformas.value.map(p => p.idPlataforma));
  return allPlataformas.value.filter(p => !assigned.has(p.idPlataforma));
});

async function load() {
  loading.value = true; error.value = '';
  try { const r = await api.get(BASE); rows.value = r.data ?? r; }
  catch (e) { error.value = e.message; }
  finally { loading.value = false; }
}
async function loadCatalogs() {
  try {
    const [rg, rp, rc] = await Promise.all([
      api.get('/catalogs/generos'),
      api.get('/catalogs/plataformas'),
      api.get('/catalogs/categorias-trailer'),
    ]);
    allGeneros.value = rg.data ?? rg;
    allPlataformas.value = rp.data ?? rp;
    allCategorias.value = rc.data ?? rc;
  } catch {}
}
onMounted(() => { load(); loadCatalogs(); });

function openCreate() { showWizard.value = true; }
async function onWizardDone() { showWizard.value = false; await load(); }
function openEdit(row) { editing.value = row; form.value = { ...row }; formError.value = ''; showModal.value = true; }
function askDelete(row) { deleting.value = row; }

async function handleSave(model) {
  saving.value = true; formError.value = '';
  try {
    if (editing.value) await api.put(`${BASE}/${editing.value.idJuego}`, model);
    else await api.post(BASE, model);
    showModal.value = false; await load();
  } catch (e) { formError.value = e.message; }
  finally { saving.value = false; }
}
async function handleDelete() {
  try { await api.delete(`${BASE}/${deleting.value.idJuego}`); deleting.value = null; await load(); }
  catch (e) { error.value = e.message; deleting.value = null; }
}

async function openRelaciones(game) {
  selectedGame.value = game; relError.value = '';
  selGeneroId.value = ''; selPlataformaId.value = '';
  await refreshRelaciones();
}
async function refreshRelaciones() {
  try {
    const id = selectedGame.value.idJuego;
    const [game, rt] = await Promise.all([
      api.get(`${BASE}/${id}`),
      api.get(`/trailers?idJuego=${id}`),
    ]);
    gameGeneros.value = game.generos.map(g => g.genero);
    gamePlataformas.value = game.plataformas.map(p => p.plataforma);
    gameTrailers.value = rt.data ?? rt;
  } catch (e) { relError.value = e.message; }
}

async function addGenero() {
  if (!selGeneroId.value) return;
  relSaving.value = true; relError.value = '';
  try {
    await api.post(`${BASE}/generos/${selectedGame.value.idJuego}`, { idGenero: selGeneroId.value });
    selGeneroId.value = ''; await refreshRelaciones();
  } catch (e) { relError.value = e.message; }
  finally { relSaving.value = false; }
}
async function removeGenero(idGenero) {
  relError.value = '';
  try {
    await api.delete(`${BASE}/generos/${selectedGame.value.idJuego}`, { idGenero });
    await refreshRelaciones();
  } catch (e) { relError.value = e.message; }
}
async function addPlataforma() {
  if (!selPlataformaId.value) return;
  relSaving.value = true; relError.value = '';
  try {
    await api.post(`${BASE}/plataformas/${selectedGame.value.idJuego}`, { idPlataforma: selPlataformaId.value });
    selPlataformaId.value = ''; await refreshRelaciones();
  } catch (e) { relError.value = e.message; }
  finally { relSaving.value = false; }
}
async function removePlataforma(idPlataforma) {
  relError.value = '';
  try {
    await api.delete(`${BASE}/plataformas/${selectedGame.value.idJuego}`, { idPlataforma });
    await refreshRelaciones();
  } catch (e) { relError.value = e.message; }
}

async function handleTrailerSave(model) {
  trailerSaving.value = true; trailerFormError.value = '';
  try {
    await api.post('/trailers', { ...model, idJuego: selectedGame.value.idJuego });
    showTrailerModal.value = false;
    await refreshRelaciones();
  } catch (e) { trailerFormError.value = e.message; }
  finally { trailerSaving.value = false; }
}
</script>
