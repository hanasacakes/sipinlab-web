// Pemisah kolom. Excel versi Indonesia kadang butuh ';' (ganti di sini bila perlu).
const PEMISAH = ','

// Setiap nilai dibungkus tanda kutip, dan tanda kutip di dalamnya digandakan
function sel(nilai) {
  const teks = String(nilai ?? '')
  return `"${teks.replace(/"/g, '""')}"`
}

export function buatCsv(kolom, baris) {
  const semua = [kolom, ...baris]
  return semua.map((b) => b.map(sel).join(PEMISAH)).join('\r\n')
}

// Mengunduh teks sebagai berkas. BOM (\uFEFF) agar Excel membaca UTF-8 dengan benar.
export function unduhFile(namaFile, isi) {
  const blob = new Blob([`\uFEFF${isi}`], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = namaFile
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
