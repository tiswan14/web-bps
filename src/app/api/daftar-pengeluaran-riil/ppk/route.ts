import { ok, requireApiUser, withApi } from '@/lib/api'
import { getPpkOptions } from '@/modules/daftar-pengeluaran-riil/services/daftar-pengeluaran-riil.server'

export const GET = withApi(async () => {
  await requireApiUser()

  return ok(await getPpkOptions())
})
