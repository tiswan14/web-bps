export type CreatePengelolaAnggaranPayload = {
  kode: string
  nama: string
}

export async function createPengelolaAnggaran(
  payload: CreatePengelolaAnggaranPayload,
) {
  const response = await fetch('/api/penugasan-anggaran', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  const result = await response.json().catch(() => null)

  if (!response.ok || !result?.success) {
    throw new Error(result?.message ?? 'Gagal menambahkan pengelola anggaran')
  }

  return result.data
}
