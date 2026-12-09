const PYODIDE_VERSION = '0.26.4'
const CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`

interface RunMessage {
  id: number
  code: string
  stdin?: string
}

type Pyodide = {
  runPythonAsync: (code: string) => Promise<unknown>
  setStdout: (opts: { batched: (text: string) => void }) => void
  setStderr: (opts: { batched: (text: string) => void }) => void
}

const scope = self as unknown as DedicatedWorkerGlobalScope

let pyodidePromise: Promise<Pyodide> | null = null

async function getPyodide(): Promise<Pyodide> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      const mod = (await import(/* @vite-ignore */ `${CDN}pyodide.mjs`)) as {
        loadPyodide: (opts: { indexURL: string }) => Promise<Pyodide>
      }
      return mod.loadPyodide({ indexURL: CDN })
    })()
  }
  return pyodidePromise
}

scope.onmessage = async (event: MessageEvent<RunMessage>) => {
  const { id, code, stdin } = event.data
  const started = Date.now()
  try {
    scope.postMessage({ type: 'status', status: 'loading' })
    const py = await getPyodide()
    scope.postMessage({ type: 'ready' })
    scope.postMessage({ type: 'status', status: 'running' })

    let output = ''
    py.setStdout({ batched: (text: string) => { output += text + '\n' } })
    py.setStderr({ batched: (text: string) => { output += text + '\n' } })

    const stdinText = typeof stdin === 'string' ? stdin : ''
    await py.runPythonAsync(
      'import sys as __pq_sys, io as __pq_io\n' +
        `__pq_sys.stdin = __pq_io.StringIO(${JSON.stringify(stdinText)})`,
    )

    const result = await py.runPythonAsync(code)
    let value = ''
    if (result !== undefined && result !== null) {
      value = String(result)
      const proxy = result as { destroy?: () => void }
      if (typeof proxy.destroy === 'function') proxy.destroy()
    }
    scope.postMessage({ id, status: 'ok', output, result: value, ms: Date.now() - started })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    scope.postMessage({ id, status: 'error', output: '', error: message, ms: Date.now() - started })
  }
}
