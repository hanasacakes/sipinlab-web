<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppIcon from '@/components/base/AppIcon.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'

defineProps({ title: { type: String, default: '' } })
const emit = defineEmits(['toggle-menu'])

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const crumbs = computed(() =>
  route.matched
    .filter((r) => r.meta?.title)
    .map((r) => ({ title: r.meta.title, to: r.path || '/' })),
)

async function keluar() {
  await auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <header class="topbar">
    <button class="menu-btn" aria-label="Buka menu" @click="emit('toggle-menu')">
      <AppIcon name="menu" />
    </button>

    <div class="title-wrap">
      <h2 class="title">{{ title }}</h2>
      <nav class="crumbs" aria-label="Breadcrumb">
        <RouterLink to="/">Beranda</RouterLink>
        <template v-for="c in crumbs" :key="c.to">
          <span> / </span>
          <span>{{ c.title }}</span>
        </template>
      </nav>
    </div>

    <div class="user">
      <div class="user-info">
        <strong>{{ auth.user?.name }}</strong>
        <StatusBadge v-if="auth.user" :value="auth.user.role" />
      </div>
      <div class="avatar" aria-hidden="true">{{ auth.initials }}</div>
      <button class="logout" title="Keluar" @click="keluar">
        <AppIcon name="logout" />
        <span>Keluar</span>
      </button>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  height: var(--topbar-height); display: flex; align-items: center; gap: var(--space-3);
  padding: 0 var(--space-5); background: var(--color-surface);
  border-bottom: 1px solid var(--color-border); position: sticky; top: 0; z-index: 20;
}
.menu-btn { display: none; border: 0; background: none; cursor: pointer; color: var(--color-text); }
.title-wrap { display: flex; flex-direction: column; line-height: 1.2; }
.title { font-size: var(--font-size-md); font-weight: 600; color: var(--color-text-muted); }
.crumbs { font-size: var(--font-size-xs); color: var(--color-text-muted); }
.crumbs a { color: var(--color-primary); }
.user { margin-left: auto; display: flex; align-items: center; gap: var(--space-3); }
.user-info { display: flex; flex-direction: column; align-items: flex-end; line-height: 1.3; }
.avatar {
  width: 36px; height: 36px; border-radius: 50%; background: var(--color-primary-soft);
  color: var(--color-primary); display: grid; place-items: center; font-weight: 700;
}
.logout {
  display: flex; align-items: center; gap: 6px; border: 1px solid var(--color-border);
  background: var(--color-surface); border-radius: var(--radius-md); padding: 6px 10px;
  cursor: pointer; color: var(--color-text-muted);
}
.logout:hover { color: var(--color-danger); border-color: var(--color-danger); }
@media (max-width: 960px) { .menu-btn { display: block; } }
@media (max-width: 600px) {
  .user-info, .logout span { display: none; }
  .topbar { padding: 0 var(--space-4); }
}
</style>
