import { listNvidiaModels } from './_lib/nvidia.js'

export const config = { runtime: 'nodejs' }

export default async function handler(): Promise<Response> {
  try {
    const models = await listNvidiaModels()
    return new Response(
      JSON.stringify({
        status: 'healthy',
        nvidia: {
          available: true,
          modelCount: models.length,
          preferredModels: models.slice(0, 5), // Show first 5 models
        },
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  } catch (error) {
    // Fix for Edge runtime: instanceof doesn't work reliably
    const message = error && typeof error === 'object' && 'message' in error 
      ? (error as Error).message 
      : 'Unknown error'
    
    console.error('Health check failed:', error)
    return new Response(
      JSON.stringify({
        status: 'unhealthy',
        nvidia: {
          available: false,
          error: message,
        },
      }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }
}