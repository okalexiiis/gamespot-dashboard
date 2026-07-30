<template>
  <div>
    <div class="page-header">
      <h1 class="page-title">👤 Usuarios</h1>
    </div>
    <div v-if="error" class="error-banner">{{ error }}</div>

    <DataTable :columns="columns" :rows="rows" :loading="loading" id-key="idUsuario">
      <template #actions="{ row }">
        <button class="btn btn-ghost btn-sm" @click="openRoles(row)">Roles</button>
      </template>
    </DataTable>

    <!-- Roles sub-panel -->
    <div v-if="selectedUser" class="sub-panel">
      <div class="sub-panel-header">
        <h3>Roles de <strong>{{ selectedUser.nombre }}</strong></h3>
        <button class="btn btn-ghost btn-sm" @click="selectedUser = null">✕ Cerrar</button>
      </div>

      <div v-if="rolesError" class="error-banner">{{ rolesError }}</div>

      <div class="chip-row">
        <span v-for="r in assignedRoles" :key="r.idRol" class="chip chip-active">
          {{ r.nombre }}
          <button class="chip-remove" @click="removeRole(r.idRol)" title="Quitar rol">✕</button>
        </span>
        <span v-if="!assignedRoles.length" style="color:var(--muted); font-size:13px">Sin roles asignados</span>
      </div>

      <div class="sub-panel-add">
        <select v-model="selectedRoleId">
          <option value="">— Añadir rol —</option>
          <option v-for="r in availableRoles" :key="r.idRol" :value="r.idRol">{{ r.nombre }}</option>
        </select>
        <button class="btn btn-primary btn-sm" @click="addRole" :disabled="!selectedRoleId || rolesSaving">
          <span v-if="rolesSaving" class="spinner"></span> Añadir
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '../services/api.js';
import DataTable from '../components/DataTable.vue';

const columns = [
  { key: 'nombre',        label: 'Nombre' },
  { key: 'username',      label: 'Username' },
  { key: 'correo',        label: 'Correo' },
  { key: 'estado',        label: 'Estado' },
  { key: 'fechaRegistro', label: 'Registro' },
  { key: 'ultimaSesion',  label: 'Última sesión' },
];

const rows = ref([]); const loading = ref(false); const error = ref('');
const selectedUser = ref(null); const assignedRoles = ref([]); const allRoles = ref([]);
const rolesError = ref(''); const rolesSaving = ref(false); const selectedRoleId = ref('');

const availableRoles = computed(() => {
  const assigned = new Set(assignedRoles.value.map(r => r.idRol));
  return allRoles.value.filter(r => !assigned.has(r.idRol));
});

async function load() {
  loading.value = true; error.value = '';
  try { const r = await api.get('/usuarios'); rows.value = r.data ?? r; }
  catch (e) { error.value = e.message; }
  finally { loading.value = false; }
}
async function loadAllRoles() {
  try { const r = await api.get('/catalogs/roles'); allRoles.value = r.data ?? r; }
  catch {}
}
onMounted(() => { load(); loadAllRoles(); });

async function openRoles(user) {
  selectedUser.value = user; rolesError.value = ''; selectedRoleId.value = '';
  try { const r = await api.get(`/usuarios/${user.idUsuario}/roles`); assignedRoles.value = r.data ?? r; }
  catch (e) { rolesError.value = e.message; }
}
async function addRole() {
  if (!selectedRoleId.value) return;
  rolesSaving.value = true; rolesError.value = '';
  try {
    await api.post(`/usuarios/${selectedUser.value.idUsuario}/roles`, { idRol: selectedRoleId.value });
    selectedRoleId.value = '';
    const r = await api.get(`/usuarios/${selectedUser.value.idUsuario}/roles`);
    assignedRoles.value = r.data ?? r;
  } catch (e) { rolesError.value = e.message; }
  finally { rolesSaving.value = false; }
}
async function removeRole(idRol) {
  rolesError.value = '';
  try {
    await api.delete(`/usuarios/${selectedUser.value.idUsuario}/roles/${idRol}`);
    const r = await api.get(`/usuarios/${selectedUser.value.idUsuario}/roles`);
    assignedRoles.value = r.data ?? r;
  } catch (e) { rolesError.value = e.message; }
}
</script>
