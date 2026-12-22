import { ok, withApi, requireApiUser } from '@/lib/api'
import { prisma } from '@/lib/prisma'

export const GET = withApi(async () => {
  await requireApiUser()
  return ok(
    await prisma.pegawai.findMany({
      where: { aktif: true },
      select: { id: true, nama: true, jabatan: true },
      orderBy: { nama: 'asc' },
    }),
  )
})
