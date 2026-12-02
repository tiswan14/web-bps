'use client'

import { useCallback, useEffect, useState } from 'react'

import type { SuratPernyataanListItem } from '../types/surat-pernyataan.type'

export function useSuratPernyataan() {
  const [data, setData] = useState<SuratPernyataanListItem[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchSuratPernyataan = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const queryParams = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(search ? { search } : {}),
      })

      const response = await fetch(`/api/surat-pernyataan?${queryParams.toString()}`, {
        credentials: 'include',
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result?.error?.message ?? 'Gagal memuat data surat pernyataan.')
      }

      setData(result.data?.data ?? [])
      setTotal(result.data?.meta?.total ?? 0)
      setTotalPages(result.data?.meta?.totalPages ?? 1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan.')
    } finally {
      setLoading(false)
    }
  }, [page, limit, search])

  useEffect(() => {
    void fetchSuratPernyataan()
  }, [fetchSuratPernyataan])

  return {
    data,
    total,
    totalPages,
    page,
    limit,
    search,
    loading,
    error,
    setPage,
    setLimit,
    setSearch,
    mutate: fetchSuratPernyataan,
  }
}
