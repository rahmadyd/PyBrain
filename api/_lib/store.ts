import type { QuestionPackage } from '../../src/types'
import { ApiError } from './http.js'
import { readEnv } from './env.js'

export const PACKAGE_CAPACITY = 20
const PACKAGES_KEY = 'pybrain:question-packages:v1'

interface RedisConfig {
  url: string
  token: string
}

function redisConfig(): RedisConfig {
  const url = readEnv('KV_REST_API_URL') || readEnv('UPSTASH_REDIS_REST_URL')
  const token = readEnv('KV_REST_API_TOKEN') || readEnv('UPSTASH_REDIS_REST_TOKEN')
  if (!url || !token) {
    throw new ApiError(
      'Penyimpanan paket belum dikonfigurasi. Hubungkan Vercel KV / Upstash Redis dan atur KV_REST_API_URL + KV_REST_API_TOKEN (atau UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN).',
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

function normalizeSlots(value: unknown): (QuestionPackage | null)[] {
  let parsed: unknown = value
  if (typeof value === 'string') {
    try {
      parsed = JSON.parse(value)
    } catch {
      parsed = []
    }
  }
  const list = Array.isArray(parsed) ? parsed : []
  return Array.from({ length: PACKAGE_CAPACITY }, (_, index) => {
    const item = list[index]
    return item && typeof item === 'object' && typeof (item as QuestionPackage).id === 'string'
      ? (item as QuestionPackage)
      : null
  })
}

export async function readSlots(): Promise<(QuestionPackage | null)[]> {
  const raw = await redisCommand(['GET', PACKAGES_KEY])
  return normalizeSlots(raw)
}

export async function writeSlots(slots: (QuestionPackage | null)[]): Promise<void> {
  const normalized = normalizeSlots(slots)
  await redisCommand(['SET', PACKAGES_KEY, JSON.stringify(normalized)])
}

export function firstEmptySlot(slots: (QuestionPackage | null)[]): number {
  return slots.findIndex((slot) => slot === null)
}
