<template>
  <div class="wizard-overlay" @mousedown.self="$emit('close')">
    <div class="wizard-modal">

      <!-- Step indicator -->
      <div class="wizard-steps">
        <div v-for="(label, i) in stepLabels" :key="i"
          :class="['wizard-step', step === i+1 ? 'wizard-step-active' : step > i+1 ? 'wizard-step-done' : '']">
          <div class="wizard-step-num">{{ step > i+1 ? '✓' : i+1 }}</div>
          <div class="wizard-step-label">{{ label }}</div>
        </div>
        <button class="wizard-close" @click="$emit('close')">✕</button>
      </div>

      <!-- Error -->
      <div v-if="error" class="error-banner" style="margin:16px 24px 0">{{ error }}</div>

      <!-- PASO 1: Datos básicos -->
      <div v-if="step === 1" class="wizard-body">
        <h2 class="wizard-section-title">Datos básicos</h2>
        <div class="form-grid">
          <div class="field">
            <label>Título <span style="color:var(--danger)">*</span></label>
            <input v-model="basicForm.titulo" type="text" @input="autoSlug" required />
          </div>
          <div class="field">
            <label>Slug <span style="color:var(--danger)">*</span></label>
            <input v-model="basicForm.slug" type="text" required />
          </div>
          <div class="field">
            <label>Descripción</label>
            <textarea v-model="basicForm.descripcion" rows="3" />
          </div>
          <div class="wizard-row">
            <div class="field">
              <label>Fecha lanzamiento</label>
              <input v-model="basicForm.fechaLanzamiento" type="date" />
            </div>
            <div class="field">
              <label>Estado</label>
              <select v-model="basicForm.estado">
                <option value="anunciado">Anunciado</option>
                <option value="publicado">Publicado</option>
              </select>
            </div>
          </div>
          <div class="wizard-row">
            <div class="field">
              <label>Desarrollador</label>
              <input v-model="basicForm.desarrollador" type="text" />
            </div>
            <div class="field">
              <label>Editor</label>
              <input v-model="basicForm.editor" type="text" />
            </div>
          </div>
          <div class="wizard-row">
            <div class="field">
              <label>Edad mínima (0 = sin restricción)</label>
              <input v-model.number="basicForm.edadMinima" type="number" min="0" max="18" step="1" />
            </div>
            <div class="field">
              <div class="field-row" style="margin-top:28px">
                <input type="checkbox" id="destacado" v-model="basicForm.destacado" />
                <label for="destacado">Juego destacado</label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PASO 2: Imágenes -->
      <div v-if="step === 2" class="wizard-body">
        <h2 class="wizard-section-title">Imágenes</h2>
        <div class="form-grid">
          <div class="field">
            <label>Imagen portada <span style="color:var(--danger)">*</span></label>
            <input type="file" accept="image/*" @change="e => onImagePick('imagenPortada', e)" />
            <div v-if="imagePreview.imagenPortada || imageUrls.imagenPortada" class="img-preview">
              <img :src="imagePreview.imagenPortada || imageUrls.imagenPortada" alt="portada" />
            </div>
          </div>
          <div class="field">
            <label>Banner <span style="color:var(--danger)">*</span></label>
            <input type="file" accept="image/*" @change="e => onImagePick('bannerUrl', e)" />
            <div v-if="imagePreview.bannerUrl || imageUrls.bannerUrl" class="img-preview">
              <img :src="imagePreview.bannerUrl || imageUrls.bannerUrl" alt="banner" />
            </div>
          </div>
        </div>
      </div>

      <!-- PASO 3: Géneros & Plataformas -->
      <div v-if="step === 3" class="wizard-body">
        <h2 class="wizard-section-title">Géneros</h2>
        <div class="checkbox-grid">
          <label v-for="g in allGeneros" :key="g.idGenero" class="checkbox-item">
            <input type="checkbox" :value="g.idGenero" v-model="selectedGeneros" />
            {{ g.nombre }}
          </label>
        </div>
        <h2 class="wizard-section-title" style="margin-top:24px">Plataformas</h2>
        <div class="checkbox-grid">
          <label v-for="p in allPlataformas" :key="p.idPlataforma" class="checkbox-item">
            <input type="checkbox" :value="p.idPlataforma" v-model="selectedPlataformas" />
            {{ p.nombre }}
          </label>
        </div>
      </div>

      <!-- PASO 4: Trailers -->
      <div v-if="step === 4" class="wizard-body">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px">
          <h2 class="wizard-section-title" style="margin:0">Trailers</h2>
          <button class="btn btn-primary btn-sm" type="button" @click="addTrailer">+ Añadir trailer</button>
        </div>
        <div v-if="!trailers.length" style="color:var(--muted); font-size:13px; padding:12px 0">
          Sin trailers. Puedes añadir después desde la vista de Relaciones.
        </div>
        <div v-for="(t, idx) in trailers" :key="idx" class="trailer-row">
          <div class="trailer-row-header">
            <span>Trailer {{ idx + 1 }}</span>
            <button class="btn btn-danger btn-sm" type="button" @click="trailers.splice(idx, 1)">✕ Eliminar</button>
          </div>
          <div class="form-grid">
            <div class="wizard-row">
              <div class="field">
                <label>Título <span style="color:var(--danger)">*</span></label>
                <input v-model="t.titulo" type="text" required />
              </div>
              <div class="field">
                <label>Tipo</label>
                <select v-model="t.tipo">
                  <option value="">— Seleccionar —</option>
                  <option v-for="c in allCategorias" :key="c.nombre" :value="c.nombre">{{ c.nombre }}</option>
                </select>
              </div>
            </div>
            <div class="wizard-row">
              <div class="field">
                <label>Video <span style="color:var(--danger)">*</span></label>
                <input type="file" accept="video/*" @change="e => onTrailerFile(idx, 'videoFile', e)" />
                <span v-if="t.videoUrl" class="file-current">✓ Subido</span>
              </div>
              <div class="field">
                <label>Poster <span style="color:var(--danger)">*</span></label>
                <input type="file" accept="image/*" @change="e => onTrailerFile(idx, 'posterFile', e)" />
                <div v-if="t.posterPreview || t.posterUrl" class="img-preview img-preview-sm">
                  <img :src="t.posterPreview || t.posterUrl" alt="poster" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PASO 5: Resumen -->
      <div v-if="step === 5" class="wizard-body">
        <h2 class="wizard-section-title">Resumen</h2>
        <div class="summary-grid">
          <div class="summary-row"><span class="summary-label">Título</span><span>{{ basicForm.titulo }}</span></div>
          <div class="summary-row"><span class="summary-label">Estado</span><span>{{ basicForm.estado }}</span></div>
          <div class="summary-row">
            <span class="summary-label">Géneros</span>
            <span>{{ selectedGeneros.length ? generoNames : 'Ninguno' }}</span>
          </div>
          <div class="summary-row">
            <span class="summary-label">Plataformas</span>
            <span>{{ selectedPlataformas.length ? plataformaNames : 'Ninguna' }}</span>
          </div>
          <div class="summary-row">
            <span class="summary-label">Trailers</span>
            <span>{{ trailers.length ? trailers.map(t => t.titulo).join(', ') : 'Ninguno' }}</span>
          </div>
          <div v-if="imageUrls.imagenPortada" class="summary-row">
            <span class="summary-label">Portada</span>
            <img :src="imageUrls.imagenPortada" style="height:60px; border-radius:6px; object-fit:cover;" />
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="wizard-footer">
        <button v-if="step > 1" class="btn btn-ghost" type="button" @click="step--" :disabled="uploading || saving">
          ← Anterior
        </button>
        <div style="flex:1" />
        <button v-if="step < 5" class="btn btn-primary" type="button"
          @click="nextStep" :disabled="uploading || saving">
          <span v-if="uploading" class="spinner"></span>
          {{ uploading ? 'Subiendo…' : 'Siguiente →' }}
        </button>
        <button v-if="step === 5" class="btn btn-primary" type="button"
          @click="createGame" :disabled="saving">
          <span v-if="saving" class="spinner"></span>
          {{ saving ? 'Creando…' : '✓ Crear juego' }}
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '../services/api.js';

