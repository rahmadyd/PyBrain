import { useCallback, useEffect, useRef, useState } from 'react'

export interface RunResult {
  output: string
  result: string
  error?: string
  ms?: number
}

export type RunPhase = 'idle' | 'loading' | 'running'

const RUN_TIMEOUT_MS = 15000

export function usePythonRunner() {
  const workerRef = useRef<Worker | null>(null)
  const resolverRef = useRef<((result: RunResult) => void) | null>(null)
  const timeoutRef = useRef<number | null>(null)
  const busyRef = useRef(false)
  const [phase, setPhase] = useState<RunPhase>('idle')
  const [ready, setReady] = useState(false)
  const [result, setResult] = useState<RunResult | null>(null)

  const ensureWorker = useCallback(() => {
    if (workerRef.current) return workerRef.current
    const worker = new Worker(new URL('../workers/pyodide.worker.ts', import.meta.url), {
      type: 'module',
    })
    worker.onmessage = (event: MessageEvent) => {
      const data = event.data as {
        type?: string
        status?: string
        id?: number
        output?: string
        result?: string
        error?: string
        ms?: number
      }
      if (data.type === 'ready') {
        setReady(true)
        return
      }
      if (data.type === 'status') {
        setPhase(data.status === 'loading' ? 'loading' : 'running')
        return
      }
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
      busyRef.current = false
      setPhase('idle')
      const runResult: RunResult = {
        output: data.output ?? '',
        result: data.result ?? '',
        error: data.error,
        ms: data.ms,
      }
      setResult(runResult)
      resolverRef.current?.(runResult)
      resolverRef.current = null
    }
    worker.onerror = () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
      busyRef.current = false
      setPhase('idle')
      const runResult: RunResult = {
        output: '',
        result: '',
        error:
          'Runtime Python gagal dimuat. Pastikan koneksi internet aktif saat pertama kali memakai playground.',
      }
      setResult(runResult)
      resolverRef.current?.(runResult)
      resolverRef.current = null
    }
    workerRef.current = worker
    return worker
  }, [])

  const run = useCallback(
    (code: string, stdin?: string) => {
      if (busyRef.current) {
        return Promise.resolve<RunResult>({
          output: '',
          result: '',
          error: 'Eksekusi sebelumnya masih berjalan. Tunggu sebentar.',
        })
      }
      busyRef.current = true
      const worker = ensureWorker()
      return new Promise<RunResult>((resolve) => {
        resolverRef.current = resolve
        setResult(null)
        setPhase((p) => (p === 'idle' ? 'loading' : p))
        worker.postMessage({ id: Date.now(), code, stdin })
        if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
        timeoutRef.current = window.setTimeout(() => {
          worker.terminate()
          workerRef.current = null
          busyRef.current = false
          setReady(false)
          setPhase('idle')
          const runResult: RunResult = {
            output: '',
            result: '',
            error:
              'Eksekusi dihentikan setelah 15 detik. Kemungkinan ada infinite loop atau program menunggu input().',
          }
          setResult(runResult)
          resolve(runResult)
          resolverRef.current = null
        }, RUN_TIMEOUT_MS)
      })
    },
    [ensureWorker],
  )

  const reset = useCallback(() => {
    if (busyRef.current) return
    setResult(null)
    setPhase('idle')
  }, [])

  useEffect(() => {
    return () => {
      workerRef.current?.terminate()
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
    }
  }, [])

  return { run, phase, ready, result, reset }
}
