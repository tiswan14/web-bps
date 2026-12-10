'use client'

import { useCallback, useEffect, useState } from 'react'

import {
  createDaftarPengeluaranRiil as createRequest,
  deleteDaftarPengeluaranRiil as deleteRequest,
  getDaftarPengeluaranRiilList,
  updateDaftarPengeluaranRiil as updateRequest,
} from '../services/daftar-pengeluaran-riil.service'
import type {
  DaftarPengeluaranRiilFilters,
  DaftarPengeluaranRiilFormInput,
  DaftarPengeluaranRiilListItem,
  StatusDaftarPengeluaranRiil,
} from '../types/daftar-pengeluaran-riil.type'

const SEARCH_DEBOUNCE_MS = 400
const DEFAULT_LIMIT = 10

function useDebouncedValue<T>(value: T, delay: number) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delay)

    return () => clearTimeout(timeout)
  }, [value, delay])

  return debounced
}

export function useDaftarPengeluaranRiil() {
  const [data, setData] = useState<DaftarPengeluaranRiilListItem[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [limit, setLimitState] = useState(DEFAULT_LIMIT)
  const [searchInput, setSearchInput] = useState('')
  const [filters, setFilters] = useState<DaftarPengeluaranRiilFilters>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const search = useDebouncedValue(searchInput.trim(), SEARCH_DEBOUNCE_MS)
  const { status, pegawaiId } = filters

  const mutate = useCallback(() => {
    setRefreshKey((current) => current + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError(null)

      try {
        const result = await getDaftarPengeluaranRiilList(
          { page, limit, search: search || undefined, status, pegawaiId },
          controller.signal,
        )

        if (controller.signal.aborted) return

        setData(result.data)
        setTotal(result.pagination.total)
        setTotalPages(result.pagination.totalPages)
      } catch (err) {
        if (controller.signal.aborted) return

        setError(
          err instanceof Error
            ? err.message
            : 'Gagal memuat data daftar pengeluaran riil.',
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => controller.abort()
  }, [page, limit, search, status, pegawaiId, refreshKey])

  const setLimit = useCallback((value: number) => {
    setLimitState(value)
    setPage(1)
  }, [])

  const setSearch = useCallback((value: string) => {
    setSearchInput(value)
    setPage(1)
  }, [])

  const setStatus = useCallback(
    (value: StatusDaftarPengeluaranRiil | undefined) => {
      setFilters((current) => ({ ...current, status: value }))
      setPage(1)
    },
    [],
  )

  const setPegawaiId = useCallback((value: string | undefined) => {
    setFilters((current) => ({ ...current, pegawaiId: value }))
    setPage(1)
  }, [])

  const resetFilters = useCallback(() => {
    setSearchInput('')
    setFilters({})
    setPage(1)
  }, [])

  const createItem = useCallback(
    async (payload: DaftarPengeluaranRiilFormInput) => {
      setSaving(true)

      try {
        const result = await createRequest(payload)
        mutate()

        return result
      } finally {
        setSaving(false)
      }
    },
    [mutate],
  )

  const updateItem = useCallback(
    async (id: string, payload: DaftarPengeluaranRiilFormInput) => {
      setSaving(true)

      try {
        const result = await updateRequest(id, payload)
        mutate()

        return result
      } finally {
        setSaving(false)
      }
    },
    [mutate],
  )

  const deleteItem = useCallback(
    async (id: string) => {
      setDeleting(true)

      try {
        await deleteRequest(id)

        // Menghapus satu-satunya baris di halaman terakhir: mundur satu halaman.
        // Mengubah page sudah memicu muat ulang, jadi mutate tidak perlu dipanggil.
        if (data.length === 1 && page > 1) {
          setPage(page - 1)
        } else {
          mutate()
        }
      } finally {
        setDeleting(false)
      }
    },
    [data.length, page, mutate],
  )

  return {
    data,
    total,
    totalPages,
    page,
    limit,
    search: searchInput,
    status,
    pegawaiId,
    hasActiveFilter: Boolean(searchInput || status || pegawaiId),
    loading,
    saving,
    deleting,
    error,
    setPage,
    setLimit,
    setSearch,
    setStatus,
    setPegawaiId,
    resetFilters,
    mutate,
    createItem,
    updateItem,
    deleteItem,
  }
}
