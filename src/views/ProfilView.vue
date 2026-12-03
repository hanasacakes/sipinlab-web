<script setup>
import { useAuthStore } from '@/stores/auth'
const auth = useAuthStore()
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Profil</h1>
        <p>Informasi akun yang sedang masuk.</p>
      </div>
    </div>
    <div class="card">
      <p><strong>Nama:</strong> {{ auth.user?.name }}</p>
      <p><strong>Peran:</strong> {{ auth.user?.role }}</p>
    </div>
  </div>
</template>
