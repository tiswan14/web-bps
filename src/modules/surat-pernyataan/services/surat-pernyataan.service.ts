import type {
  SuratPernyataanFilters,
  SuratPernyataanFormInput,
  SuratPernyataanListItem,
} from '../types/surat-pernyataan.type'

export type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type SuratPernyataan = {
  id: string
  pegawaiId: string
  nomorSurat: string
  jenisPerjalanan: 'DALAM_KOTA' | 'LUAR_KOTA'
  tanggalPelaksanaan: string
  tanggalSurat: string
  pegawai: {
    nama: string
    nipBaru: string
    jabatan: string
  }
  createdAt: string
  updatedAt: string
}

type ApiResponse<T> = {
  data: T
}

type PaginatedResponse<T> = {
  data: T[]
  pagination: Pagination
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(endpoint, {
    ...options,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...options.headers,
    },
  })

  const result = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      result?.error?.message ??
      result?.message ??
      `Request gagal (${response.status})`

    throw new Error(message)
  }

  return result as T
}

export async function getSuratPernyataanList(
  params?: {
    search?: string
    page?: number
    limit?: number
  } & SuratPernyataanFilters,
) {
  const searchParams = new URLSearchParams()

  if (params?.search) {
    searchParams.set('search', params.search)
  }

  if (params?.jenisPerjalanan) {
    searchParams.set('jenisPerjalanan', params.jenisPerjalanan)
  }

  if (params?.statusArsip) {
    searchParams.set('statusArsip', params.statusArsip)
  }

  if (params?.pegawaiId) {
    searchParams.set('pegawaiId', params.pegawaiId)
  }

  searchParams.set('page', String(params?.page ?? 1))
  searchParams.set('limit', String(params?.limit ?? 10))

  const response = await request<
    ApiResponse<PaginatedResponse<SuratPernyataanListItem>>
  >(`/api/surat-pernyataan?${searchParams.toString()}`)

  return response.data
}

export async function getSuratPernyataanById(id: string) {
  const response = await request<ApiResponse<SuratPernyataan>>(
    `/api/surat-pernyataan/${id}`,
  )

  return response.data
}

export async function createSuratPernyataan(
  payload: SuratPernyataanFormInput,
) {
  const response = await request<ApiResponse<SuratPernyataan>>(
    '/api/surat-pernyataan',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    },
  )

  return response.data
}

export async function updateSuratPernyataan(
  id: string,
  payload: SuratPernyataanFormInput,
) {
  const response = await request<ApiResponse<SuratPernyataan>>(
    `/api/surat-pernyataan/${id}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    },
  )

  return response.data
}

export async function deleteSuratPernyataan(id: string) {
  await request<ApiResponse<null>>(`/api/surat-pernyataan/${id}`, {
    method: 'DELETE',
  })
}
