
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../Hooks/useKoleksi.js'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Tambah() {
  const { tambah, kategori } = useKoleksi()
  const navigate = useNavigate()

  const [judul, setJudul] = useState('')
  const [kategoriId, setKategoriId] = useState('')
  const [kabupaten, setKabupaten] = useState('')
  const [hargaTiket, setHargaTiket] = useState('')
  const [jamBuka, setJamBuka] = useState('')
  const [error, setError] = useState('')
  const [memuatSaran, setMemuatSaran] = useState(false)
  const [galatSaran, setGalatSaran] = useState('')
  const [alasanSaran, setAlasanSaran] = useState('')
  const kendaliSaran = useRef(null)

  async function sarankanKategori() {
    if (!judul.trim()) {
      setError('Judul wisata wajib diisi.')
      return
    }
    kendaliSaran.current = new AbortController()
    setMemuatSaran(true)
    setGalatSaran('')
    setAlasanSaran('')
    try {
      const res = await fetch(`${API}/saran-kategori`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ judul: judul.trim(), kabupaten }),
        signal: kendaliSaran.current.signal,
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.detail?.[0]?.msg || data?.detail || `Gagal menyarankan (status ${res.status})`)
      const cocok = kategori.find((k) => k.nama === data.kategori)
      if (!cocok) throw new Error('Kategori saran tidak dikenal.')
      setKategoriId(String(cocok.id))
      setAlasanSaran(data.alasan)
    } catch (err) {
      if (err.name !== 'AbortError') setGalatSaran('Gagal menyarankan kategori. Coba lagi.')
    } finally {
      setMemuatSaran(false)
    }
  }

  function batalSarankan() {
    kendaliSaran.current?.abort()
  }

  async function handleSubmit(e) {
    e.preventDefault()

    if (!judul.trim()) {
      setError('Judul wisata wajib diisi.')
      return
    }

    try {
      await tambah({
        judul: judul.trim(),
        kategori_id: Number(kategoriId),
        kabupaten,
        hargaTiket: Number(hargaTiket),
        jamBuka
      })
      navigate('/koleksi')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <h1>Tambah Wisata</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="judul">Judul</label>
          <input
            id="judul"
            name="judul"
            type="text"
            value={judul}
            onChange={(e) => {
              setJudul(e.target.value)
              setError('')
            }}
          />
        </div>

        <div>
          <label htmlFor="kategori">Kategori</label>
          <select
            id="kategori"
            name="kategori"
            value={kategoriId}
            onChange={(e) => setKategoriId(e.target.value)}
          >
            <option value="">Pilih kategori</option>
            {kategori.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nama}
              </option>
            ))}
          </select>{' '}
          <button type="button" onClick={sarankanKategori} disabled={memuatSaran}>
            Sarankan Kategori (AI)
          </button>{' '}
          <button type="button" onClick={batalSarankan} disabled={!memuatSaran}>
            Batalkan
          </button>
          {memuatSaran && <p role="status">Menyarankan kategori, biasanya 5 sampai 15 detik…</p>}
          {galatSaran && <p role="alert">{galatSaran}</p>}
          {alasanSaran && (
            <p>
              Dibuat AI — periksa sebelum dipakai. Alasan: {alasanSaran}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="kabupaten">Kabupaten/Kota</label>
          <input
            id="kabupaten"
            name="kabupaten"
            type="text"
            value={kabupaten}
            onChange={(e) => setKabupaten(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="hargaTiket">Harga Tiket (Rp)</label>
          <input
            id="hargaTiket"
            name="hargaTiket"
            type="number"
            min="0"
            value={hargaTiket}
            onChange={(e) => setHargaTiket(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="jamBuka">Jam Buka</label>
          <input
            id="jamBuka"
            name="jamBuka"
            type="text"
            value={jamBuka}
            onChange={(e) => setJamBuka(e.target.value)}
          />
        </div>

        {error && <p role="alert">{error}</p>}

        <button type="submit">Simpan</button>
      </form>
    </section>
  )
}
