<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import { getPeminjaman, kembalikanPeminjaman } from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal, hariTerlambat, tanggalInput } from '@/utils/format'
import { buatCsv, unduhFile } from '@/utils/csv'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import PaginationBar from '@/components/base/PaginationBar.vue'
import EmptyState from '@/components/base/EmptyState.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const router = useRouter()
const toast = useToastStore()

const tabs = [
  { value: '', label: 'Semua' },
  { value: 'dipinjam', label: 'Dipinjam' },
  { value: 'terlambat', label: 'Terlambat' },
  { value: 'dikembalikan', label: 'Dikembalikan' },
]

const daftar = ref([])
const meta = ref({ current_page: 1, last_page: 1, total: 0 })
const filter = reactive({ status: '', search: '', page: 1 })
const loading = ref(false)
const galat = ref('')
const prosesId = ref(null) // id baris yang sedang diproses pengembaliannya
const mengunduh = ref(false)

async function muat() {
  loading.value = true
  galat.value = ''
  try {
    const hasil = await getPeminjaman({ ...filter, per_page: 8 })
    daftar.value = hasil.data
    meta.value = hasil.meta
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}

function pilihTab(status) {
  filter.status = status
  filter.page = 1
  muat()
}

function gantiHalaman(halaman) {
  filter.page = halaman
  muat()
}

// Debounce pencarian, sama seperti di daftar alat
let penunda
watch(
  () => filter.search,
  () => {
    clearTimeout(penunda)
    penunda = setTimeout(() => {
      filter.page = 1
      muat()
    }, 400)
  },
)

async function kembalikan(p) {
  if (!confirm(`Catat pengembalian ${p.jumlah} unit ${p.alat.nama} dari ${p.nama_peminjam}?`)) return
  prosesId.value = p.id
  try {
    const hasil = await kembalikanPeminjaman(p.id)
    toast.success(hasil.message)
    muat()
  } catch (error) {
    toast.error(pesanGalat(error))
  } finally {
    prosesId.value = null
  }
}

const KOLOM_CSV = [
  'Kode', 'Peminjam', 'NIM', 'Alat', 'Kode alat', 'Jumlah',
  'Tanggal pinjam', 'Rencana kembali', 'Tanggal kembali', 'Status', 'Terlambat (hari)', 'Catatan',
]

async function unduhCsv() {
  mengunduh.value = true
  try {
    // Ambil semua halaman sesuai tab dan pencarian yang sedang aktif
    const params = { status: filter.status, search: filter.search, per_page: 50 }
    const pertama = await getPeminjaman({ ...params, page: 1 })
    const semua = [...pertama.data]
    const halamanTerakhir = Math.min(pertama.meta?.last_page ?? 1, 20) // 20 = batas pengaman
    for (let halaman = 2; halaman <= halamanTerakhir; halaman++) {
      const hasil = await getPeminjaman({ ...params, page: halaman })
      semua.push(...hasil.data)
    }

    if (semua.length === 0) {
      toast.error('Tidak ada data untuk diunduh.')
      return
    }

    const baris = semua.map((p) => [
      p.kode, p.nama_peminjam, p.nim, p.alat?.nama, p.alat?.kode, p.jumlah,
      p.tanggal_pinjam, p.tanggal_kembali_rencana, p.tanggal_kembali ?? '',
      p.terlambat ? 'terlambat' : p.status,
      p.terlambat ? hariTerlambat(p.tanggal_kembali_rencana) : 0,
      p.catatan ?? '',
    ])
    unduhFile(`peminjaman-${filter.status || 'semua'}-${tanggalInput()}.csv`, buatCsv(KOLOM_CSV, baris))
    toast.success(`${semua.length} data berhasil diunduh.`)
  } catch (error) {
    toast.error(pesanGalat(error))
  } finally {
    mengunduh.value = false
  }
}

onMounted(muat)
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Peminjaman</h1>
        <p>Catat dan pantau peminjaman alat.</p>
      </div>
      <div class="header-actions">
        <BaseButton variant="secondary" :loading="mengunduh" @click="unduhCsv">Unduh CSV</BaseButton>
        <BaseButton @click="router.push('/peminjaman/tambah')">
          <AppIcon name="plus" :size="18" /> Catat Peminjaman
        </BaseButton>
      </div>
    </div>

    <section class="card">
      <div class="tabs" role="tablist">
        <button v-for="t in tabs" :key="t.value" role="tab" class="tab"
          :class="{ active: filter.status === t.value }" @click="pilihTab(t.value)">
          {{ t.label }}
        </button>
      </div>

      <div class="toolbar">
        <BaseInput v-model="filter.search" placeholder="Cari kode, nama peminjam, NIM, atau alat…" />
      </div>

      <AlertMessage :message="galat" />

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Kode</th><th>Peminjam</th><th>Alat</th><th>Tgl pinjam</th>
              <th>Rencana kembali</th><th class="text-right">Terlambat (hari)</th><th>Status</th><th class="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody :class="{ memuat: loading }">
            <tr v-for="p in daftar" :key="p.id">
              <td><code>{{ p.kode }}</code></td>
              <td>
                <strong>{{ p.nama_peminjam }}</strong>
                <div class="text-muted">{{ p.nim }}</div>
              </td>
              <td>{{ p.alat?.nama }} <span class="text-muted">× {{ p.jumlah }}</span></td>
              <td class="nowrap">{{ formatTanggal(p.tanggal_pinjam) }}</td>
              <td class="nowrap">
                {{ formatTanggal(p.tanggal_kembali_rencana) }}
                <div v-if="p.tanggal_kembali" class="text-muted">Kembali {{ formatTanggal(p.tanggal_kembali) }}</div>
              </td>
              <td class="text-right nowrap">{{ p.terlambat ? `${hariTerlambat(p.tanggal_kembali_rencana)} hari` : '–' }}</td>
              <td><StatusBadge :value="p.terlambat ? 'terlambat' : p.status" /></td>
              <td>
                <div class="actions">
                  <BaseButton variant="secondary" size="sm"
                    @click="router.push({ name: 'peminjaman-bukti', params: { id: p.id }, query: { cetak: 1 } })">
                    Cetak
                  </BaseButton>
                  <BaseButton v-if="p.status === 'dipinjam'" variant="secondary" size="sm"
                    :loading="prosesId === p.id" @click="kembalikan(p)">
                    <AppIcon name="undo" :size="16" /> Kembalikan
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <EmptyState v-if="!loading && !galat && daftar.length === 0" message="Belum ada data peminjaman." />
      <PaginationBar :meta="meta" @change="gantiHalaman" />
    </section>
  </div>
</template>

<style scoped>
.tabs { display: flex; gap: var(--space-1); border-bottom: 1px solid var(--color-border); margin-bottom: var(--space-4); overflow-x: auto; }
.tab {
  border: 0; background: none; padding: var(--space-2) var(--space-4); font-weight: 600;
  color: var(--color-text-muted); border-bottom: 2px solid transparent; cursor: pointer; white-space: nowrap;
}
.tab.active { color: var(--color-primary); border-bottom-color: var(--color-primary); }
.memuat { opacity: 0.5; }
code { white-space: nowrap; font-size: var(--font-size-xs); background: var(--color-bg); padding: 2px 6px; border-radius: var(--radius-sm); }
.header-actions { display: flex; gap: var(--space-2); flex-wrap: wrap; }
</style>
