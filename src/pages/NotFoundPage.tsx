import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

export function NotFoundPage() {
  return (
    <div className="card mx-auto max-w-md p-8 text-center">
      <Compass size={32} className="mx-auto text-brand-500" />
      <h1 className="mt-3 text-xl font-extrabold">404 · Halaman tidak ditemukan</h1>
      <p className="mt-1.5 text-sm text-muted">
        Sepertinya kamu tersesat di dunia yang belum dibuka. Kembali ke beranda dan lanjutkan perjalanan.
      </p>
      <div className="mt-4 flex justify-center gap-2">
        <Link to="/" className="btn-primary">
          Ke Beranda
        </Link>
        <Link to="/learn" className="btn-secondary">
          Learning Center
        </Link>
      </div>
    </div>
  )
}
