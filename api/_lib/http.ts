export interface ApiRequest {
  method?: string
  query?: Record<string, string | string[] | undefined>
  body?: unknown
}

export interface ApiResponse {
  status(code: number): ApiResponse
  json(body: unknown): void
}

export class ApiError extends Error {
  status: number

  constructor(message: string, status = 500) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function sendError(res: ApiResponse, error: unknown): void {
  const status = error instanceof ApiError ? error.status : 500
  const message = error instanceof Error ? error.message : 'Terjadi kesalahan tak terduga.'
  res.status(status).json({ error: message })
}

export function queryValue(req: ApiRequest, key: string): string | undefined {
  const value = req.query?.[key]
  return Array.isArray(value) ? value[0] : value
}
