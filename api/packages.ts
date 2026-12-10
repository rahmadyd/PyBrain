import { PACKAGE_CAPACITY, readSlots, writeSlots } from './_lib/store.js'
import { queryValue, sendError, type ApiRequest, type ApiResponse } from './_lib/http.js'

export const config = { runtime: 'nodejs' }

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    if (req.method === 'GET') {
      const slots = await readSlots()
      res.status(200).json({
        slots,
        capacity: PACKAGE_CAPACITY,
        used: slots.filter(Boolean).length,
      })
      return
    }

    if (req.method === 'DELETE') {
      const id = queryValue(req, 'id')
      if (!id) {
        res.status(400).json({ error: 'Parameter id paket wajib diisi.' })
        return
      }
      const slots = await readSlots()
      const next = slots.map((slot) => (slot && slot.id === id ? null : slot))
      await writeSlots(next)
      res.status(200).json({ ok: true })
      return
    }

    res.status(405).json({ error: 'Method not allowed' })
  } catch (error) {
    sendError(res, error)
  }
}
