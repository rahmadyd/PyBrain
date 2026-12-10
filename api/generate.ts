import type {
  Difficulty,
  GameModeId,
  Question,
  QuestionOption,
  QuestionPackage,
  QuestionType,
} from '../src/types'
import { chatCompletion, type ChatMessage } from './_lib/nvidia.js'
import { firstEmptySlot, readSlots, writeSlots } from './_lib/store.js'
import { ApiError, sendError, type ApiRequest, type ApiResponse } from './_lib/http.js'

const MIN_QUESTIONS = 6

export const config = { runtime: 'nodejs' }

type PromptKind = 'mixed' | 'predict-output' | 'bug-hunt' | 'completion' | 'logic'

interface ModeSpec {
  mode: GameModeId
  kind: PromptKind
  count: number
  harder?: boolean
}

const SPECS: ModeSpec[] = [
  { mode: 'brain-quiz', kind: 'mixed', count: 6 },
  { mode: 'predict-output', kind: 'predict-output', count: 5 },
  { mode: 'bug-hunter', kind: 'bug-hunt', count: 5 },
  { mode: 'code-completion', kind: 'completion', count: 5 },
  { mode: 'logic-lab', kind: 'logic', count: 5 },
  { mode: 'boss-battle', kind: 'predict-output', count: 3, harder: true },
]

const REQUIRED_MODES: GameModeId[] = [
  'brain-quiz',
  'predict-output',
  'bug-hunter',
  'code-completion',
  'logic-lab',
]

