// Bagian 4 poin 3 (P12): data koleksi diambil dari API FastAPI + PostgreSQL
// (fetch), tidak lagi dari localStorage.
import { useEffect, useState } from 'react'
import { KoleksiContext } from './KoleksiContext.js'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function normalisasi(item) {
  return { ...item, id: String(item.id) }
}

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [kategori, setKategori] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function muat() {
      try {
        const [resItem, resKategori] = await Promise.all([
          fetch(`${API}/item`),
          fetch(`${API}/kategori`),
        ])
        if (!resItem.ok) throw new Error(`Gagal memuat data (status ${resItem.status})`)
        if (!resKategori.ok) throw new Error(`Gagal memuat kategori (status ${resKategori.status})`)
        setItems((await resItem.json()).map(normalisasi))
        setKategori(await resKategori.json())
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    muat()
  }, [])

  const tambah = async (itemBaru) => {
    const res = await fetch(`${API}/item`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        judul: itemBaru.judul,
        kategori_id: Number(itemBaru.kategori_id ?? itemBaru.kategoriId),
        kabupaten: itemBaru.kabupaten,
        harga_tiket: Number(itemBaru.hargaTiket ?? itemBaru.harga_tiket),
        jam_buka: itemBaru.jamBuka ?? itemBaru.jam_buka,
      }),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      const pesan = data?.detail?.[0]?.msg || data?.detail || `Gagal menyimpan (status ${res.status})`
      throw new Error(pesan)
    }
    const tersimpan = normalisasi(data)
    setItems((lama) => [...lama, tersimpan])
    return tersimpan
  }

  const hapus = async (id) => {
    const res = await fetch(`${API}/item/${id}`, { method: 'DELETE' })
    if (!res.ok && res.status !== 404) {
      throw new Error(`Gagal menghapus (status ${res.status})`)
    }
    setItems((lama) => lama.filter((item) => String(item.id) !== String(id)))
  }

  return (
    <KoleksiContext.Provider value={{ items, kategori, loading, error, tambah, hapus }}>
      {children}
    </KoleksiContext.Provider>
  )
}
