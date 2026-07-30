import { createRouter, createWebHashHistory } from 'vue-router';

import LoginView             from '../views/LoginView.vue';
import SettingsView          from '../views/SettingsView.vue';
import JuegosView            from '../views/JuegosView.vue';
import GenerosView           from '../views/GenerosView.vue';
import PlataformasView       from '../views/PlataformasView.vue';
import TrailersView          from '../views/TrailersView.vue';
import NoticiasView          from '../views/NoticiasView.vue';
import LanzamientosView      from '../views/LanzamientosView.vue';
import UsuariosView          from '../views/UsuariosView.vue';
import RolesView             from '../views/RolesView.vue';
import IdiomasView           from '../views/IdiomasView.vue';
import CategoriasTrailerView  from '../views/CategoriasTrailerView.vue';
import NotificacionesView    from '../views/NotificacionesView.vue';

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/login',                 name: 'login',    component: LoginView, meta: { public: true } },
    { path: '/',                      redirect: '/juegos' },
    { path: '/settings',              component: SettingsView },
    { path: '/juegos',                component: JuegosView },
    { path: '/generos',               component: GenerosView },
    { path: '/plataformas',           component: PlataformasView },
    { path: '/trailers',              component: TrailersView },
    { path: '/noticias',              component: NoticiasView },
    { path: '/lanzamientos',          component: LanzamientosView },
    { path: '/usuarios',              component: UsuariosView },
    { path: '/roles',                 component: RolesView },
    { path: '/idiomas',               component: IdiomasView },
    { path: '/categorias-trailer',    component: CategoriasTrailerView },
    { path: '/notificaciones',        component: NotificacionesView },
  ],
});

router.beforeEach((to) => {
  if (!to.meta.public && !localStorage.getItem('gs_token')) {
    return { path: '/login', query: { redirect: to.fullPath } };
  }
});

export default router;