const TYPE_HINT: Record<PromptKind, string> = {
  mixed: 'Campur soal bertipe "multiple-choice" dan "true-false".',
  'predict-output':
    'Semua soal bertipe "predict-output": sertakan potongan kode Python di field "code" dan pilihan jawaban berupa output yang mungkin.',
  'bug-hunt':
    'Semua soal bertipe "bug-hunt": field "code" berisi kode Python yang bermasalah, pilihan jawaban berisi usulan perbaikan.',
  completion:
    'Semua soal bertipe "completion": field "code" berisi kode dengan bagian "___" yang hilang, pilihan jawaban berisi potongan kode untuk mengisi "___".',
  logic:
    'Semua soal bertipe "logic": teka-teki logika, pola, atau penalaran yang terhubung ke konsep programming (tanpa kode wajib).',
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function asDifficulty(value: unknown): Difficulty {
  return value === 'intermediate' || value === 'advanced' ? value : 'beginner'
}

function parseOptions(raw: unknown): QuestionOption[] {
  if (!Array.isArray(raw)) return []
  const options: QuestionOption[] = []
  raw.forEach((item, index) => {
    const obj = item && typeof item === 'object' ? (item as Record<string, unknown>) : null
    const text = obj ? asString(obj.text) : asString(item)
    if (!text) return
    const rawId = obj ? asString(obj.id).toLowerCase() : ''
    const id = rawId || String.fromCharCode(97 + index)
    if (options.some((option) => option.id === id)) return
    options.push({ id, text })
  })
  return options.slice(0, 6)
}

function resolveCorrect(raw: unknown, options: QuestionOption[]): string | null {
  if (typeof raw === 'number' && Number.isInteger(raw)) {
    return options[raw]?.id ?? null
  }
  if (Array.isArray(raw) && raw.length === 1) {
    return resolveCorrect(raw[0], options)
  }
  const value = asString(raw).toLowerCase()
  if (!value) return null
  const byId = options.find((option) => option.id.toLowerCase() === value)
  if (byId) return byId.id
  const byText = options.find((option) => option.text.toLowerCase() === value)
  if (byText) return byText.id
  const numeric = Number(value)
  if (Number.isInteger(numeric) && options[numeric]) return options[numeric].id
  return null
}

function extractArray(text: string): unknown[] {
  const cleaned = text.replace(/```(?:json)?/gi, '').trim()
  const start = cleaned.indexOf('[')
  const end = cleaned.lastIndexOf(']')
  if (start >= 0 && end > start) {
    const parsed = JSON.parse(cleaned.slice(start, end + 1)) as unknown
    if (Array.isArray(parsed)) return parsed
  }
  const objStart = cleaned.indexOf('{')
  const objEnd = cleaned.lastIndexOf('}')
  if (objStart >= 0 && objEnd > objStart) {
    const parsed = JSON.parse(cleaned.slice(objStart, objEnd + 1)) as { questions?: unknown }
    if (Array.isArray(parsed.questions)) return parsed.questions
  }
  throw new Error('Respons AI bukan JSON array yang valid.')
}

function questionKey(question: Question): string {
  return `${question.prompt}::${question.code ?? ''}`.toLowerCase().replace(/\s+/g, ' ').trim()
}

function fingerprintOf(questions: Question[]): string {
  const joined = questions
    .map(questionKey)
    .sort()
    .join('|')
  let hash = 2166136261
  for (let i = 0; i < joined.length; i++) {
    hash ^= joined.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(16)
}

function normalizeQuestion(
  raw: unknown,
  ctx: { mode: GameModeId; kind: PromptKind; index: number; seen: Set<string> },
): Question | null {
  if (!raw || typeof raw !== 'object') return null
  const record = raw as Record<string, unknown>
  const prompt = asString(record.prompt)
  const explanation = asString(record.explanation)
  if (!prompt || !explanation) return null

  const options = parseOptions(record.options)
  if (options.length < 2) return null
  const correct = resolveCorrect(record.correct, options)
  if (!correct) return null

  let type: QuestionType
  if (ctx.kind === 'mixed') {
    type = asString(record.type) === 'true-false' ? 'true-false' : 'multiple-choice'
  } else if (ctx.kind === 'predict-output') {
    type = 'predict-output'
  } else if (ctx.kind === 'bug-hunt') {
    type = 'bug-hunt'
  } else if (ctx.kind === 'completion') {
    type = 'completion'
  } else {
    type = 'logic'
  }

  const code = asString(record.code)
  if ((type === 'predict-output' || type === 'bug-hunt' || type === 'completion') && !code) {
    return null
  }

  const key = `${prompt}::${code}`.toLowerCase().replace(/\s+/g, ' ').trim()
  if (ctx.seen.has(key)) return null
  ctx.seen.add(key)

  const tags = Array.isArray(record.tags)
    ? record.tags.filter((tag): tag is string => typeof tag === 'string').slice(0, 6)
    : []

  const question: Question = {
    id: `draft-${ctx.mode}-${ctx.index}`,
    topic: asString(record.topic) || 'Umum',
    subtopic: asString(record.subtopic) || 'Umum',
    difficulty: asDifficulty(record.difficulty),
    modes: [ctx.mode],
    type,
    prompt,
    options,
    correct,
    explanation,
    tags,
  }
  if (code) question.code = code
  return question
}

function buildPrompt(spec: ModeSpec): string {
  const difficultyRule = spec.harder
    ? 'Gunakan tingkat kesulitan intermediate sampai advanced.'
    : 'Variasikan tingkat kesulitan: sebagian besar beginner, beberapa intermediate.'
  return [
    `Buat ${spec.count} soal Python untuk kategori "${spec.mode}".`,
    TYPE_HINT[spec.kind],
    '',
    'Aturan:',
    '- Tulis semua teks dalam Bahasa Indonesia.',
    `- ${difficultyRule}`,
    '- Sediakan 4 pilihan (2 pilihan untuk true-false) dengan id unik "a", "b", "c", "d".',
    '- Hanya SATU jawaban benar. Field "correct" berisi id pilihan yang benar.',
    '- Field "explanation" menjelaskan mengapa jawaban itu benar, bukan sekadar mengulang.',
    '- Untuk soal berkode: kode Python harus valid dan jawaban benar harus sesuai dengan output/perbaikan yang sebenarnya. Periksa ulang secara mental sebelum menulis.',
    '- Variasikan topik dan jangan membuat soal yang mirip/duplikat.',
    '- Setelah selesai, periksa ulang setiap jawaban. Jika ragu akan kebenarannya, ganti dengan soal yang lebih sederhana yang pasti benar.',
    '',
    'Balas HANYA dengan JSON array (tanpa penjelasan tambahan). Setiap elemen berbentuk:',
    '{',
    '  "topic": string,',
    '  "subtopic": string,',
    '  "difficulty": "beginner" | "intermediate" | "advanced",',
    `  "type": string,`,
    '  "prompt": string,',
    '  "code": string (wajib untuk soal berkode, kosongkan jika tidak perlu),',
    '  "options": [{ "id": "a", "text": string }],',
    '  "correct": "a",',
    '  "explanation": string,',
    '  "tags": [string]',
    '}',
  ].join('\n')
}

async function generateForSpec(
  spec: ModeSpec,
  model: string,
  seen: Set<string>,
): Promise<Question[]> {
  const messages: ChatMessage[] = [
    {
      role: 'system',
      content:
        'Kamu adalah pembuat soal Python berkualitas untuk aplikasi belajar. Selalu balas HANYA dengan JSON array valid, tanpa teks lain.',
    },
    { role: 'user', content: buildPrompt(spec) },
  ]

  for (let attempt = 0; attempt < 1; attempt++) {
    const text = await chatCompletion(model, messages, { temperature: 0.7, maxTokens: 1200 })
    try {
      const items = extractArray(text)
      const questions: Question[] = []
      items.forEach((item, index) => {
        if (questions.length >= spec.count) return
        const question = normalizeQuestion(item, {
          mode: spec.mode,
          kind: spec.kind,
          index,
          seen,
        })
        if (question) questions.push(question)
      })
      if (questions.length > 0) return questions
    } catch {
      // retry once with the same prompt
    }
  }
  return []
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length)
  let cursor = 0
  async function worker() {
    while (cursor < items.length) {
      const index = cursor
      cursor += 1
      results[index] = await fn(items[index])
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()))
  return results
}

function defaultName(slot: number, model: string): string {
  const shortModel = model.split('/').pop() || model
  const date = new Date().toISOString().slice(0, 10)
  return `Paket ${slot + 1} · ${shortModel} · ${date}`
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  try {
    const body = (await req.json().catch(() => ({}))) as { model?: unknown; name?: unknown }
    const model = asString(body.model)
    const requestedName = asString(body.name)
    if (!model) throw new ApiError('Pilih model AI terlebih dahulu.', 400)

    const slots = await readSlots()
    const slotIndex = firstEmptySlot(slots)
    if (slotIndex === -1) {
      throw new ApiError('Semua 20 slot paket sudah penuh. Hapus salah satu paket dulu.', 409)
    }

    const existingKeys = new Set<string>()
    for (const pkg of slots) {
      if (!pkg) continue
      for (const question of pkg.questions) existingKeys.add(questionKey(question))
    }

const MODE_TO_KIND: Record<string, PromptKind> = {
  'brain-quiz': 'mixed',
  'predict-output': 'predict-output',
  'bug-hunter': 'bug-hunt',
  'code-completion': 'completion',
  'logic-lab': 'logic',
  'boss-battle': 'predict-output',
}

async function generateAllInOne(model: string, seen: Set<string>): Promise<Question[]> {
  const messages: ChatMessage[] = [
    {
      role: 'system',
      content:
        'Kamu adalah pembuat soal Python berbahasa Indonesia. Balas HANYA dengan JSON array valid tanpa teks tambahan atau markdown.',
    },
    {
      role: 'user',
      content: [
        'Buat tepat 8 soal Python sangat singkat dalam 1 JSON array untuk mode: "brain-quiz" (2), "predict-output" (2), "bug-hunter" (2), "code-completion" (1), "logic-lab" (1).',
        'Format tiap objek:',
        '{"mode":"brain-quiz|predict-output|bug-hunter|code-completion|logic-lab|boss-battle","type":"multiple-choice|true-false|predict-output|bug-hunt|completion|logic","difficulty":"beginner|intermediate|advanced","topic":"string","prompt":"string","code":"string opsional","options":[{"id":"a","text":"..."},{"id":"b","text":"..."},{"id":"c","text":"..."},{"id":"d","text":"..."}],"correct":"a","explanation":"string singkat"}',
        'Aturan: predict-output/bug-hunt/completion wajib punya field "code". Untuk completion, gunakan "___" di "code". Gunakan bahasa Indonesia yang jelas dan ringkas.',
      ].join('\n'),
    },
  ]

  const text = await chatCompletion(model, messages, { temperature: 0.5, maxTokens: 1000 })
  const items = extractArray(text)
  const parsed: Question[] = []
  items.forEach((raw, index) => {
    const rec = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null
    const rawMode = rec ? asString(rec.mode) : ''
    const mode = (rawMode in MODE_TO_KIND ? rawMode : REQUIRED_MODES[index % REQUIRED_MODES.length]) as GameModeId
    const kind = MODE_TO_KIND[mode] ?? 'mixed'
    const q = normalizeQuestion(raw, { mode, kind, index, seen })
    if (q) parsed.push(q)
  })
  return parsed
}

    const seen = new Set<string>()
    const generated = await generateAllInOne(model, seen)
    const fresh = generated.filter((question) => !existingKeys.has(questionKey(question)))

    const missing = REQUIRED_MODES.filter(
      (mode) => !fresh.some((question) => question.modes.includes(mode)),
    )
    if (fresh.length < MIN_QUESTIONS || missing.length > 0) {
      throw new ApiError(
        'AI menghasilkan soal terlalu sedikit atau tidak valid. Coba generate ulang atau pilih model lain.',
        502,
      )
    }

    const packageId = `pkg-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
    const questions = fresh.map((question, index) => ({
      ...question,
      id: `${packageId}-q${index + 1}`,
    }))
    const fingerprint = fingerprintOf(questions)
    if (slots.some((pkg) => pkg && pkg.fingerprint === fingerprint)) {
      throw new ApiError('Paket ini duplikat dengan paket yang sudah tersimpan.', 409)
    }

    const questionPackage: QuestionPackage = {
      id: packageId,
      name: requestedName || defaultName(slotIndex, model),
      model,
      createdAt: Date.now(),
      fingerprint,
      questions,
    }

    const next = [...slots]
    next[slotIndex] = questionPackage
    await writeSlots(next)

    return jsonResponse({ package: questionPackage, slot: slotIndex }, 200)
  } catch (error) {
    console.error('Error in generate endpoint:', error)
    
    // Fix for Edge runtime: instanceof doesn't work reliably with imported classes
    if (error && typeof error === 'object') {
      // Check if it's an ApiError by properties
      if ('status' in error && (error as { name?: unknown }).name === 'ApiError') {
        const apiError = error as ApiError
        return jsonResponse({ error: apiError.message }, apiError.status)
      }
      
      // Check if it's a standard Error
      if ('message' in error) {
        console.error('Error stack:', (error as any).stack)
        return jsonResponse({ error: (error as Error).message }, 500)
      }
    }
    
    const message = error && typeof error === 'object' && 'message' in error 
      ? (error as Error).message 
      : 'Terjadi kesalahan pada server.'
    return jsonResponse({ error: message }, 500)
  }
}
