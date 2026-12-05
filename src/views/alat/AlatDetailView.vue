<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getAlatById } from '@/services/alatService'
import { getPeminjaman } from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal } from '@/utils/format'
import BaseButton from '@/components/base/BaseButton.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import EmptyState from '@/components/base/EmptyState.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

// "id" dikirim oleh router (props: true)
const props = defineProps({ id: { type: String, required: true } })

const router = useRouter()
const alat = ref(null)
const riwayat = ref([])
const loading = ref(true)
const galat = ref('')

// Ambil seluruh peminjaman (per halaman), lalu saring yang milik alat ini
async function ambilRiwayat(idAlat) {
  // Halaman pertama sekaligus memberi tahu ada berapa halaman seluruhnya
  const pertama = await getPeminjaman({ page: 1, per_page: 50 })
  const semua = [...pertama.data]
  const halamanTerakhir = Math.min(pertama.meta?.last_page ?? 1, 20) // 20 = batas pengaman

  for (let halaman = 2; halaman <= halamanTerakhir; halaman++) {
    const hasil = await getPeminjaman({ page: halaman, per_page: 50 })
    semua.push(...hasil.data)
  }
  return semua.filter((p) => (p.alat?.id ?? p.alat_id) === idAlat)
}

onMounted(async () => {
  try {
    alat.value = await getAlatById(props.id)
    riwayat.value = await ambilRiwayat(alat.value.id)
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>{{ alat?.nama ?? 'Detail Alat' }}</h1>
        <p v-if="alat">{{ alat.kode }} · {{ alat.merek || 'Tanpa merek' }}</p>
      </div>
      <div class="header-actions">
        <BaseButton variant="secondary" @click="router.push({ name: 'alat' })">Kembali</BaseButton>
        <BaseButton v-if="alat" @click="router.push(`/alat/${alat.id}/ubah`)">Ubah</BaseButton>
      </div>
    </div>

    <AlertMessage :message="galat" />
    <p v-if="loading" class="text-muted">Memuat data…</p>

    <template v-if="alat">
      <section class="card">
        <h3 class="card-title">Informasi alat</h3>
        <dl class="detail-grid">
          <div><dt>Kode</dt><dd>{{ alat.kode }}</dd></div>
          <div><dt>Kategori</dt><dd>{{ alat.kategori?.nama ?? '–' }}</dd></div>
          <div><dt>Merek</dt><dd>{{ alat.merek || '–' }}</dd></div>
          <div><dt>Lokasi penyimpanan</dt><dd>{{ alat.lokasi || '–' }}</dd></div>
          <div><dt>Jumlah total</dt><dd>{{ alat.jumlah_total }} unit</dd></div>
          <div>
            <dt>Tersedia</dt>
            <dd>{{ alat.jumlah_tersedia }} unit ({{ alat.jumlah_total - alat.jumlah_tersedia }} sedang dipinjam)</dd>
          </div>
          <div><dt>Kondisi</dt><dd><StatusBadge :value="alat.kondisi" /></dd></div>
          <div class="full"><dt>Keterangan</dt><dd>{{ alat.keterangan || '–' }}</dd></div>
        </dl>
      </section>

      <section class="card riwayat">
        <h3 class="card-title">Riwayat peminjaman</h3>
        <div v-if="riwayat.length" class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Kode</th><th>Peminjam</th><th>NIM</th>
                <th class="text-right">Jumlah</th><th>Tgl pinjam</th>
                <th>Rencana kembali</th><th>Tgl kembali</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in riwayat" :key="p.id">
                <td><code>{{ p.kode }}</code></td>
                <td>{{ p.nama_peminjam }}</td>
                <td>{{ p.nim }}</td>
                <td class="text-right">{{ p.jumlah }}</td>
                <td>{{ formatTanggal(p.tanggal_pinjam) }}</td>
                <td>{{ formatTanggal(p.tanggal_kembali_rencana) }}</td>
                <td>{{ formatTanggal(p.tanggal_kembali) }}</td>
                <td><StatusBadge :value="p.terlambat ? 'terlambat' : p.status" /></td>
              </tr>
            </tbody>
          </table>
        </div>
        <EmptyState v-else title="Belum ada riwayat" message="Alat ini belum pernah dipinjam." />
      </section>
    </template>
  </div>
</template>

<style scoped>
.header-actions { display: flex; gap: var(--space-2); }
.detail-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4); margin: 0; }
.detail-grid dt { font-size: var(--font-size-xs); color: var(--color-text-muted); margin-bottom: 2px; }
.detail-grid dd { margin: 0; font-weight: 500; }
.detail-grid .full { grid-column: 1 / -1; }
.riwayat { margin-top: var(--space-4); }
code { font-size: var(--font-size-xs); background: var(--color-bg); padding: 2px 6px; border-radius: var(--radius-sm); }
@media (max-width: 600px) { .detail-grid { grid-template-columns: 1fr; } }
</style>
