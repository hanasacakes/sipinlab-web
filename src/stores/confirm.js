import { defineStore } from 'pinia'
import { ref } from 'vue'

// Pemakaian:
//   const konfirmasi = useConfirmStore()
//   const ya = await konfirmasi.tanya({ judul: 'Hapus alat', pesan: '...', teksYa: 'Hapus' })
//   if (!ya) return
export const useConfirmStore = defineStore('confirm', () => {
  const terbuka = ref(false)
  const opsi = ref({})
  let selesai = null

  function tanya(pengaturan = {}) {
    // Bila masih ada dialog terbuka, anggap dibatalkan
    if (selesai) selesai(false)
    opsi.value = {
      judul: 'Konfirmasi',
      pesan: '',
      teksYa: 'Ya',
      teksTidak: 'Batal',
      tone: 'danger', // primary | danger
      ...pengaturan,
    }
    terbuka.value = true
    return new Promise((resolve) => {
      selesai = resolve
    })
  }

  function jawab(nilai) {
    terbuka.value = false
    if (selesai) selesai(nilai)
    selesai = null
  }

  return { terbuka, opsi, tanya, jawab }
})
