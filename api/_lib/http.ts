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
  // Fix for Edge runtime: instanceof doesn't work reliably
  const status = error && typeof error === 'object' && 'status' in error && (error as { name?: unknown }).name === 'ApiError'
    ? (error as ApiError).status 
    : 500
  
  const message = error && typeof error === 'object' && 'message' in error
    ? (error as Error).message
    : 'Terjadi kesalahan tak terduga.'
  
  res.status(status).json({ error: message })
}

export function queryValue(req: ApiRequest, key: string): string | undefined {
  const value = req.query?.[key]
  return Array.isArray(value) ? value[0] : value
}
