import { ApiError } from './http.js'
import { readEnv } from './env.js'

type Provider = 'groq' | 'nvidia'

const DEFAULT_BASE_URLS: Record<Provider, string> = {
  groq: 'https://api.groq.com/openai/v1',
  nvidia: 'https://integrate.api.nvidia.com/v1',
}

const PREFERRED_MODELS: Record<Provider, string[]> = {
  groq: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768'],
  nvidia: [
    'minimaxai/minimax-m3.1-flash',
    'google/gemma-3-12b-it',
    'google/gemma-3-4b-it',
    'mistralai/mistral-large-4-1t-a52b',
    'z-ai/glm-5.3-flash',
  ],
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

function provider(): Provider {
  return readEnv('GROQ_API_KEY') ? 'groq' : 'nvidia'
}

function providerName(): string {
  return provider() === 'groq' ? 'Groq' : 'NVIDIA'
}

function baseUrl(): string {
  const p = provider()
  const envUrl = readEnv(p === 'groq' ? 'GROQ_BASE_URL' : 'NVIDIA_BASE_URL')
  return (envUrl || DEFAULT_BASE_URLS[p]).replace(/\/+$/, '')
}

function apiKey(): string {
  const p = provider()
  const key = readEnv(p === 'groq' ? 'GROQ_API_KEY' : 'NVIDIA_API_KEY')
  if (!key) {
    throw new ApiError(
      `${p === 'groq' ? 'GROQ' : 'NVIDIA'}_API_KEY belum diatur di environment server. Tambahkan di Vercel (Settings → Environment Variables) atau file .env.local untuk development.`,
      500,
    )
  }
  return key
}

interface ApiErrorBody {
  error?: { message?: string } | string
}

async function readError(res: Response): Promise<string> {
  try {
    const text = await res.text()
    console.error(`${providerName()} API error response:`, { status: res.status, text })
    const data = JSON.parse(text) as ApiErrorBody
    if (typeof data.error === 'string') return data.error
    if (data.error?.message) return data.error.message
  } catch {
    // ignore parse failures
  }
  return `${providerName()} API membalas status ${res.status}.`
}

const NON_CHAT_PATTERN =
  /embed|rerank|bge-|clip|sdxl|stable-diffusion|cosmos|trellis|whisper|parakeet|riva|ocr|tts|asr|deplot|fuyu|neva|vila|paligemma|molmim|diffdock|esmfold|alphafold/i

export async function listModels(): Promise<string[]> {
  const res = await fetch(`${baseUrl()}/models`, {
    headers: { Authorization: `Bearer ${apiKey()}` },
  })
  if (!res.ok) throw new ApiError(await readError(res), res.status === 401 ? 401 : 502)
  const data = (await res.json()) as { data?: { id?: string }[] }
  const filtered = (data.data ?? [])
    .map((item) => item.id)
    .filter((id): id is string => typeof id === 'string' && id.length > 0 && !NON_CHAT_PATTERN.test(id))
    .sort((a, b) => a.localeCompare(b))

  const preferred = PREFERRED_MODELS[provider()].filter((id) => filtered.includes(id))
  const rest = filtered.filter((id) => !preferred.includes(id))
  return [...preferred, ...rest]
}

export async function chatCompletion(
  model: string,
  messages: ChatMessage[],
  options: { temperature?: number; maxTokens?: number } = {},
): Promise<string> {
  const url = `${baseUrl()}/chat/completions`
  console.log(`${providerName()} API:`, { model, url, messages: messages.length })

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 25000) // 25 second timeout (2 attempts max = 50s < 60s limit)

  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey()}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            messages,
            temperature: options.temperature ?? 0.7,
            top_p: 0.9,
            max_tokens: options.maxTokens ?? 2048,
            stream: false,
          }),
          signal: controller.signal,
        })

        if (!res.ok) {
          const errorText = await readError(res)
          console.error(`${providerName()} API error:`, { status: res.status, error: errorText, attempt })
          throw new ApiError(errorText, res.status === 401 ? 401 : 502)
        }

        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[]
        }
        const content = data.choices?.[0]?.message?.content
        if (!content) {
          console.warn(`${providerName()} empty content:`, { model, attempt, data: JSON.stringify(data).slice(0, 500) })
          if (attempt === 0) continue // retry once
          throw new ApiError('AI API mengembalikan respons kosong.', 502)
        }
        return content
      } catch (error) {
        if (error && typeof error === 'object' && 'name' in error && error.name === 'AbortError') {
          throw new ApiError(`${providerName()} API tidak merespons dalam 25 detik. Coba lagi nanti atau pilih model yang lebih ringan.`, 504)
        }
        if (attempt === 0 && error instanceof ApiError && error.status === 502) {
          console.log('Retrying AI API call...')
          continue
        }
        throw error
      }
    }
    throw new ApiError('AI API mengembalikan respons kosong setelah retry.', 502)
  } finally {
    clearTimeout(timeoutId)
  }
}
