import { useState } from 'react'
import { Eye } from 'lucide-react'
import { VISUALIZER_META } from '../data/visualizers'
import { Visualizer } from '../components/visualizer/Visualizer'
import { PageHeader } from '../components/layout/AppShell'
import { cn } from '../lib/utils'

export function VisualizersPage() {
  const [selected, setSelected] = useState(VISUALIZER_META[0].id)
  const active = VISUALIZER_META.find((v) => v.id === selected) ?? VISUALIZER_META[0]

  return (
    <div>
      <PageHeader
        eyebrow="Learning Center"
        title="Python Visualizer"
        description="Jangan cuma lihat output akhir. Amati setiap langkah: nilai variabel, kondisi yang dicek, iterasi loop, dan isi call stack."
      />

      <div className="no-scrollbar -mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {VISUALIZER_META.map((viz) => (
          <button
            key={viz.id}
            type="button"
            onClick={() => setSelected(viz.id)}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition',
              selected === viz.id
                ? 'border-brand-500/50 bg-brand-500/12 text-brand-600 dark:text-brand-300'
                : 'border-line bg-surface text-muted hover:text-ink',
            )}
          >
            <Eye size={12} />
            {viz.name}
          </button>
        ))}
      </div>

      <p className="mb-3 text-xs text-muted">{active.description}</p>
      <Visualizer id={selected} />
    </div>
  )
}
