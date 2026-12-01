export interface PegawaiPenugasan {
  id: string
  nama: string
  nipBaru: string | null
  jabatan: string | null
  golongan: string
}

export interface PenugasanAnggaran {
  id: string
  kode: string
  nama: string
  pegawai: PegawaiPenugasan[]
}

export interface PegawaiPenugasanRow extends PegawaiPenugasan {
  pengelolaId: string
  pengelolaNama: string
  pengelolaKode: string
}

export interface PengelolaAnggaranPayload {
  kode: string
  nama: string
}

interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

async function handleResponse<T>(response: Response): Promise<T> {
  const result: ApiResponse<T> = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Terjadi kesalahan pada server')
  }

  return result.data
}

// Mengambil seluruh jenis pengelola beserta pegawainya
export async function getPenugasanAnggaran(): Promise<PenugasanAnggaran[]> {
  const response = await fetch('/api/penugasan-anggaran', {
    cache: 'no-store',
  })

  return handleResponse<PenugasanAnggaran[]>(response)
}

// Menambahkan jenis pengelola anggaran
export async function createPengelolaAnggaran(
  payload: PengelolaAnggaranPayload,
): Promise<PenugasanAnggaran> {
  const response = await fetch('/api/penugasan-anggaran', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  return handleResponse<PenugasanAnggaran>(response)
}

// Mengubah jenis pengelola anggaran
export async function updatePengelolaAnggaran(
  id: string,
  payload: Partial<PengelolaAnggaranPayload>,
): Promise<PenugasanAnggaran> {
  const response = await fetch(`/api/penugasan-anggaran/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  return handleResponse<PenugasanAnggaran>(response)
}

// Menghapus jenis pengelola anggaran
export async function deletePengelolaAnggaran(
  id: string,
): Promise<unknown> {
  const response = await fetch(`/api/penugasan-anggaran/${id}`, {
    method: 'DELETE',
  })

  return handleResponse<unknown>(response)
}