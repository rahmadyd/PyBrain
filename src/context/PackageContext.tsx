import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { QuestionPackage } from '../types'
import {
  deletePackage as apiDeletePackage,
  fetchModels,
  fetchPackageSlots,
  generatePackage as apiGeneratePackage,
} from '../lib/packageApi'

const ACTIVE_KEY = 'pybrain:active-package-v1'
const DEFAULT_CAPACITY = 20

interface PackageContextValue {
  slots: (QuestionPackage | null)[]
  capacity: number
  activeId: string | null
  activePackage: QuestionPackage | null
  models: string[]
  loading: boolean
  loadingModels: boolean
  generating: boolean
  backendAvailable: boolean
  error: string | null
  selectPackage: (id: string | null) => void
  refresh: () => Promise<void>
  loadModels: () => Promise<void>
  generate: (model: string, name?: string) => Promise<QuestionPackage>
  remove: (id: string) => Promise<void>
}

const PackageContext = createContext<PackageContextValue | null>(null)

function readActiveId(): string | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(ACTIVE_KEY)
  } catch {
    return null
  }
}

export function PackageProvider({ children }: { children: ReactNode }) {
  const [slots, setSlots] = useState<(QuestionPackage | null)[]>([])
  const [capacity, setCapacity] = useState(DEFAULT_CAPACITY)
  const [activeId, setActiveId] = useState<string | null>(() => readActiveId())
  const [models, setModels] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingModels, setLoadingModels] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [backendAvailable, setBackendAvailable] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchPackageSlots()
      setSlots(data.slots)
      setCapacity(data.capacity)
      setBackendAvailable(true)
    } catch (err) {
      setBackendAvailable(false)
      setError(err instanceof Error ? err.message : 'Gagal memuat paket soal.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const selectPackage = useCallback((id: string | null) => {
    setActiveId(id)
    try {
      if (id) window.localStorage.setItem(ACTIVE_KEY, id)
      else window.localStorage.removeItem(ACTIVE_KEY)
    } catch {
      // ignore storage failures
    }
  }, [])

  const loadModels = useCallback(async () => {
    if (models.length > 0) return
    setLoadingModels(true)
    setError(null)
    try {
      const data = await fetchModels()
      setModels(data.models)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar model.')
    } finally {
      setLoadingModels(false)
    }
  }, [models.length])

  const generate = useCallback(
    async (model: string, name?: string) => {
      setGenerating(true)
      setError(null)
      try {
        const data = await apiGeneratePackage(model, name)
        await refresh()
        selectPackage(data.package.id)
        return data.package
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Gagal membuat paket soal.'
        setError(message)
        throw err
      } finally {
        setGenerating(false)
      }
    },
    [refresh, selectPackage],
  )

  const remove = useCallback(
    async (id: string) => {
      setError(null)
      try {
        await apiDeletePackage(id)
        if (activeId === id) selectPackage(null)
        await refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal menghapus paket.')
        throw err
      }
    },
    [activeId, refresh, selectPackage],
  )

  const activePackage = useMemo(
    () => slots.find((slot) => slot?.id === activeId) ?? null,
    [slots, activeId],
  )

  const value = useMemo<PackageContextValue>(
    () => ({
      slots,
      capacity,
      activeId,
      activePackage,
      models,
      loading,
      loadingModels,
      generating,
      backendAvailable,
      error,
      selectPackage,
      refresh,
      loadModels,
      generate,
      remove,
    }),
    [
      slots,
      capacity,
      activeId,
      activePackage,
      models,
      loading,
      loadingModels,
      generating,
      backendAvailable,
      error,
      selectPackage,
      refresh,
      loadModels,
      generate,
      remove,
    ],
  )

  return <PackageContext.Provider value={value}>{children}</PackageContext.Provider>
}

export function usePackages(): PackageContextValue {
  const ctx = useContext(PackageContext)
  if (!ctx) throw new Error('usePackages harus dipakai di dalam PackageProvider')
  return ctx
}
