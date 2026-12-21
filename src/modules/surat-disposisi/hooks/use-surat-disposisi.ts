'use client'
import { useCallback, useEffect, useState } from 'react'
import { getDisposisiList, getSuratList } from '../services/surat-disposisi.service'
import type { DisposisiListItem, JenisSurat, SifatSurat, SuratArsipFilter, SuratListItem, SuratPagination, SuratSummary } from '../types/surat-disposisi.type'

const EMPTY_PAGE: SuratPagination = { page: 1, limit: 10, total: 0, totalPages: 1 }
const EMPTY_SUMMARY: SuratSummary = { masuk: 0, keluar: 0, penting: 0, belumArsip: 0, totalDisposisi: 0 }

export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => { const t = setTimeout(() => setDebounced(value), delay); return () => clearTimeout(t) }, [value, delay])
  return debounced
}

type SuratHookParams = { page: number; limit: number; search?: string; jenis?: JenisSurat; sifat?: SifatSurat; tahun?: number; arsip?: SuratArsipFilter; enabled?: boolean }
export function useSuratList(p: SuratHookParams) {
  const { page, limit, search, jenis, sifat, tahun, arsip, enabled = true } = p
  const [items, setItems] = useState<SuratListItem[]>([])
  const [pagination, setPagination] = useState<SuratPagination>(EMPTY_PAGE)
  const [summary, setSummary] = useState<SuratSummary>(EMPTY_SUMMARY)
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)
  const [rev, setRev] = useState(0)
  const mutate = useCallback(() => setRev((v) => v + 1), [])
  useEffect(() => {
    if (!enabled) return
    const c = new AbortController()
    async function load() {
      setLoading(true); setError(null)
      try {
        const res = await getSuratList({ page, limit, search, jenis, sifat, tahun, arsip }, c.signal)
        if (c.signal.aborted) return
        setItems(res.items); setPagination(res.pagination); setSummary(res.summary)
      } catch (err) {
        if (!c.signal.aborted) setError(err instanceof Error ? err.message : 'Gagal memuat data surat.')
      } finally { if (!c.signal.aborted) setLoading(false) }
    }
    void load()
    return () => c.abort()
  }, [enabled, page, limit, search, jenis, sifat, tahun, arsip, rev])
  return { items, pagination, summary, loading, error, mutate }
}

type DispHookParams = { page: number; limit: number; search?: string; suratId?: string; kepadaPegawaiId?: string; tahun?: number; enabled?: boolean }
export function useDisposisiList(p: DispHookParams) {
  const { page, limit, search, suratId, kepadaPegawaiId, tahun, enabled = true } = p
  const [items, setItems] = useState<DisposisiListItem[]>([])
  const [pagination, setPagination] = useState<SuratPagination>(EMPTY_PAGE)
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)
  const [rev, setRev] = useState(0)
  const mutate = useCallback(() => setRev((v) => v + 1), [])
  useEffect(() => {
    if (!enabled) return
    const c = new AbortController()
    async function load() {
      setLoading(true); setError(null)
      try {
        const res = await getDisposisiList({ page, limit, search, suratId, kepadaPegawaiId, tahun }, c.signal)
        if (c.signal.aborted) return
        setItems(res.items); setPagination(res.pagination)
      } catch (err) {
        if (!c.signal.aborted) setError(err instanceof Error ? err.message : 'Gagal memuat data disposisi.')
      } finally { if (!c.signal.aborted) setLoading(false) }
    }
    void load()
    return () => c.abort()
  }, [enabled, page, limit, search, suratId, kepadaPegawaiId, tahun, rev])
  return { items, pagination, loading, error, mutate }
}
