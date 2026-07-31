<template>
  <div class="overlay" @mousedown.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">{{ title }}</h2>
        <button class="modal-close" @click="$emit('close')">✕</button>
      </div>

      <div v-if="uploadError || error" class="error-banner">{{ uploadError || error }}</div>

      <form class="form-grid" @submit.prevent="submit">
        <template v-for="f in fields" :key="f.key">
          <!-- Boolean / checkbox -->
          <div v-if="f.type === 'boolean'" class="field">
            <div class="field-row">
              <input type="checkbox" :id="f.key" v-model="local[f.key]" />
              <label :for="f.key">{{ f.label }}</label>
            </div>
          </div>

          <!-- Select -->
          <div v-else-if="f.type === 'select'" class="field">
            <label :for="f.key">{{ f.label }}<span v-if="f.required" style="color:var(--danger)"> *</span></label>
            <select :id="f.key" v-model="local[f.key]" :required="f.required">
              <option value="">— seleccionar —</option>
              <option v-for="opt in f.options" :key="opt.value ?? opt" :value="opt.value ?? opt">
                {{ opt.label ?? opt }}
              </option>
            </select>
          </div>

          <!-- Combobox (searchable select) -->
          <div v-else-if="f.type === 'combobox'" class="field">
            <label :for="f.key">{{ f.label }}<span v-if="f.required" style="color:var(--danger)"> *</span></label>
            <div class="combobox-wrap" v-click-outside="() => closeDropdown(f.key)">
              <input
                :id="f.key"
                type="text"
                class="combobox-input"
                :placeholder="comboLabel(f) || 'Buscar...'"
                :value="searchQ[f.key] ?? comboLabel(f)"
                @focus="openDropdown(f.key)"
                @input="e => { searchQ[f.key] = e.target.value; dropdownOpen[f.key] = true; }"
                autocomplete="off"
              />
              <div v-if="dropdownOpen[f.key]" class="combobox-dropdown">
                <div v-if="!filteredOptions(f).length" class="combobox-empty">Sin resultados</div>
                <div v-for="opt in filteredOptions(f)" :key="opt.value"
                  class="combobox-option"
                  @mousedown.prevent="selectOption(f.key, opt)">
                  {{ opt.label }}
                </div>
              </div>
            </div>
          </div>

          <!-- Textarea -->
          <div v-else-if="f.type === 'textarea'" class="field">
            <label :for="f.key">{{ f.label }}<span v-if="f.required" style="color:var(--danger)"> *</span></label>
            <textarea :id="f.key" v-model="local[f.key]" :required="f.required" />
          </div>

          <!-- File upload -->
          <div v-else-if="f.type === 'file'" class="field">
            <label :for="f.key">{{ f.label }}<span v-if="f.required" style="color:var(--danger)"> *</span></label>
            <input
              :id="f.key"
              type="file"
              :accept="f.accept || '*'"
              @change="onFileChange(f.key, $event)"
            />
            <!-- New file picked: blob preview -->
            <div v-if="objectUrls[f.key]" class="file-preview">
              <video v-if="isVideoFile(fileMap[f.key])" :src="objectUrls[f.key]" controls
                style="max-height:120px; border-radius:6px; margin-top:6px;" />
              <img v-else :src="objectUrls[f.key]" alt="preview"
                style="height:80px; border-radius:6px; object-fit:cover; margin-top:6px;" />
            </div>
            <!-- Existing DB value, no new file: DB preview -->
            <div v-else-if="local[f.key] && !fileMap[f.key]" class="file-current">
              <video v-if="isVideoUrl(local[f.key])" :src="local[f.key]" controls
                style="max-height:120px; border-radius:6px; margin-top:6px;" />
              <img v-else-if="isImageUrl(local[f.key])" :src="local[f.key]" alt="preview"
                style="height:80px; border-radius:6px; object-fit:cover; margin-top:6px;" />
              <span v-else>Actual: <a :href="local[f.key]" target="_blank" rel="noreferrer">ver archivo</a></span>
            </div>
          </div>

          <!-- Default: text / number / date -->
          <div v-else class="field">
            <label :for="f.key">{{ f.label }}<span v-if="f.required" style="color:var(--danger)"> *</span></label>
            <input
              :id="f.key"
              :type="f.type || 'text'"
              v-model="local[f.key]"
              :required="f.required"
              :placeholder="f.placeholder || ''"
            />
          </div>
        </template>

        <slot name="extra" :local="local" />

        <div class="modal-footer">
          <button type="button" class="btn btn-ghost" @click="$emit('close')">Cancelar</button>
          <button type="submit" class="btn btn-primary" :disabled="saving || uploading">
            <span v-if="saving || uploading" class="spinner"></span>
            {{ uploading ? 'Subiendo…' : saving ? 'Guardando…' : 'Guardar' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue';
import { api } from '../services/api.js';

const props = defineProps({
  title:  { type: String,  required: true },
  fields: { type: Array,   required: true },
  model:  { type: Object,  default: () => ({}) },
  saving: { type: Boolean, default: false },
  error:  { type: String,  default: '' },
});
const emit = defineEmits(['save', 'close']);

const local       = ref({});
const fileMap     = ref({});
const objectUrls  = ref({});
const uploading   = ref(false);
const uploadError = ref('');

const IMAGE_EXTS = /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i;
const VIDEO_EXTS = /\.(mp4|webm|mov)(\?.*)?$/i;
function isImageUrl(url)  { return IMAGE_EXTS.test(url); }
function isVideoUrl(url)  { return VIDEO_EXTS.test(url); }
function isVideoFile(file){ return file && VIDEO_EXTS.test(file.name); }

// Combobox state
const searchQ      = ref({});
const dropdownOpen = ref({});

watch(() => props.model, (m) => {
  for (const url of Object.values(objectUrls.value)) URL.revokeObjectURL(url);
  objectUrls.value = {};
  local.value = { ...m };
  fileMap.value = {};
  uploadError.value = '';
  searchQ.value = {};
  dropdownOpen.value = {};
}, { immediate: true });

onUnmounted(() => {
  for (const url of Object.values(objectUrls.value)) URL.revokeObjectURL(url);
});

// Combobox helpers
function comboLabel(f) {
  const val = local.value[f.key];
  if (!val) return '';
  const opt = (f.options || []).find(o => (o.value ?? o) === val);
  return opt ? (opt.label ?? opt) : val;
}
function filteredOptions(f) {
  const q = (searchQ.value[f.key] ?? '').toLowerCase();
  return (f.options || []).filter(o => (o.label ?? o).toLowerCase().includes(q));
}
function openDropdown(key) {
  searchQ.value[key] = '';
  dropdownOpen.value[key] = true;
}
function closeDropdown(key) {
  dropdownOpen.value[key] = false;
  searchQ.value[key] = undefined;
}
function selectOption(key, opt) {
  local.value[key] = opt.value ?? opt;
  dropdownOpen.value[key] = false;
  searchQ.value[key] = undefined;
}

// Click-outside directive
const vClickOutside = {
  mounted(el, binding) {
    el.__clickOutside__ = (e) => { if (!el.contains(e.target)) binding.value(e); };
    document.addEventListener('mousedown', el.__clickOutside__);
  },
  unmounted(el) {
    document.removeEventListener('mousedown', el.__clickOutside__);
  },
};

function onFileChange(key, e) {
  const file = e.target.files?.[0];
  if (file) {
    fileMap.value[key] = file;
    if (objectUrls.value[key]) URL.revokeObjectURL(objectUrls.value[key]);
    objectUrls.value[key] = URL.createObjectURL(file);
  }
}

async function submit() {
  for (const f of props.fields.filter(f => f.type === 'file' && f.required)) {
    if (!local.value[f.key] && !fileMap.value[f.key]) {
      uploadError.value = `El campo "${f.label}" es obligatorio.`;
      return;
    }
  }
  uploading.value = true;
  try {
    const data = { ...local.value };
    for (const f of props.fields.filter(f => f.type === 'file')) {
      const file = fileMap.value[f.key];
      if (file) {
        const { presignedUrl, publicUrl } = await api.presign(file.name, file.type, f.folder);
        await api.uploadToR2(presignedUrl, file);
        data[f.key] = publicUrl;
      }
    }
    emit('save', data);
  } catch (e) {
    uploadError.value = e.message;
  } finally {
    uploading.value = false;
  }
}
</script>

<style scoped>
.file-current {
  font-size: 12px;
  color: var(--muted);
  margin-top: 4px;
}
.file-preview {
  margin-top: 4px;
}
.combobox-wrap { position: relative; }
.combobox-input { width: 100%; }
.combobox-dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 8px;
  max-height: 220px;
  overflow-y: auto;
  z-index: 200;
  box-shadow: 0 8px 24px rgba(0,0,0,.4);
}
.combobox-option {
  padding: 9px 14px;
  font-size: 13px;
  cursor: pointer;
  color: var(--text);
}
.combobox-option:hover { background: var(--surface); }
.combobox-empty {
  padding: 10px 14px;
  font-size: 13px;
  color: var(--muted);
}
</style>
