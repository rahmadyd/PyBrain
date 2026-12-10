import { listNvidiaModels } from './_lib/nvidia.js'
import { sendError, type ApiRequest, type ApiResponse } from './_lib/http.js'

export const config = { runtime: 'nodejs' }

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }
  try {
    const models = await listNvidiaModels()
    res.status(200).json({ models })
  } catch (error) {
    sendError(res, error)
  }
}
