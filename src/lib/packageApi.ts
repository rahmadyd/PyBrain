import type { QuestionPackage } from '../types'

export interface PackageListResponse {
  packages: Record<string, QuestionPackage[]>
  capacity: number
}

export interface GenerateResponse {
  package: QuestionPackage
  mode: string
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  const raw = await res.text()
  let data: { error?: string } | null = null
  try {
    data = JSON.parse(raw) as { error?: string }
  } catch {
    data = null
  }
  if (!res.ok) {
    const detail = data?.error || raw.trim().slice(0, 300)
    throw new Error(detail ? `(${res.status}) ${detail}` : `Permintaan gagal (${res.status}).`)
  }
  return data as T
}

export function fetchPackageSlots(): Promise<PackageListResponse> {
  return request<PackageListResponse>('/api/packages')
}

export function fetchModels(): Promise<{ models: string[] }> {
  return request<{ models: string[] }>('/api/models')
}

export function generatePackage(model: string, name?: string, mode?: string): Promise<GenerateResponse> {
  return request<GenerateResponse>('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, name, mode }),
  })
}

export function deletePackage(id: string): Promise<{ ok: true }> {
  return request<{ ok: true }>(`/api/packages?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
}
