import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const sisip = params.get('sisip') === '1'
  const hariIni = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
  const tgl = sisip ? params.get('tanggal') : hariIni

  if (!tgl || !/^\d{4}-\d{2}-\d{2}$/.test(tgl)) return Response.json({ urut: null })

  const tanggalSurat = new Date(`${tgl}T00:00:00.000Z`)
  const tahun = tanggalSurat.getUTCFullYear()

  const terakhir = await prisma.suratUndangan.aggregate({
    where: { tahun, isSisip: false, ...(sisip && { tanggalSurat: { lte: tanggalSurat } }) },
    _max: { nomorUrut: true },
  })
  const maks = terakhir._max.nomorUrut

  if (!sisip) return Response.json({ urut: String((maks ?? 0) + 1).padStart(3, '0') })
  if (!maks) return Response.json({ urut: null })

  const sisipan = await prisma.suratUndangan.findMany({
    where: { tahun, nomorUrut: maks, isSisip: true },
    select: { nomorSurat: true },
  })
  const angka = sisipan.map((s) => Number(s.nomorSurat.match(/\.(\d+)\//)?.[1] ?? 0))

  return Response.json({ urut: `${String(maks).padStart(3, '0')}.${Math.max(0, ...angka) + 1}` })
}
