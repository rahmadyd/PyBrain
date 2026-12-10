import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  Gamepad2,
  Loader2,
  Package,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { usePackages } from '../context/PackageContext'
import { cn } from '../lib/utils'

export function GenerateQuestionsPage() {
  const {
    slots,
    capacity,
    activeId,
    models,
    loading,
    loadingModels,
    generating,
    error,
    refresh,
    loadModels,
    generate,
    remove,
    selectPackage,
  } = usePackages()

  const [model, setModel] = useState('')
  const [name, setName] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    void loadModels()
  }, [loadModels])

  useEffect(() => {
    if (!model && models.length > 0) setModel(models[0])
  }, [models, model])

  const savedPackages = slots
    .map((pkg, index) => (pkg ? { pkg, slotNumber: index + 1 } : null))
    .filter((item): item is { pkg: NonNullable<typeof item>['pkg']; slotNumber: number } => item !== null)

  const used = savedPackages.length
  const full = used >= capacity
  const message = localError || error

  async function handleGenerate() {
    if (!model || generating || full) return
    setLocalError(null)
    setSuccessMsg(null)
    try {
      const created = await generate(model, name.trim() || undefined)
      setName('')
      setSuccessMsg(`Paket "${created.name}" berhasil dibuat dan disimpan!`)
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Gagal membuat paket soal.')
    }
  }

  async function handleDelete(id: string, pkgName: string) {
    setLocalError(null)
    setSuccessMsg(null)
    setDeletingId(id)
    try {
      await remove(id)
      setSuccessMsg(`Paket "${pkgName}" berhasil dihapus.`)
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Gagal menghapus paket.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-500">
          <Sparkles size={14} /> Generator AI
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Generate Soal</h1>
        <p className="text-sm text-muted">
          Buat paket soal Python baru menggunakan AI, lalu simpan ke slot paket ({used}/{capacity} terpakai)
          untuk dimainkan di Arcade.
        </p>
      </header>

      <section className="rounded-2xl border border-line bg-surface p-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="gen-model" className="text-xs font-medium text-muted">
                Model AI (NVIDIA)
              </label>
              <button
                type="button"
                onClick={() => void loadModels()}
                disabled={loadingModels}
                className="inline-flex items-center gap-1 text-[11px] text-brand-500 hover:underline disabled:opacity-50"
              >
                <RefreshCw size={11} className={loadingModels ? 'animate-spin' : ''} />
                Muat ulang
              </button>
            </div>
            <select
              id="gen-model"
              value={model}
              onChange={(event) => setModel(event.target.value)}
              disabled={loadingModels || models.length === 0}
              className="w-full rounded-xl border border-line bg-surface-2/40 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 disabled:opacity-60"
            >
              {models.length === 0 && (
                <option value="">
                  {loadingModels ? 'Memuat model...' : 'Belum ada model tersedia'}
                </option>
              )}
              {models.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="gen-name" className="mb-1.5 block text-xs font-medium text-muted">
              Nama paket (opsional)
            </label>
            <input
              id="gen-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={60}
              placeholder="Contoh: Paket ulangan dasar"
              className="w-full rounded-xl border border-line bg-surface-2/40 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500"
            />
          </div>
        </div>

        {message && (
          <div className="flex items-start gap-2 rounded-xl border border-bad/30 bg-bad/10 p-3 text-xs text-bad">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span className="leading-relaxed">{message}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-good/30 bg-good/10 p-3 text-xs text-good">
            <CheckCircle2 size={15} className="shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {full && (
          <div className="flex items-start gap-2 rounded-xl border border-sun-500/30 bg-sun-500/10 p-3 text-xs text-sun-600 dark:text-sun-400">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>
              Semua slot paket ({used}/{capacity}) sudah penuh. Hapus salah satu paket di bawah terlebih
              dahulu jika ingin generate soal baru.
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-xs text-muted">
            {generating
              ? 'AI sedang menyusun soal untuk semua kategori (bisa memakan waktu hingga 55 detik)...'
              : 'Paket baru otomatis masuk ke slot kosong dan langsung aktif.'}
          </span>
          <button
            type="button"
            onClick={() => void handleGenerate()}
            disabled={!model || generating || full}
            className="btn-primary"
          >
            {generating ? (
              <>
                <Loader2 size={15} className="animate-spin" /> Membuat soal...
              </>
            ) : (
              <>
                <Sparkles size={15} /> Generate Paket Soal
              </>
            )}
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package size={16} className="text-brand-500" />
            <h2 className="text-base font-semibold text-ink">
              Daftar Paket Soal ({used}/{capacity})
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={loading}
              className="btn-secondary h-8 px-3 text-xs"
            >
              <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
            <Link to="/arcade" className="btn-secondary h-8 px-3 text-xs">
              <Gamepad2 size={12} /> Ke Arcade
            </Link>
          </div>
        </div>

        {loading && savedPackages.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted">Memuat daftar paket...</p>
        ) : savedPackages.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted">
            Belum ada paket soal tersimpan. Generate paket pertamamu di atas!
          </p>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {savedPackages.map(({ pkg, slotNumber }) => {
              const isActive = activeId === pkg.id
              const isDeleting = deletingId === pkg.id
              return (
                <div
                  key={pkg.id}
                  className={cn(
                    'flex items-center justify-between gap-3 rounded-xl border p-3 transition',
                    isActive ? 'border-brand-500 bg-brand-500/5' : 'border-line bg-surface-2/30',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => selectPackage(pkg.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-surface-2 px-1.5 py-0.5 text-[10px] font-semibold text-muted">
                        Slot {slotNumber}
                      </span>
                      <span className="truncate text-sm font-medium text-ink">{pkg.name}</span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-muted">
                      {pkg.model} · {isActive ? 'Aktif di Arcade' : 'Klik untuk aktifkan'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDelete(pkg.id, pkg.name)}
                    disabled={isDeleting}
                    title={`Hapus ${pkg.name}`}
                    aria-label={`Hapus ${pkg.name}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line text-muted transition hover:border-bad/40 hover:bg-bad/10 hover:text-bad disabled:opacity-50"
                  >
                    {isDeleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
