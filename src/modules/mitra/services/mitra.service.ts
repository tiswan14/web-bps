import type { MitraInput } from '@/modules/mitra/schemas/mitra.schema'

export interface Mitra {
  id: string
  nik: string
  nama: string
  pekerjaan: string | null
  alamat: string | null
  bank: string | null
  rekening: string | null
  kecamatan: string
  noHp: string | null
  createdAt: string
  updatedAt: string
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

export async function getMitra(params?: {
  q?: string
  kecamatan?: string
}): Promise<Mitra[]> {
  const searchParams = new URLSearchParams()

  if (params?.q) searchParams.set('q', params.q)
  if (params?.kecamatan) {
    searchParams.set('kecamatan', params.kecamatan)
  }

  const query = searchParams.toString()
  const url = query ? `/api/mitra?${query}` : '/api/mitra'

  const response = await fetch(url, {
    cache: 'no-store',
  })

  return handleResponse<Mitra[]>(response)
}

export async function getMitraById(id: string): Promise<Mitra> {
  const response = await fetch(`/api/mitra/${id}`, {
    cache: 'no-store',
  })

  return handleResponse<Mitra>(response)
}

export async function createMitra(
  payload: MitraInput,
): Promise<Mitra> {
  const response = await fetch('/api/mitra', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  return handleResponse<Mitra>(response)
}

export async function updateMitra(
  id: string,
  payload: Partial<MitraInput>,
): Promise<Mitra> {
  const response = await fetch(`/api/mitra/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  return handleResponse<Mitra>(response)
}

export async function deleteMitra(id: string): Promise<null> {
  const response = await fetch(`/api/mitra/${id}`, {
    method: 'DELETE',
  })

  return handleResponse<null>(response)
}
