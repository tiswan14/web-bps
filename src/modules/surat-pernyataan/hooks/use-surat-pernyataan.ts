'use client'

import { useCallback, useEffect, useState } from 'react'

import {
  createSuratPernyataan as createSuratPernyataanRequest,
  deleteSuratPernyataan as deleteSuratPernyataanRequest,
  getSuratPernyataanList,
  updateSuratPernyataan as updateSuratPernyataanRequest,
} from '../services/surat-pernyataan.service'

import type { SuratPernyataanFormInput } from '../types/surat-pernyataan.type'
import type { SuratPernyataanListItem } from '../types/surat-pernyataan.type'

export function useSuratPernyataan() {
  const [data, setData] = useState<SuratPernyataanListItem[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const mutate = useCallback(() => {
    setRefreshKey((current) => current + 1)
  }, [])

  useEffect(() => {
    let active = true

    async function loadData() {
      setLoading(true)
      setError(null)

      try {
        const response = await getSuratPernyataanList({
          page,
          limit,
          search,
        })

        if (!active) return

        setData(response.data)
        setTotal(response.pagination.total)
        setTotalPages(response.pagination.totalPages)
      } catch (err) {
        if (!active) return

        setError(
          err instanceof Error ? err.message : 'Gagal memuat data surat pernyataan.',
        )
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void loadData()

    return () => {
      active = false
    }
  }, [page, limit, search, refreshKey])

  const handleSetLimit = useCallback((value: number) => {
    setLimit(value)
    setPage(1)
  }, [])

  const createItem = useCallback(async (payload: SuratPernyataanFormInput) => {
    setSaving(true)

    try {
      const result = await createSuratPernyataanRequest(payload)
      mutate()
      return result
    } finally {
      setSaving(false)
    }
  }, [mutate])

  const updateItem = useCallback(async (
    id: string,
    payload: SuratPernyataanFormInput,
  ) => {
    setSaving(true)

    try {
      const result = await updateSuratPernyataanRequest(id, payload)
      mutate()
      return result
    } finally {
      setSaving(false)
    }
  }, [mutate])

  const deleteItem = useCallback(async (id: string) => {
    setDeleting(true)

    try {
      await deleteSuratPernyataanRequest(id)
      mutate()
    } finally {
      setDeleting(false)
    }
  }, [mutate])

  return {
    data,
    total,
    totalPages,
    page,
    limit,
    search,
    loading,
    saving,
    deleting,
    error,
    setPage,
    setLimit: handleSetLimit,
    setSearch,
    mutate,
    createItem,
    updateItem,
    deleteItem,
  }
}
