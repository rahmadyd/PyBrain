import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BookA, Search, X } from 'lucide-react'
import { GLOSSARY } from '../data/glossary'
import { PageHeader } from '../components/layout/AppShell'
import { CodeBlock } from '../components/ui/CodeBlock'
import { cn } from '../lib/utils'

export function GlossaryPage() {
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [tag, setTag] = useState<string | null>(null)

  const tags = useMemo(
    () => Array.from(new Set(GLOSSARY.flatMap((g) => g.tags))).sort(),
    [],
  )

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    return GLOSSARY.filter((entry) => {
      const matchesQuery =
        !q ||
        entry.term.toLowerCase().includes(q) ||
        entry.definition.toLowerCase().includes(q) ||
        entry.tags.some((t) => t.includes(q))
      const matchesTag = !tag || entry.tags.includes(tag)
      return matchesQuery && matchesTag
    }).sort((a, b) => a.term.localeCompare(b.term))
  }, [query, tag])

  return (
    <div>
      <PageHeader
        eyebrow="Glosarium"
        title="Kamus istilah Python"
        description="Istilah programming dijelaskan dengan bahasa sederhana, lengkap dengan contoh. Klik istilah dari pelajaran untuk langsung mencarinya di sini."
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari istilah, misalnya: fungsi, tuple, scope..."
            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-9 pr-9 text-sm outline-none placeholder:text-muted/70 focus:border-brand-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted hover:text-ink"
              aria-label="Hapus pencarian"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <span className="shrink-0 text-xs text-muted">{filtered.length} istilah</span>
      </div>

      <div className="mb-5 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setTag(null)}
          className={cn('chip transition', !tag && 'border-brand-500/50 bg-brand-500/10 text-brand-600 dark:text-brand-300')}
        >
          Semua
        </button>
        {tags.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTag(tag === t ? null : t)}
            className={cn('chip transition hover:text-ink', tag === t && 'border-brand-500/50 bg-brand-500/10 text-brand-600 dark:text-brand-300')}
          >
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card p-8 text-center">
          <BookA size={26} className="mx-auto text-muted" />
          <p className="mt-2 text-sm font-semibold">Istilah tidak ditemukan</p>
          <p className="mt-1 text-xs text-muted">Coba kata kunci lain, misalnya "list" atau "return".</p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((entry) => (
            <article
              key={entry.term}
              id={`term-${entry.term.toLowerCase().replace(/\s+/g, '-')}`}
              className="card scroll-mt-4 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-bold">{entry.term}</h2>
                <div className="flex flex-wrap justify-end gap-1">
                  {entry.tags.slice(0, 2).map((t) => (
                    <span key={t} className="rounded-full bg-surface-2 px-2 py-0.5 text-[9px] uppercase tracking-wide text-muted">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted">{entry.definition}</p>
              {entry.example && <CodeBlock code={entry.example} className="mt-2.5" compact copyable={false} />}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
