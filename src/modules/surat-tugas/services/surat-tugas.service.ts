import type { SuratTugasFormInput } from '../types/surat-tugas.type'

export type StatusSuratTugas =
  | 'DRAFT'
  | 'DIARSIPKAN'

export type JenisPesertaSuratTugas = 'PEGAWAI' | 'MITRA'

export type SuratTugasPeserta = {
  id: string
  jenisPeserta: JenisPesertaSuratTugas
  pegawaiId: string | null
  mitraId: string | null
  nama: string
  asalKecamatan: string | null
  jabatan: string
  createdAt: string
  updatedAt: string
}

export type SuratTugasArsip = {
  id: string
  namaFile: string
  mimeType: string
  ukuran: number
  uploadedAt: string
}

export type SuratTugas = {
  id: string
  nomorSurat: string
  tanggalSurat: string
  menimbang: string[]
  mengingat: string[]
  tujuan: string
  tanggalPelaksanaan: string
  lokasiPelaksanaan: string
  namaPenandatangan: string
  jabatanPenandatangan: string
  status: StatusSuratTugas
  peserta: SuratTugasPeserta[]
  fileArsip: SuratTugasArsip | null
  createdAt: string
  updatedAt: string
}

export type SuratTugasListItem = Omit<SuratTugas, 'peserta' | 'fileArsip'> & {
  _count: {
    peserta: number
  }
}

export type PegawaiSuratTugasOption = {
  id: string
  nama: string
  nipBaru: string
  jabatan: string
}

export type MitraSuratTugasOption = {
  id: string
  nama: string
  nik: string
  pekerjaan: string | null
  kecamatan: string
}

export type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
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

export async function getSuratTugasList(params?: {
  search?: string
  status?: StatusSuratTugas | 'SEMUA'
  page?: number
  limit?: number
}) {
  const searchParams = new URLSearchParams()

  if (params?.search) {
    searchParams.set('search', params.search)
  }

  if (params?.status && params.status !== 'SEMUA') {
    searchParams.set('status', params.status)
  }

  searchParams.set('page', String(params?.page ?? 1))
  searchParams.set('limit', String(params?.limit ?? 10))

  const response = await request<
    ApiResponse<PaginatedResponse<SuratTugasListItem>>
  >(`/api/surat-tugas?${searchParams.toString()}`)

  return response.data
}

export async function getSuratTugasById(id: string) {
  const response = await request<ApiResponse<SuratTugas>>(
    `/api/surat-tugas/${id}`,
  )

  return response.data
}

export async function createSuratTugas(
  payload: SuratTugasFormInput,
) {
  const response = await request<ApiResponse<SuratTugas>>(
    '/api/surat-tugas',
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

export async function updateSuratTugas(
  id: string,
  payload: SuratTugasFormInput,
) {
  const response = await request<ApiResponse<SuratTugas>>(
    `/api/surat-tugas/${id}`,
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

export async function deleteSuratTugas(id: string) {
  const response = await request<
    ApiResponse<{ id: string; message: string }>
  >(`/api/surat-tugas/${id}`, {
    method: 'DELETE',
  })

  return response.data
}

export async function searchPegawaiSuratTugas(params?: {
  search?: string
  page?: number
  limit?: number
}) {
  const searchParams = new URLSearchParams()

  if (params?.search) {
    searchParams.set('search', params.search)
  }

  searchParams.set('page', String(params?.page ?? 1))
  searchParams.set('limit', String(params?.limit ?? 20))

  const response = await request<
    ApiResponse<PaginatedResponse<PegawaiSuratTugasOption>>
  >(`/api/surat-tugas/peserta/pegawai?${searchParams.toString()}`)

  return response.data
}

export async function searchMitraSuratTugas(params?: {
  search?: string
  page?: number
  limit?: number
}) {
  const searchParams = new URLSearchParams()

  if (params?.search) {
    searchParams.set('search', params.search)
  }

  searchParams.set('page', String(params?.page ?? 1))
  searchParams.set('limit', String(params?.limit ?? 20))

  const response = await request<
    ApiResponse<PaginatedResponse<MitraSuratTugasOption>>
  >(`/api/surat-tugas/peserta/mitra?${searchParams.toString()}`)

  return response.data
}

export function getSuratTugasArsipUrl(id: string, download = false) {
  return `/api/surat-tugas/${id}/arsip${download ? '?download=1' : ''}`
}

export async function uploadSuratTugasArsip(id: string, file: File) {
  const formData = new FormData()

  formData.set('file', file)

  const response = await request<ApiResponse<SuratTugasArsip>>(
    `/api/surat-tugas/${id}/arsip`,
    {
      method: 'POST',
      body: formData,
    },
  )

  return response.data
}

export async function deleteSuratTugasArsip(id: string) {
  const response = await request<
    ApiResponse<{ id: string; message: string }>
  >(`/api/surat-tugas/${id}/arsip`, {
    method: 'DELETE',
  })

  return response.data
}
