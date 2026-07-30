<template>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th v-for="col in columns" :key="col.key">{{ col.label }}</th>
          <th v-if="$slots.actions || showActions">Acciones</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="loading" class="loading-row">
          <td :colspan="columns.length + 1"><span class="spinner"></span> Cargando…</td>
        </tr>
        <tr v-else-if="!rows.length" class="loading-row">
          <td :colspan="columns.length + 1">Sin registros</td>
        </tr>
        <tr v-for="row in rows" :key="row[idKey]" v-else>
          <td v-for="col in columns" :key="col.key">
            <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">
              {{ formatCell(row[col.key]) }}
            </slot>
          </td>
          <td v-if="showActions">
            <div class="td-actions">
              <slot name="actions" :row="row">
                <button class="btn btn-ghost btn-sm" @click="$emit('edit', row)">Editar</button>
                <button class="btn btn-danger btn-sm" @click="$emit('delete', row)">Eliminar</button>
              </slot>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
defineProps({
  columns:     { type: Array,   required: true },
  rows:        { type: Array,   default: () => [] },
  loading:     { type: Boolean, default: false },
  idKey:       { type: String,  default: 'id' },
  showActions: { type: Boolean, default: true },
});
defineEmits(['edit', 'delete']);

function formatCell(val) {
  if (val === null || val === undefined) return '—';
  if (typeof val === 'boolean') return val ? '✓' : '✗';
  if (typeof val === 'string' && val.length > 60) return val.slice(0, 57) + '…';
  return val;
}
</script>
