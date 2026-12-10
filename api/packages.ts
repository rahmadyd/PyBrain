import { PACKAGE_CAPACITY_PER_MODE, readPackages, removePackageById, writePackages } from './_lib/store.js'
import { queryValue, sendError, type ApiRequest, type ApiResponse } from './_lib/http.js'

export const config = { runtime: 'nodejs' }

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    if (req.method === 'GET') {
      const packages = await readPackages()
      res.status(200).json({
        packages,
        capacity: PACKAGE_CAPACITY_PER_MODE,
      })
      return
    }

    if (req.method === 'DELETE') {
      const id = queryValue(req, 'id')
      if (!id) {
        res.status(400).json({ error: 'Parameter id paket wajib diisi.' })
        return
      }
      const packages = await readPackages()
      const next = removePackageById(packages, id)
      await writePackages(next)
      res.status(200).json({ ok: true })
      return
    }

    res.status(405).json({ error: 'Method not allowed' })
  } catch (error) {
    sendError(res, error)
  }
}
