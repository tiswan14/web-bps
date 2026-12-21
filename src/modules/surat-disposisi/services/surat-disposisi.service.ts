import type { CreateDisposisiInput, CreateSuratInput, UpdateDisposisiInput, UpdateSuratInput } from '../schemas/surat-disposisi.schema'
import type { DisposisiListItem, DisposisiListParams, DisposisiListResult, SuratArsipDto, SuratDetail, SuratListItem, SuratListParams, SuratListResult } from '../types/surat-disposisi.type'

const SURAT_URL = '/api/surat'
const DISPOSISI_URL = '/api/disposisi'
type ApiResponse<T> = { data: T }

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const isFormData = options.body instanceof FormData
  const response = await fetch(endpoint, {
    ...options,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(options.body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })
  const result = await response.json().catch(() => null)
  if (!response.ok) throw new Error(result?.error?.message ?? `Request gagal (${response.status})`)
  return (result as ApiResponse<T>).data
}

export function getSuratArsipUrl(suratId: string, download = false) {
  const base = `${SURAT_URL}/${encodeURIComponent(suratId)}/arsip`
  return download ? `${base}?download=1` : base
}

export function getSuratList(params: SuratListParams, signal?: AbortSignal) {
  const sp = new URLSearchParams({ page: String(params.page), limit: String(params.limit) })
  if (params.search) sp.set('search', params.search)
  if (params.jenis) sp.set('jenis', params.jenis)
  if (params.sifat) sp.set('sifat', params.sifat)
  if (params.tahun) sp.set('tahun', String(params.tahun))
  if (params.arsip && params.arsip !== 'all') sp.set('arsip', params.arsip)
  return request<SuratListResult>(`${SURAT_URL}?${sp}`, { signal })
}

export function getSuratById(id: string, signal?: AbortSignal) {
  return request<SuratDetail>(`${SURAT_URL}/${encodeURIComponent(id)}`, { signal })
}

export function createSurat(input: CreateSuratInput) {
  return request<SuratListItem>(SURAT_URL, { method: 'POST', body: JSON.stringify(input) })
}

export function updateSurat(id: string, input: UpdateSuratInput) {
  return request<SuratListItem>(`${SURAT_URL}/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(input) })
}

export function deleteSurat(id: string) {
  return request<{ deleted: boolean }>(`${SURAT_URL}/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function uploadSuratArsipFile(suratId: string, file: File) {
  const body = new FormData()
  body.append('file', file)
  return request<SuratArsipDto>(getSuratArsipUrl(suratId), { method: 'POST', body })
}

export function deleteSuratArsipFile(suratId: string) {
  return request<{ deleted: boolean }>(getSuratArsipUrl(suratId), { method: 'DELETE' })
}

export function getDisposisiList(params: DisposisiListParams, signal?: AbortSignal) {
  const sp = new URLSearchParams({ page: String(params.page), limit: String(params.limit) })
  if (params.search) sp.set('search', params.search)
  if (params.suratId) sp.set('suratId', params.suratId)
  if (params.kepadaPegawaiId) sp.set('kepadaPegawaiId', params.kepadaPegawaiId)
  if (params.tahun) sp.set('tahun', String(params.tahun))
  return request<DisposisiListResult>(`${DISPOSISI_URL}?${sp}`, { signal })
}

export function createDisposisi(input: CreateDisposisiInput) {
  return request<DisposisiListItem>(DISPOSISI_URL, { method: 'POST', body: JSON.stringify(input) })
}

export function updateDisposisi(id: string, input: UpdateDisposisiInput) {
  return request<DisposisiListItem>(`${DISPOSISI_URL}/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(input) })
}

export function deleteDisposisi(id: string) {
  return request<{ deleted: boolean }>(`${DISPOSISI_URL}/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
