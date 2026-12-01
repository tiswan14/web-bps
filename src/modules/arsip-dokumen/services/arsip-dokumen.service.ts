export type JenisDokumenOption = {
  id: string
  kode: string
  nama: string
}

export type ArsipDokumenListItem = {
  id: string
  nomorDokumen: string | null
  judul: string
  tanggalDokumen: string
  tanggalArsip: string
  keterangan: string | null
  sumber: 'MODUL_SIMARLIN' | 'UNGGAH_MANUAL'
  metodeTandaTangan: 'MANUAL' | 'ELEKTRONIK' | 'TIDAK_DICANTUMKAN'
  googleDriveFileName: string
  googleDriveMimeType: string
  jenisDokumen: JenisDokumenOption
  createdBy: {
    id: string
    username: string
  }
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

export async function getArsipDokumenList(params?: {
  search?: string
  page?: number
  limit?: number
}) {
  const searchParams = new URLSearchParams()

  if (params?.search) {
    searchParams.set('search', params.search)
  }

  searchParams.set('page', String(params?.page ?? 1))
  searchParams.set('limit', String(params?.limit ?? 10))

  const response = await request<
    ApiResponse<PaginatedResponse<ArsipDokumenListItem>>
  >(`/api/arsip-dokumen?${searchParams.toString()}`)

  return response.data
}

export type ArsipDokumenDetail = ArsipDokumenListItem & {
  googleDriveFileSize: string
  googleDriveFolderId: string | null
  sumberModul: string | null
  sumberDokumenId: string | null
  createdBy: {
    id: string
    username: string
    pegawai: {
      nama: string
      jabatan: string
    } | null
  }
  updatedAt: string
}

export async function getArsipDokumenById(id: string) {
  const response = await request<ApiResponse<ArsipDokumenDetail>>(
    `/api/arsip-dokumen/${id}`,
  )

  return response.data
}

export async function deleteArsipDokumen(id: string) {
  const response = await request<ApiResponse<{ deleted: boolean; id: string }>>(
    `/api/arsip-dokumen/${id}`,
    {
      method: 'DELETE',
    },
  )

  return response.data
}
