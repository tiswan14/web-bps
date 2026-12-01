import type { PenugasanAnggaran } from '@/modules/penugasan-anggaran/services/penugasan-anggaran.service'
import type { PegawaiRingkas } from '@/modules/pengelola-anggaran/types/pengelola-anggaran.type'
type ApiResult<T = undefined> = {
  success: boolean
  message: string
  data?: T
}

async function request<T = undefined>(
  url: string,
  init?: RequestInit,
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, init)
    return await res.json()
  } catch {
    return { success: false, message: 'Tidak dapat terhubung ke server' }
  }
}

function sendPegawai(id: string, pegawaiId: string, method: 'POST' | 'DELETE') {
  return request(`/api/penugasan-anggaran/${id}/pegawai`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pegawaiId }),
  })
}

export const getPengelolaAnggaran = (search: string) =>
  request<PenugasanAnggaran[]>(
    `/api/penugasan-anggaran?q=${encodeURIComponent(search)}`,
  )

export const getPegawaiTersedia = () =>
  request<PegawaiRingkas[]>('/api/penugasan-anggaran/pegawai-tersedia')

export const assignPegawai = (id: string, pegawaiId: string) =>
  sendPegawai(id, pegawaiId, 'POST')

export const unassignPegawai = (id: string, pegawaiId: string) =>
  sendPegawai(id, pegawaiId, 'DELETE')
