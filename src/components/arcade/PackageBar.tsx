import { useState } from 'react'
import { Package, Sparkles, Trash2 } from 'lucide-react'
import { usePackages } from '../../context/PackageContext'
import { GeneratePackageModal } from './GeneratePackageModal'
import { cn } from '../../lib/utils'

const DEFAULT_VALUE = '__default__'

export function PackageBar() {
  const { slots, capacity, activeId, activePackage, selectPackage, remove, backendAvailable } =
    usePackages()
  const [open, setOpen] = useState(false)
  const used = slots.filter(Boolean).length

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <div className="relative">
        <Package
          size={14}
          className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted"
        />
        <select
          aria-label="Pilih paket soal"
          value={activeId ?? DEFAULT_VALUE}
          onChange={(event) =>
            selectPackage(event.target.value === DEFAULT_VALUE ? null : event.target.value)
          }
          className="h-9 max-w-[15rem] appearance-none rounded-xl border border-line bg-surface pl-8 pr-8 text-xs font-medium text-ink outline-none transition focus:border-brand-500"
        >
          <option value={DEFAULT_VALUE}>Paket bawaan</option>
          {Array.from({ length: capacity }, (_, index) => {
            const slot = slots[index]
            if (!slot) {
              return (
                <option key={`empty-${index}`} value={`__empty-${index}`} disabled>
                  Slot {index + 1} · kosong
                </option>
              )
            }
            return (
              <option key={slot.id} value={slot.id}>
                Slot {index + 1} · {slot.name}
              </option>
            )
          })}
        </select>
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-muted">
          ▾
        </span>
      </div>

      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={!backendAvailable}
        title={backendAvailable ? 'Generate paket soal baru' : 'Backend paket belum tersedia'}
        className={cn('btn-primary h-9 text-xs', !backendAvailable && 'opacity-60')}
      >
        <Sparkles size={14} /> Generate
      </button>

      {activePackage && (
        <button
          type="button"
          onClick={() => {
            void remove(activePackage.id).catch(() => undefined)
          }}
          title="Hapus paket aktif"
          aria-label="Hapus paket aktif"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-line text-muted transition hover:border-bad/40 hover:text-bad"
        >
          <Trash2 size={14} />
        </button>
      )}

      <span className="text-[10px] font-medium text-muted">
        {used}/{capacity} paket
      </span>

      <GeneratePackageModal open={open} onClose={() => setOpen(false)} />
    </div>
  )
}
