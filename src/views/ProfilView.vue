<script setup>
// Sementara memakai data tetap, sama seperti AppTopbar. Modul 6 menggantinya dengan Pinia.
const user = { name: "Admin Laboratorium", role: "admin" };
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
      <p><strong>Nama:</strong> {{ user.name }}</p>
      <p><strong>Peran:</strong> {{ user.role }}</p>
    </div>
  </div>
</template>
