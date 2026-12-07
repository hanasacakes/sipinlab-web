<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getPeminjamanById } from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal, hariTerlambat } from '@/utils/format'
import logo from '@/assets/logo.svg'
import BaseButton from '@/components/base/BaseButton.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

// "id" dikirim oleh router (props: true)
const props = defineProps({ id: { type: String, required: true } })

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const data = ref(null)
const galat = ref('')
const tanggalCetak = formatTanggal(new Date().toISOString().slice(0, 10))

const statusTeks = computed(() => {
  if (!data.value) return ''
  if (data.value.terlambat) return `Terlambat (${hariTerlambat(data.value.tanggal_kembali_rencana)} hari)`
  return data.value.status === 'dipinjam' ? 'Sedang dipinjam' : 'Sudah dikembalikan'
})

function cetak() {
  window.print()
}

onMounted(async () => {
  try {
    data.value = await getPeminjamanById(props.id)
    // Dibuka dari tombol Cetak di daftar (?cetak=1): langsung buka dialog cetak
    if (route.query.cetak) {
      router.replace({ query: {} }) // agar muat ulang halaman tidak mencetak lagi
      await nextTick()
      setTimeout(cetak, 300)
    }
  } catch (error) {
    galat.value = pesanGalat(error)
  }
})
</script>

<template>
  <div class="halaman">
    <div class="no-print toolbar-bukti">
      <BaseButton variant="secondary" @click="router.push({ name: 'peminjaman' })">Kembali</BaseButton>
      <BaseButton :disabled="!data" @click="cetak">Cetak</BaseButton>
    </div>

    <AlertMessage class="no-print" :message="galat" />

    <article v-if="data" class="bukti">
      <header class="kop">
        <img :src="logo" alt="" width="48" height="48" />
        <div>
          <h1>SIPINLAB</h1>
          <p>Bukti Peminjaman Alat Laboratorium</p>
        </div>
      </header>

      <p class="kode">{{ data.kode }}</p>

      <dl class="rincian">
        <div><dt>Nama peminjam</dt><dd>{{ data.nama_peminjam }}</dd></div>
        <div><dt>NIM</dt><dd>{{ data.nim }}</dd></div>
        <div><dt>Alat</dt><dd>{{ data.alat?.nama }} ({{ data.alat?.kode }})</dd></div>
        <div><dt>Jumlah</dt><dd>{{ data.jumlah }} unit</dd></div>
        <div><dt>Tanggal pinjam</dt><dd>{{ formatTanggal(data.tanggal_pinjam) }}</dd></div>
        <div><dt>Rencana kembali</dt><dd>{{ formatTanggal(data.tanggal_kembali_rencana) }}</dd></div>
        <div v-if="data.tanggal_kembali"><dt>Tanggal kembali</dt><dd>{{ formatTanggal(data.tanggal_kembali) }}</dd></div>
        <div><dt>Status</dt><dd>{{ statusTeks }}</dd></div>
        <div class="penuh"><dt>Catatan</dt><dd>{{ data.catatan || '–' }}</dd></div>
      </dl>

      <div class="ttd">
        <div>
          <p>Peminjam</p>
          <span class="garis"></span>
          <p>{{ data.nama_peminjam }}</p>
        </div>
        <div>
          <p>Petugas laboratorium</p>
          <span class="garis"></span>
          <p>{{ auth.user?.name }}</p>
        </div>
      </div>

      <p class="cetak-info">Dicetak pada {{ tanggalCetak }}</p>
    </article>
  </div>
</template>

<style scoped>
.halaman { max-width: 760px; margin: 0 auto; padding: var(--space-5) var(--space-4); }
.toolbar-bukti { display: flex; justify-content: space-between; margin-bottom: var(--space-4); }
.bukti {
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-lg, 12px); padding: var(--space-6, 32px);
}
.kop { display: flex; align-items: center; gap: var(--space-3); border-bottom: 2px solid var(--color-text); padding-bottom: var(--space-3); }
.kop h1 { margin: 0; font-size: 22px; letter-spacing: 0.04em; }
.kop p { margin: 0; color: var(--color-text-muted); }
.kode { font-family: monospace; font-size: 18px; font-weight: 700; margin: var(--space-4) 0; }
.rincian { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3) var(--space-5); margin: 0; }
.rincian dt { font-size: 12px; color: var(--color-text-muted); }
.rincian dd { margin: 0; font-weight: 600; }
.rincian .penuh { grid-column: 1 / -1; }
.ttd { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-6, 32px); margin-top: 48px; text-align: center; }
.ttd p { margin: 0; }
.garis { display: block; height: 72px; border-bottom: 1px solid var(--color-text); margin: 0 var(--space-4) var(--space-2); }
.cetak-info { margin: var(--space-5) 0 0; font-size: 12px; color: var(--color-text-muted); text-align: right; }

/* Gaya khusus saat dicetak */
@media print {
  .no-print { display: none !important; }
  .halaman { max-width: none; padding: 0; }
  .bukti { border: 0; border-radius: 0; padding: 0; }
}
</style>

<style>
/* Aturan @page dan latar putih harus global agar berlaku pada lembar cetak */
@page { margin: 16mm; }
@media print { body { background: #fff !important; } }
</style>
