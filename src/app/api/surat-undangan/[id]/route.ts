import { NextRequest } from 'next/server'
import { ok, withApi, requireApiUser } from '@/lib/api'
import { deleteSuratUndangan } from '@/modules/surat-undangan/services/surat-undangan.server'

export const DELETE = withApi(async (request: NextRequest) => {
  await requireApiUser()
  const id = request.nextUrl.pathname.split('/').pop()!
  return ok(await deleteSuratUndangan(id))
})
