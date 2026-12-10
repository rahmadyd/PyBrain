import type { QuestionPackage } from '../types'

export interface PackageListResponse {
  slots: (QuestionPackage | null)[]
  capacity: number
  used: number
}

export interface GenerateResponse {
  package: QuestionPackage
  slot: number
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  const data = (await res.json().catch(() => null)) as { error?: string } | null
  if (!res.ok) {
    throw new Error(data?.error || `Permintaan gagal (${res.status}).`)
  }
  return data as T
}

export function fetchPackageSlots(): Promise<PackageListResponse> {
  return request<PackageListResponse>('/api/packages')
}

export function fetchModels(): Promise<{ models: string[] }> {
  return request<{ models: string[] }>('/api/models')
}

export function generatePackage(model: string, name?: string): Promise<GenerateResponse> {
  return request<GenerateResponse>('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, name }),
  })
}

export function deletePackage(id: string): Promise<{ ok: true }> {
  return request<{ ok: true }>(`/api/packages?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
}
