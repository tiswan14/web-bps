import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  const tahun = new Date().getFullYear()
  const terakhir = await prisma.notaDinas.aggregate({ where: { tahun }, _max: { nomorUrut: true } })

  return Response.json({ nomorUrut: (terakhir._max.nomorUrut ?? 0) + 1 })
}
