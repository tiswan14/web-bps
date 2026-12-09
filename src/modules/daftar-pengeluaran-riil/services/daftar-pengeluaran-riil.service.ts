import type {
  DaftarPengeluaranRiilFormInput,
  DaftarPengeluaranRiilListItem,
  DaftarPengeluaranRiilListParams,
  DaftarPengeluaranRiilListResult,
  PpkOption,
} from '../types/daftar-pengeluaran-riil.type'

const BASE_URL = '/api/daftar-pengeluaran-riil'

type ApiResponse<T> = {
  data: T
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
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  const result = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      result?.error?.message ?? `Request gagal (${response.status})`,
    )
  }

  return (result as ApiResponse<T>).data
}

export function getDaftarPengeluaranRiilDocumentUrl(id: string) {
  return `${BASE_URL}/${id}/document`
}

export function getDaftarPengeluaranRiilList(
  params: DaftarPengeluaranRiilListParams,
  signal?: AbortSignal,
) {
  const searchParams = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
  })

  if (params.search) searchParams.set('search', params.search)
  if (params.status) searchParams.set('status', params.status)
  if (params.pegawaiId) searchParams.set('pegawaiId', params.pegawaiId)

  return request<DaftarPengeluaranRiilListResult>(
    `${BASE_URL}?${searchParams.toString()}`,
    { signal },
  )
}

export function createDaftarPengeluaranRiil(
  payload: DaftarPengeluaranRiilFormInput,
) {
  return request<DaftarPengeluaranRiilListItem>(BASE_URL, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateDaftarPengeluaranRiil(
  id: string,
  payload: DaftarPengeluaranRiilFormInput,
) {
  return request<DaftarPengeluaranRiilListItem>(`${BASE_URL}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export async function deleteDaftarPengeluaranRiil(id: string) {
  await request<{ id: string; message: string }>(`${BASE_URL}/${id}`, {
    method: 'DELETE',
  })
}

export function getPpkOptions(signal?: AbortSignal) {
  return request<PpkOption[]>(`${BASE_URL}/ppk`, { signal })
}
