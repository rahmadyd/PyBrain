import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownToLine, ArrowUpFromLine, Plus, Trash2 } from 'lucide-react'
import { Segmented } from '../ui/Extras'
import { cn } from '../../lib/utils'

type Mode = 'list' | 'stack' | 'queue'

let counter = 0
function nextLabel(prefix: string): string {
  counter += 1
  return `${prefix}-${counter}`
}

export function DataStructuresVisualizer() {
  const [mode, setMode] = useState<Mode>('list')
  const [list, setList] = useState<string[]>(['apel', 'jeruk', 'mangga'])
  const [stack, setStack] = useState<string[]>(['piring-1', 'piring-2'])
  const [queue, setQueue] = useState<string[]>(['tamu-1', 'tamu-2'])
  const [input, setInput] = useState('')
  const [message, setMessage] = useState('Pilih operasi untuk melihat perubahan struktur data.')

  const value = input.trim()

  function doList(action: 'append' | 'pop' | 'insert' | 'reverse' | 'sort') {
    setList((prev) => {
      const arr = [...prev]
      if (action === 'append') {
        const v = value || nextLabel('item')
        arr.push(v)
        setMessage(`append("${v}") menambahkan di akhir -> panjang menjadi ${arr.length}.`)
      } else if (action === 'pop') {
        if (arr.length === 0) {
          setMessage('List kosong, tidak ada yang bisa di-pop.')
          return prev
        }
        const v = arr.pop()
        setMessage(`pop() mengambil dan menghapus elemen terakhir: "${v}".`)
      } else if (action === 'insert') {
        const v = value || nextLabel('item')
        arr.splice(1, 0, v)
        setMessage(`insert(1, "${v}") menyisipkan di indeks 1. Elemen setelahnya bergeser.`)
      } else if (action === 'reverse') {
        arr.reverse()
        setMessage('reverse() membalik urutan list di tempat.')
      } else {
        arr.sort()
        setMessage('sort() mengurutkan list secara alfabetis/numerik.')
      }
      return arr
    })
    setInput('')
  }

  function pushStack() {
    const v = value || nextLabel('item')
    setStack((prev) => [...prev, v])
    setMessage(`push("${v}") menaruh elemen di puncak. Terakhir masuk, pertama keluar (LIFO).`)
    setInput('')
  }

  function popStack() {
    setStack((prev) => {
      if (prev.length === 0) {
        setMessage('Stack kosong.')
        return prev
      }
      const v = prev[prev.length - 1]
      setMessage(`pop() mengambil elemen puncak: "${v}". Elemen di bawahnya naik jadi puncak.`)
      return prev.slice(0, -1)
    })
  }

  function enqueue() {
    const v = value || nextLabel('tamu')
    setQueue((prev) => [...prev, v])
    setMessage(`enqueue("${v}") masuk dari belakang. Pertama masuk, pertama keluar (FIFO).`)
    setInput('')
  }

  function dequeue() {
    setQueue((prev) => {
      if (prev.length === 0) {
        setMessage('Queue kosong.')
        return prev
      }
      setMessage(`dequeue() mengeluarkan "${prev[0]}" dari depan.`)
      return prev.slice(1)
    })
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div>
          <h3 className="text-sm font-bold">Struktur Data Interaktif</h3>
          <p className="text-xs text-muted">Lakukan operasi nyata dan lihat perubahannya.</p>
        </div>
        <Segmented
          size="sm"
          value={mode}
          onChange={(m) => {
            setMode(m)
            setMessage('Pilih operasi untuk melihat perubahan struktur data.')
          }}
          options={[
            { value: 'list', label: 'List' },
            { value: 'stack', label: 'Stack' },
            { value: 'queue', label: 'Queue' },
          ]}
        />
      </div>

      <div className="grid gap-5 p-4 md:grid-cols-[1fr_auto]">
        <div className="min-h-44">
          {mode === 'list' && (
            <div>
              <div className="mb-1 flex gap-1.5 overflow-x-auto pb-1">
                {list.map((_, i) => (
                  <span
                    key={i}
                    className="min-w-16 rounded-t-md bg-surface-2 px-2 py-0.5 text-center font-mono text-[10px] text-muted"
                  >
                    [{i}]
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <AnimatePresence initial={false}>
                  {list.map((item, i) => (
                    <motion.span
                      key={`${item}-${i}`}
                      layout
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="min-w-16 rounded-lg border border-brand-500/25 bg-brand-500/10 px-3 py-2 text-center font-mono text-xs font-medium text-brand-700 dark:text-brand-200"
                    >
                      {item}
                    </motion.span>
                  ))}
                </AnimatePresence>
                {list.length === 0 && <span className="text-xs italic text-muted">List kosong</span>}
              </div>
              <p className="mt-3 font-mono text-[11px] text-muted">
                data[1:3] =&gt; {JSON.stringify(list.slice(1, 3))}
              </p>
            </div>
          )}

          {mode === 'stack' && (
            <div className="flex items-end gap-6">
              <div className="flex min-h-40 w-40 flex-col-reverse justify-start gap-1.5">
                <AnimatePresence initial={false}>
                  {stack.map((item, i) => (
                    <motion.div
                      key={`${item}-${i}`}
                      layout
                      initial={{ opacity: 0, y: -12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 30 }}
                      className={cn(
                        'rounded-lg border px-3 py-2 text-center font-mono text-xs',
                        i === stack.length - 1
                          ? 'border-mint-500/40 bg-mint-500/15 font-bold text-mint-600 dark:text-mint-300'
                          : 'border-line bg-surface-2 text-muted',
                      )}
                    >
                      {item}
                    </motion.div>
                  ))}
                </AnimatePresence>
                {stack.length === 0 && <span className="text-xs italic text-muted">Stack kosong</span>}
              </div>
              <div className="flex flex-col gap-2 text-[11px] text-muted">
                <span className="flex items-center gap-1">
                  <ArrowDownToLine size={13} /> push = masuk puncak
                </span>
                <span className="flex items-center gap-1">
                  <ArrowUpFromLine size={13} /> pop = keluar puncak
                </span>
                <span className="mt-2 max-w-40 rounded-md bg-surface-2 p-2 leading-relaxed">
                  Analogi: tumpukan piring. Yang terakhir ditaruh paling atas, dan itu yang pertama diambil.
                </span>
              </div>
            </div>
          )}

          {mode === 'queue' && (
            <div>
              <div className="mb-2 flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide text-muted">
                <span className="rounded bg-mint-500/15 px-1.5 py-0.5 text-mint-600 dark:text-mint-400">depan (keluar)</span>
                <span className="flex-1 border-t border-dashed border-line" />
                <span className="rounded bg-brand-500/15 px-1.5 py-0.5 text-brand-600 dark:text-brand-300">belakang (masuk)</span>
              </div>
              <div className="flex min-h-16 flex-wrap items-center gap-1.5">
                <AnimatePresence initial={false}>
                  {queue.map((item, i) => (
                    <motion.span
                      key={`${item}-${i}`}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, y: -16 }}
                      className={cn(
                        'rounded-lg border px-3 py-2 font-mono text-xs',
                        i === 0
                          ? 'border-mint-500/40 bg-mint-500/15 text-mint-600 dark:text-mint-300'
                          : 'border-line bg-surface-2 text-muted',
                      )}
                    >
                      {item}
                    </motion.span>
                  ))}
                </AnimatePresence>
                {queue.length === 0 && <span className="text-xs italic text-muted">Queue kosong</span>}
              </div>
              <p className="mt-3 max-w-md text-[11px] leading-relaxed text-muted">
                Analogi: antrean tiket. Yang datang lebih dulu dilayani lebih dulu (FIFO).
              </p>
            </div>
          )}
        </div>

        <div className="flex w-full flex-col gap-2 md:w-52">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return
              if (mode === 'list') doList('append')
              else if (mode === 'stack') pushStack()
              else enqueue()
            }}
            placeholder="Nilai baru (opsional)"
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs outline-none placeholder:text-muted/70 focus:border-brand-500"
          />
          {mode === 'list' && (
            <>
              <button type="button" className="btn-primary py-2 text-xs" onClick={() => doList('append')}>
                <Plus size={13} /> append()
              </button>
              <button type="button" className="btn-secondary py-2 text-xs" onClick={() => doList('pop')}>
                <Trash2 size={13} /> pop()
              </button>
              <button type="button" className="btn-secondary py-2 text-xs" onClick={() => doList('insert')}>
                insert(1, x)
              </button>
              <div className="flex gap-2">
                <button type="button" className="btn-secondary flex-1 py-1.5 text-[11px]" onClick={() => doList('reverse')}>
                  reverse()
                </button>
                <button type="button" className="btn-secondary flex-1 py-1.5 text-[11px]" onClick={() => doList('sort')}>
                  sort()
                </button>
              </div>
            </>
          )}
          {mode === 'stack' && (
            <>
              <button type="button" className="btn-primary py-2 text-xs" onClick={pushStack}>
                <ArrowDownToLine size={13} /> push()
              </button>
              <button type="button" className="btn-secondary py-2 text-xs" onClick={popStack}>
                <ArrowUpFromLine size={13} /> pop()
              </button>
            </>
          )}
          {mode === 'queue' && (
            <>
              <button type="button" className="btn-primary py-2 text-xs" onClick={enqueue}>
                <Plus size={13} /> enqueue()
              </button>
              <button type="button" className="btn-secondary py-2 text-xs" onClick={dequeue}>
                <Trash2 size={13} /> dequeue()
              </button>
            </>
          )}
        </div>
      </div>

      <p className="border-t border-line px-4 py-2.5 text-xs text-muted" aria-live="polite">
        {message}
      </p>
    </div>
  )
}
