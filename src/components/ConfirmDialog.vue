<template>
  <div v-if="visible" class="overlay" @mousedown.self="$emit('cancel')">
    <div class="modal" style="max-width:380px">
      <div class="modal-header">
        <h2 class="modal-title">Confirmar</h2>
        <button class="modal-close" @click="$emit('cancel')">✕</button>
      </div>
      <p style="color:var(--muted); font-size:14px; line-height:1.6">{{ message }}</p>
      <div class="modal-footer">
        <button class="btn btn-ghost" @click="$emit('cancel')">Cancelar</button>
        <button class="btn btn-danger" @click="$emit('confirm')">Eliminar</button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({ visible: Boolean, message: { type: String, default: '¿Eliminar este registro?' } });
defineEmits(['confirm', 'cancel']);
</script>
