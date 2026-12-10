import type { QuestionPackage } from '../../src/types'
import { ApiError } from './http.js'
import { readEnv } from './env.js'

export const PACKAGE_CAPACITY_PER_MODE = 15
const PACKAGES_KEY = 'pybrain:question-packages:v1'

export type PackageMap = Record<string, QuestionPackage[]>

interface RedisConfig {
  url: string
  token: string
}

function redisConfig(): RedisConfig {
  const url = readEnv('KV_REST_API_URL') || readEnv('UPSTASH_REDIS_REST_URL')
  const token = readEnv('KV_REST_API_TOKEN') || readEnv('UPSTASH_REDIS_REST_TOKEN')
  if (!url || !token) {
    throw new ApiError(
      'Penyimpanan paket belum dikonfigurasi. Hubungkan Vercel KV / Upstash Redis dan atur KV_REST_API_URL + KV_REST_API_TOKEN (atau UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_TOKEN).',
      503,
    )
  }
  return { url: url.replace(/\/+$/, ''), token }
}

async function redisCommand(command: (string | number)[]): Promise<unknown> {
  const { url, token } = redisConfig()
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  })
  if (!res.ok) {
    throw new ApiError(`Penyimpanan paket membalas status ${res.status}.`, 502)
  }
  const data = (await res.json()) as { result?: unknown; error?: string }
  if (data.error) throw new ApiError(`Penyimpanan paket error: ${data.error}`, 502)
  return data.result
}

function normalizePackages(value: unknown): PackageMap {
  let parsed: unknown
  if (typeof value === 'string') {
    try {
      parsed = JSON.parse(value)
    } catch {
      parsed = {}
    }
  } else if (value && typeof value === 'object') {
    parsed = value
  } else {
    parsed = {}
  }
  if (Array.isArray(parsed)) {
    // Legacy format: flat array of packages. Group each package by its first mode.
    const map: PackageMap = {}
    for (const item of parsed) {
      if (item && typeof item === 'object' && typeof (item as QuestionPackage).id === 'string') {
        const pkg = item as QuestionPackage
        const mode = pkg.questions?.[0]?.modes?.[0]
        if (mode) {
          if (!map[mode]) map[mode] = []
          map[mode].push(pkg)
        }
      }
    }
    return map
  }
  if (parsed && typeof parsed === 'object') {
    const map: PackageMap = {}
    for (const [key, list] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(list)) {
        map[key] = list.filter(
          (item) => item && typeof item === 'object' && typeof (item as QuestionPackage).id === 'string',
        ) as QuestionPackage[]
      }
    }
    return map
  }
  return {}
}

export async function readPackages(): Promise<PackageMap> {
  const raw = await redisCommand(['GET', PACKAGES_KEY])
  return normalizePackages(raw)
}

export async function writePackages(packages: PackageMap): Promise<void> {
  await redisCommand(['SET', PACKAGES_KEY, JSON.stringify(packages)])
}

export function packagesForMode(packages: PackageMap, mode: string): QuestionPackage[] {
  return packages[mode] ?? []
}

export function isModeFull(packages: PackageMap, mode: string): boolean {
  return (packages[mode] ?? []).length >= PACKAGE_CAPACITY_PER_MODE
}

export function removePackageById(packages: PackageMap, id: string): PackageMap {
  const next: PackageMap = {}
  for (const [mode, list] of Object.entries(packages)) {
    next[mode] = list.filter((pkg) => pkg.id !== id)
  }
  return next
}