const props = defineProps({
  allGeneros:    { type: Array, default: () => [] },
  allPlataformas: { type: Array, default: () => [] },
});
const emit = defineEmits(['done', 'close']);

const stepLabels = ['Datos', 'Imágenes', 'Géneros & Plataformas', 'Trailers', 'Resumen'];

const step      = ref(1);
const uploading = ref(false);
const saving    = ref(false);
const error     = ref('');

// Step 1
const basicForm = ref({
  titulo: '', slug: '', descripcion: '', fechaLanzamiento: '',
  desarrollador: '', editor: '', estado: 'anunciado', destacado: false, edadMinima: 0,
});

// Step 2
const imageFiles   = ref({ imagenPortada: null, bannerUrl: null });
const imageUrls    = ref({ imagenPortada: '', bannerUrl: '' });
const imagePreview = ref({ imagenPortada: '', bannerUrl: '' });

// Step 3
const selectedGeneros    = ref([]);
const selectedPlataformas = ref([]);

// Step 4
const trailers = ref([]);
const allCategorias = ref([]);

async function loadCategorias() {
  try { const r = await api.get('/catalogs/categorias-trailer'); allCategorias.value = r.data ?? r; }
  catch {}
}
onMounted(() => { loadCategorias(); });

// Computed labels for summary
const generoNames    = computed(() =>
  props.allGeneros.filter(g => selectedGeneros.value.includes(g.idGenero)).map(g => g.nombre).join(', '));
