import { useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { cn } from '../../lib/utils'

const KEYWORDS = new Set([
  'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or',
  'True', 'False', 'None', 'class', 'import', 'from', 'as', 'break', 'continue',
  'pass', 'try', 'except', 'finally', 'with', 'lambda', 'raise', 'is', 'global',
  'nonlocal', 'yield', 'assert', 'del', 'async', 'await',
])

const BUILTINS = new Set([
  'print', 'len', 'range', 'int', 'str', 'float', 'bool', 'list', 'dict', 'set',
  'tuple', 'input', 'sum', 'max', 'min', 'sorted', 'enumerate', 'zip', 'abs',
  'round', 'type', 'isinstance', 'append', 'pop', 'keys', 'values', 'items',
])

const TOKEN_RE =
  /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+)|([^\sA-Za-z0-9_])/g

function classify(word: string): string | null {
  if (KEYWORDS.has(word)) return 'text-brand-500 dark:text-brand-300 font-semibold'
  if (BUILTINS.has(word)) return 'text-mint-600 dark:text-mint-400'
  if (word === 'self') return 'text-berry-500 dark:text-berry-400 italic'
  if (/^[A-Z]/.test(word)) return 'text-sun-600 dark:text-sun-400'
  return null
}

function highlightLine(line: string, keyPrefix: string) {
  const nodes: React.ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  TOKEN_RE.lastIndex = 0
  while ((match = TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index))
    }
    const [full, comment, str, num, ident] = match
    const key = `${keyPrefix}-${match.index}`
    if (comment) {
      nodes.push(
        <span key={key} className="italic text-muted/80">
          {full}
        </span>,
      )
    } else if (str) {
      nodes.push(
        <span key={key} className="text-mint-600 dark:text-mint-400">
          {full}
        </span>,
      )
    } else if (num) {
      nodes.push(
        <span key={key} className="text-sun-600 dark:text-sun-400">
          {full}
        </span>,
      )
    } else if (ident) {
      const cls = classify(ident)
      nodes.push(
        cls ? (
          <span key={key} className={cls}>
            {full}
          </span>
        ) : (
          full
        ),
      )
    } else {
      nodes.push(full)
    }
    lastIndex = match.index + full.length
  }
  if (lastIndex < line.length) nodes.push(line.slice(lastIndex))
  return nodes
}

interface CodeBlockProps {
  code: string
  className?: string
  showLineNumbers?: boolean
  highlightLines?: number[]
  title?: string
  copyable?: boolean
  compact?: boolean
}

export function CodeBlock({
  code,
  className,
  showLineNumbers = false,
  highlightLines = [],
  title,
  copyable = true,
  compact = false,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false)
  const lines = useMemo(() => code.replace(/\n$/, '').split('\n'), [code])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // clipboard may be blocked; ignore
    }
  }

  return (
    <div
      className={cn(
        'group overflow-hidden rounded-xl border border-line bg-surface-2/60',
        className,
      )}
    >
      {title && (
        <div className="flex items-center justify-between border-b border-line px-3.5 py-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-berry-500/70" />
            <span className="h-2 w-2 rounded-full bg-sun-400/70" />
            <span className="h-2 w-2 rounded-full bg-mint-500/70" />
            <span className="ml-2 font-mono text-[11px] uppercase tracking-wider text-muted">
              {title}
            </span>
          </div>
          {copyable && (
            <button
              type="button"
              onClick={copy}
              className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-muted transition hover:bg-surface hover:text-ink"
              aria-label="Salin kode"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? 'Tersalin' : 'Salin'}
            </button>
          )}
        </div>
      )}
      <div className={cn('overflow-x-auto font-mono text-[13px] leading-relaxed', compact ? 'p-3' : 'p-4')}>
        <pre>
          <code>
            {lines.map((line, i) => {
              const highlighted = highlightLines.includes(i + 1)
              return (
                <div
                  key={i}
                  className={cn(
                    'flex min-w-full rounded px-1',
                    highlighted && 'bg-brand-500/10 ring-1 ring-inset ring-brand-500/25',
                  )}
                >
                  {showLineNumbers && (
                    <span className="mr-3 w-7 shrink-0 select-none text-right text-muted/50">
                      {i + 1}
                    </span>
                  )}
                  <span className="whitespace-pre">{line ? highlightLine(line, `l${i}`) : '\u00A0'}</span>
                </div>
              )
            })}
          </code>
        </pre>
      </div>
    </div>
  )
}
