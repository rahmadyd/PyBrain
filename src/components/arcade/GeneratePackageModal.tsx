import { useEffect, useState } from 'react'
import { AlertCircle, Loader2, Sparkles } from 'lucide-react'
import { Modal } from '../ui/Extras'
import { usePackages } from '../../context/PackageContext'

interface GeneratePackageModalProps {
  open: boolean
  onClose: () => void
}

export function GeneratePackageModal({ open, onClose }: GeneratePackageModalProps) {
  const { models, loadingModels, generating, error, loadModels, generate, slots, capacity } =
    usePackages()
  const [model, setModel] = useState('')
  const [name, setName] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)

  useEffect(() => {
    if (open) void loadModels()
  }, [open, loadModels])

  useEffect(() => {
    if (open && !model && models.length > 0) setModel(models[0])
  }, [open, models, model])

  const used = slots.filter(Boolean).length
  const full = used >= capacity
  const message = localError || error

  async function handleGenerate() {
    if (!model || generating) return
    setLocalError(null)
    try {
      await generate(model, name.trim() || undefined)
      setName('')
      onClose()
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Gagal membuat paket soal.')
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Generate paket soal">
      <div className="space-y-4 text-sm">
        <p className="text-xs leading-relaxed text-muted">
          Soal dibuat oleh AI dari model NVIDIA pilihanmu, lalu disimpan permanen ke salah satu dari{' '}
          {capacity} slot. Paket yang tersimpan bisa dipakai ulang kapan saja di seluruh kategori
          arcade.
        </p>

        <div>
          <label htmlFor="pkg-model" className="mb-1.5 block text-xs font-medium text-muted">
            Model AI
          </label>
          <select
            id="pkg-model"
            value={model}
            onChange={(event) => setModel(event.target.value)}
            disabled={loadingModels || models.length === 0}
            className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 disabled:opacity-60"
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
          {!loadingModels && models.length === 0 && (
            <p className="mt-1 text-[11px] text-muted">
              Pastikan NVIDIA_API_KEY sudah diatur di server agar daftar model muncul.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="pkg-name" className="mb-1.5 block text-xs font-medium text-muted">
            Nama paket (opsional)
          </label>
          <input
            id="pkg-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
            placeholder="Contoh: Paket ulangan dasar"
            className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500"
          />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-line bg-surface-2/50 px-3 py-2 text-xs text-muted">
          <span>Slot terpakai</span>
          <span className="font-semibold text-ink">
            {used}/{capacity}
          </span>
        </div>

        {message && (
          <div className="flex items-start gap-2 rounded-xl border border-bad/30 bg-bad/10 p-3 text-xs text-bad">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            <span className="leading-relaxed">{message}</span>
          </div>
        )}

        {generating && (
          <p className="text-[11px] text-muted">
            AI sedang menyusun soal untuk semua kategori. Proses ini bisa memakan waktu hingga
            semenit.
          </p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={generating}>
            Batal
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => void handleGenerate()}
            disabled={!model || generating || full}
          >
            {generating ? (
              <>
                <Loader2 size={14} className="animate-spin" /> Membuat...
              </>
            ) : (
              <>
                <Sparkles size={14} /> Generate paket
              </>
            )}
          </button>
        </div>
        {full && <p className="text-right text-[11px] text-bad">Semua slot penuh. Hapus paket lama dulu.</p>}
      </div>
    </Modal>
  )
}
