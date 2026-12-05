<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { deleteAlat, getAlat } from '@/services/alatService'
import { getKategori } from '@/services/kategoriService'
import { pesanGalat } from '@/utils/errors'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { useConfirmStore } from '@/stores/confirm'
import { opsiKondisi } from '@/utils/format'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import PaginationBar from '@/components/base/PaginationBar.vue'
import EmptyState from '@/components/base/EmptyState.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const toast = useToastStore()
const konfirmasi = useConfirmStore()

const daftarAlat = ref([])
const meta = ref({ current_page: 1, last_page: 1, total: 0 })
const opsiKategori = ref([])
const loading = ref(false)
const galat = ref('')

// Parameter pencarian yang dikirim ke API
const filter = reactive({
  search: route.query.search ?? '',
  kategori_id: route.query.kategori_id ?? '',
  kondisi: route.query.kondisi ?? '',
  page: Number(route.query.page) || 1,
})

// Simpan filter ke URL tanpa menambah riwayat peramban
function sinkronUrl() {
  const query = {}
  if (filter.search) query.search = filter.search
  if (filter.kategori_id !== '') query.kategori_id = filter.kategori_id
  if (filter.kondisi) query.kondisi = filter.kondisi
  if (filter.page > 1) query.page = filter.page
  router.replace({ query })
}

async function muatAlat() {
  loading.value = true
  galat.value = ''
  sinkronUrl()
  try {
    const hasil = await getAlat({ ...filter, per_page: 8 })
    daftarAlat.value = hasil.data
    meta.value = hasil.meta
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}

async function muatKategori() {
  const kategori = await getKategori()
  opsiKategori.value = kategori.map((k) => ({ value: k.id, label: k.nama }))
}

// Debounce: tunggu 400 ms setelah pengguna berhenti mengetik baru memanggil API
let penunda
watch(
  () => filter.search,
  () => {
    clearTimeout(penunda)
    penunda = setTimeout(() => {
      filter.page = 1
      muatAlat()
    }, 400)
  },
)

watch(
  () => [filter.kategori_id, filter.kondisi],
  () => {
    filter.page = 1
    muatAlat()
  },
)

function gantiHalaman(halaman) {
  filter.page = halaman
  muatAlat()
}

async function hapus(alat) {
    const ya = await konfirmasi.tanya({
    judul: 'Hapus alat',
    pesan: `Hapus alat "${alat.nama}"? Tindakan ini tidak dapat dibatalkan.`,
    teksYa: 'Hapus',
  })
  if (!ya) return
  try {
    const hasil = await deleteAlat(alat.id)
    toast.success(hasil.message)
    muatAlat()
  } catch (error) {
    toast.error(pesanGalat(error))
  }
}

onMounted(() => {
  muatAlat()
  muatKategori()
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Data Alat</h1>
        <p>Kelola inventaris alat laboratorium.</p>
      </div>
      <BaseButton @click="router.push('/alat/tambah')">
        <AppIcon name="plus" :size="18" /> Tambah Alat
      </BaseButton>
    </div>

    <section class="card">
      <div class="toolbar">
        <BaseInput v-model="filter.search" placeholder="Cari nama, kode, atau merek…" />
        <BaseSelect v-model="filter.kategori_id" :options="opsiKategori" placeholder="Semua kategori" />
        <BaseSelect v-model="filter.kondisi" :options="opsiKondisi" placeholder="Semua kondisi" />
      </div>

      <AlertMessage :message="galat" />

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Nama alat</th>
              <th>Kategori</th>
              <th>Lokasi</th>
              <th class="text-right">Tersedia</th>
              <th>Kondisi</th>
              <th class="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody :class="{ memuat: loading }">
            <tr v-for="alat in daftarAlat" :key="alat.id">
              <td><code>{{ alat.kode }}</code></td>
              <td>
                <strong>{{ alat.nama }}</strong>
                <div class="text-muted">{{ alat.merek }}</div>
              </td>
              <td>{{ alat.kategori?.nama }}</td>
              <td>{{ alat.lokasi }}</td>
              <td class="text-right">
                <strong :class="{ 'stok-habis': alat.jumlah_tersedia === 0 }">{{ alat.jumlah_tersedia }}</strong>
                <span class="text-muted"> / {{ alat.jumlah_total }}</span>
              </td>
              <td><StatusBadge :value="alat.kondisi" /></td>
              <td>
              <div class="actions">
                <BaseButton variant="secondary" size="sm" @click="router.push(`/alat/${alat.id}`)">Detail</BaseButton>
                <BaseButton variant="secondary" size="sm" @click="router.push(`/alat/${alat.id}/ubah`)">
                  <AppIcon name="edit" :size="16" /> Ubah
                </BaseButton>
                <BaseButton v-if="auth.isAdmin" variant="danger" size="sm" @click="hapus(alat)">
                  <AppIcon name="trash" :size="16" /> Hapus
                </BaseButton>
              </div>
            </td>
            </tr>
          </tbody>
        </table>
      </div>

      <EmptyState v-if="!loading && !galat && daftarAlat.length === 0"
        message="Coba ubah kata kunci atau filter kategori." />
      <PaginationBar :meta="meta" @change="gantiHalaman" />
    </section>
  </div>
</template>

<style scoped>
.memuat { opacity: 0.5; }
code { font-size: var(--font-size-xs); background: var(--color-bg); padding: 2px 6px; border-radius: var(--radius-sm); }
.stok-habis { color: var(--color-danger); }
</style>
