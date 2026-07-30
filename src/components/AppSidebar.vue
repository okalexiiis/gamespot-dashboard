<template>
  <aside class="sidebar">
    <div class="sidebar-logo">Spot<span>game</span> Admin</div>
    <nav>
      <div class="sidebar-section">Contenido</div>
      <RouterLink to="/juegos">🎮 Juegos</RouterLink>
      <RouterLink to="/trailers">🎬 Trailers</RouterLink>
      <RouterLink to="/noticias">📰 Noticias</RouterLink>
      <RouterLink to="/notificaciones">🔔 Notificaciones</RouterLink>
      <RouterLink to="/lanzamientos">🚀 Lanzamientos</RouterLink>

      <div class="sidebar-section">Catálogos</div>
      <RouterLink to="/generos">🎭 Géneros</RouterLink>
      <RouterLink to="/plataformas">🖥️ Plataformas</RouterLink>
      <RouterLink to="/categorias-trailer">🏷️ Categ. Trailer</RouterLink>
      <RouterLink to="/idiomas">🌍 Idiomas</RouterLink>

      <div class="sidebar-section">Usuarios</div>
      <RouterLink to="/usuarios">👤 Usuarios</RouterLink>
      <RouterLink to="/roles">🔑 Roles</RouterLink>

      <div class="sidebar-section">Sistema</div>
      <RouterLink to="/settings">⚙️ Configuración</RouterLink>
    </nav>
    <div class="sidebar-footer">
      <button class="btn btn-ghost btn-sm sidebar-logout" @click="logout">🚪 Cerrar sesión</button>
    </div>
  </aside>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { api } from '../services/api.js';

const router = useRouter();

async function logout() {
  try { await api.post('/auth/logout'); } catch {}
  localStorage.removeItem('gs_token');
  router.push('/login');
}
</script>
