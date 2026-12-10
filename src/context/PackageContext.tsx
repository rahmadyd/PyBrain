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

const SELECTED_KEY = 'pybrain:selected-mode-packages-v1'

type SelectedMap = Record<string, string>

interface PackageContextValue {
  packages: Record<string, QuestionPackage[]>
  capacity: number
  selectedModePackages: SelectedMap
  models: string[]
  loading: boolean
  loadingModels: boolean
  generating: boolean
  backendAvailable: boolean
  error: string | null
  modePackages: (mode: string) => QuestionPackage[]
  selectModePackage: (mode: string, id: string | null) => void
  refresh: () => Promise<void>
  loadModels: () => Promise<void>
  generate: (model: string, name?: string, mode?: string) => Promise<QuestionPackage>
  remove: (id: string) => Promise<void>
}

const PackageContext = createContext<PackageContextValue | null>(null)

function readSelected(): SelectedMap {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(SELECTED_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, string>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeSelected(map: SelectedMap): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(SELECTED_KEY, JSON.stringify(map))
  } catch {
    // ignore storage failures
  }
}

export function PackageProvider({ children }: { children: ReactNode }) {
  const [packages, setPackages] = useState<Record<string, QuestionPackage[]>>({})
  const [capacity, setCapacity] = useState(15)
  const [selectedModePackages, setSelectedModePackages] = useState<SelectedMap>(() => readSelected())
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
      setPackages(data.packages)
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

  const selectModePackage = useCallback((mode: string, id: string | null) => {
    setSelectedModePackages((prev) => {
      const next = { ...prev }
      if (id) next[mode] = id
      else delete next[mode]
      writeSelected(next)
      return next
    })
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
    async (model: string, name?: string, mode?: string) => {
      if (!mode) throw new Error('Kategori mode wajib dipilih.')
      setGenerating(true)
      setError(null)
      try {
        const data = await apiGeneratePackage(model, name, mode)
        await refresh()
        selectModePackage(mode, data.package.id)
        return data.package
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Gagal membuat paket soal.'
        setError(message)
        throw err
      } finally {
        setGenerating(false)
      }
    },
    [refresh, selectModePackage],
  )

  const remove = useCallback(
    async (id: string) => {
      setError(null)
      try {
        await apiDeletePackage(id)
        await refresh()
        setSelectedModePackages((prev) => {
          const next: SelectedMap = {}
          for (const [mode, pkgId] of Object.entries(prev)) {
            if (pkgId === id) continue
            next[mode] = pkgId
          }
          writeSelected(next)
          return next
        })
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal menghapus paket.')
        throw err
      }
    },
    [refresh],
  )

  const modePackages = useCallback(
    (mode: string) => packages[mode] ?? [],
    [packages],
  )

  const value = useMemo<PackageContextValue>(
    () => ({
      packages,
      capacity,
      selectedModePackages,
      models,
      loading,
      loadingModels,
      generating,
      backendAvailable,
      error,
      modePackages,
      selectModePackage,
      refresh,
      loadModels,
      generate,
      remove,
    }),
    [
      packages,
      capacity,
      selectedModePackages,
      models,
      loading,
      loadingModels,
      generating,
      backendAvailable,
      error,
      modePackages,
      selectModePackage,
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
