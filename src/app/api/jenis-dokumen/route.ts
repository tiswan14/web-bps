import { ok, requireApiUser, withApi } from '@/lib/api'
import { prisma } from '@/lib/prisma'

export const GET = withApi(async () => {
  await requireApiUser()

  const data = await prisma.jenisDokumen.findMany({
    where: {
      aktif: true,
    },
    select: {
      id: true,
      kode: true,
      nama: true,
    },
    orderBy: {
      nama: 'asc',
    },
  })

  return ok(data)
})
