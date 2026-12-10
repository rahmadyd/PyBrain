import { ApiError } from './http.js'
import { readEnv } from './env.js'

const DEFAULT_BASE_URL = 'https://integrate.api.nvidia.com/v1'

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

function baseUrl(): string {
  return (readEnv('NVIDIA_BASE_URL') || DEFAULT_BASE_URL).replace(/\/+$/, '')
}

function apiKey(): string {
  const key = readEnv('NVIDIA_API_KEY')
  if (!key) {
    throw new ApiError(
      'NVIDIA_API_KEY belum diatur di environment server. Tambahkan di Vercel (Settings → Environment Variables) atau file .env.local untuk development.',
      500,
    )
  }
  return key
}

interface NvidiaErrorBody {
  error?: { message?: string } | string
}

async function readError(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as NvidiaErrorBody
    if (typeof data.error === 'string') return data.error
    if (data.error?.message) return data.error.message
  } catch {
    // ignore parse failures
  }
  return `NVIDIA API membalas status ${res.status}.`
}

const NON_CHAT_PATTERN =
  /embed|rerank|bge-|clip|sdxl|stable-diffusion|cosmos|trellis|whisper|parakeet|riva|ocr|tts|asr|deplot|fuyu|neva|vila|paligemma|molmim|diffdock|esmfold|alphafold/i

const PREFERRED_MODELS = [
  'meta/llama-3.1-8b-instruct',
  'meta/llama-3.3-70b-instruct',
  'meta/llama-3.1-70b-instruct',
  'mistralai/mistral-7b-instruct-v0.3',
  'qwen/qwen2.5-7b-instruct',
]

export async function listNvidiaModels(): Promise<string[]> {
  const res = await fetch(`${baseUrl()}/models`, {
    headers: { Authorization: `Bearer ${apiKey()}` },
  })
  if (!res.ok) throw new ApiError(await readError(res), res.status === 401 ? 401 : 502)
  const data = (await res.json()) as { data?: { id?: string }[] }
  const filtered = (data.data ?? [])
    .map((item) => item.id)
    .filter((id): id is string => typeof id === 'string' && id.length > 0 && !NON_CHAT_PATTERN.test(id))
    .sort((a, b) => a.localeCompare(b))

  const preferred = PREFERRED_MODELS.filter((id) => filtered.includes(id))
  const rest = filtered.filter((id) => !preferred.includes(id))
  return [...preferred, ...rest]
}

export async function chatCompletion(
  model: string,
  messages: ChatMessage[],
  options: { temperature?: number; maxTokens?: number } = {},
): Promise<string> {
  const res = await fetch(`${baseUrl()}/chat/completions`, {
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
  })
  if (!res.ok) throw new ApiError(await readError(res), res.status === 401 ? 401 : 502)
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[]
  }
  const content = data.choices?.[0]?.message?.content
  if (!content) throw new ApiError('NVIDIA mengembalikan respons kosong.', 502)
  return content
}