const plataformaNames = computed(() =>
  props.allPlataformas.filter(p => selectedPlataformas.value.includes(p.idPlataforma)).map(p => p.nombre).join(', '));

function autoSlug() {
  basicForm.value.slug = basicForm.value.titulo
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function onImagePick(key, e) {
  const file = e.target.files?.[0];
  if (!file) return;
  imageFiles.value[key] = file;
  imagePreview.value[key] = URL.createObjectURL(file);
}

function onTrailerFile(idx, key, e) {
  const file = e.target.files?.[0];
  if (!file) return;
  trailers.value[idx][key] = file;
  if (key === 'posterFile') trailers.value[idx].posterPreview = URL.createObjectURL(file);
}

function addTrailer() {
  trailers.value.push({ titulo: '', tipo: '', videoFile: null, posterFile: null, videoUrl: '', posterUrl: '', posterPreview: '' });
}

async function uploadImages() {
  for (const key of ['imagenPortada', 'bannerUrl']) {
    const file = imageFiles.value[key];
    if (file && !imageUrls.value[key]) {
      const { presignedUrl, publicUrl } = await api.presign(file.name, file.type, 'juegos');
      await api.uploadToR2(presignedUrl, file);
      imageUrls.value[key] = publicUrl;
    }
  }
}

async function uploadTrailerFiles() {
  for (const t of trailers.value) {
    if (t.videoFile && !t.videoUrl) {
      const { presignedUrl, publicUrl } = await api.presign(t.videoFile.name, t.videoFile.type, 'trailers/videos');
      await api.uploadToR2(presignedUrl, t.videoFile);
      t.videoUrl = publicUrl;
    }
    if (t.posterFile && !t.posterUrl) {
      const { presignedUrl, publicUrl } = await api.presign(t.posterFile.name, t.posterFile.type, 'trailers/posters');
      await api.uploadToR2(presignedUrl, t.posterFile);
      t.posterUrl = publicUrl;
    }
  }
}

async function nextStep() {
  error.value = '';
  if (step.value === 1) {
    if (!basicForm.value.titulo.trim() || !basicForm.value.slug.trim()) {
      error.value = 'Título y slug son obligatorios.';
      return;
    }
  }
  if (step.value === 2) {
    if (!imageFiles.value.imagenPortada && !imageUrls.value.imagenPortada) {
      error.value = 'La imagen de portada es obligatoria.';
      return;
    }
    if (!imageFiles.value.bannerUrl && !imageUrls.value.bannerUrl) {
      error.value = 'El banner es obligatorio.';
      return;
    }
    uploading.value = true;
    try { await uploadImages(); }
    catch (e) { error.value = `Error al subir imagen: ${e.message}`; uploading.value = false; return; }
    uploading.value = false;
  }
  if (step.value === 4) {
    for (const t of trailers.value) {
      if (!t.titulo.trim()) { error.value = 'Todos los trailers deben tener título.'; return; }
      if (!t.videoFile && !t.videoUrl) { error.value = `El trailer "${t.titulo}" necesita un video.`; return; }
      if (!t.posterFile && !t.posterUrl) { error.value = `El trailer "${t.titulo}" necesita un poster.`; return; }
    }
    uploading.value = true;
    try { await uploadTrailerFiles(); }
    catch (e) { error.value = `Error al subir trailer: ${e.message}`; uploading.value = false; return; }
    uploading.value = false;
  }
  step.value++;
}

async function createGame() {
  saving.value = true;
  error.value = '';
  const warnings = [];

  try {
    const payload = {
      ...basicForm.value,
      imagenPortada: imageUrls.value.imagenPortada || null,
      bannerUrl:     imageUrls.value.bannerUrl || null,
      fechaLanzamiento: basicForm.value.fechaLanzamiento || null,
    };
    const juego = await api.post('/juegos', payload);

    const relResults = await Promise.allSettled([
      ...selectedGeneros.value.map(id => api.post(`/juegos/generos/${juego.idJuego}`, { idGenero: id })),
      ...selectedPlataformas.value.map(id => api.post(`/juegos/plataformas/${juego.idJuego}`, { idPlataforma: id })),
    ]);
    relResults.forEach(r => { if (r.status === 'rejected') warnings.push(r.reason.message); });

    for (const t of trailers.value) {
      try {
        await api.post('/trailers', {
          idJuego: juego.idJuego,
          titulo: t.titulo,
          tipo: t.tipo || null,
          urlVideo: t.videoUrl || null,
          urlPoster: t.posterUrl || null,
        });
      } catch (e) {
        warnings.push(`Trailer "${t.titulo}": ${e.message}`);
      }
    }

    if (warnings.length) {
      error.value = `Juego creado con advertencias:\n${warnings.join('\n')}`;
      setTimeout(() => emit('done'), 2500);
    } else {
      emit('done');
    }
  } catch (e) {
    error.value = e.message;
  } finally {
    saving.value = false;
  }
}
</script>
