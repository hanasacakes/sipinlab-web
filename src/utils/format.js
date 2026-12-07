// Format tanggal "2026-11-22" menjadi "22 Nov 2026"
export function formatTanggal(tanggal) {
  if (!tanggal) return '–'
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    .format(new Date(`${tanggal}T00:00:00`))
}

// Tanggal hari ini (+ n hari) dalam format yang diterima <input type="date">
export function tanggalInput(tambahHari = 0) {
  const d = new Date()
  d.setDate(d.getDate() + tambahHari)
  const bulan = String(d.getMonth() + 1).padStart(2, '0')
  const hari = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${bulan}-${hari}`
}

export const opsiKondisi = [
  { value: 'baik', label: 'Baik' },
  { value: 'rusak_ringan', label: 'Rusak ringan' },
  { value: 'rusak_berat', label: 'Rusak berat' },
]

// Jumlah hari keterlambatan: selisih antara hari ini dan tanggal rencana kembali.
// Mengembalikan 0 bila belum lewat.
export function hariTerlambat(tanggalRencana) {
  if (!tanggalRencana) return 0
  const rencana = new Date(`${tanggalRencana}T00:00:00`)
  const hariIni = new Date()
  hariIni.setHours(0, 0, 0, 0)
  const selisih = Math.round((hariIni - rencana) / 86400000)
  return selisih > 0 ? selisih : 0
}
