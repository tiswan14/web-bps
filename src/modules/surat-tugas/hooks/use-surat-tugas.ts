'use client'

import { useCallback, useEffect, useState } from 'react'

import {
  createSuratTugas,
  deleteSuratTugas,
  getSuratTugasList,
  updateSuratTugas,
  type StatusSuratTugas,
  type SuratTugasListItem,
} from '../services/surat-tugas.service'
import type { SuratTugasFormValues } from '../schemas/surat-tugas.schema'

import type { Pagination } from '../services/surat-tugas.service'

const INITIAL_PAGINATION: Pagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
}

type ListParams = {
  search?: string
  status?: StatusSuratTugas | 'SEMUA'
  page: number
  limit: number
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'Terjadi kesalahan. Silakan coba kembali.'
}

export function useSuratTugas() {
  const [data, setData] = useState<SuratTugasListItem[]>([])
  const [pagination, setPagination] = useState(INITIAL_PAGINATION)
  const [params, setParams] = useState<ListParams>({
    page: 1,
    limit: 10,
    status: 'SEMUA',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    getSuratTugasList(params)
      .then((result) => {
        if (cancelled) return

        setData(result.data)
        setPagination(result.pagination)
        setError(null)
      })
      .catch((requestError: unknown) => {
        if (cancelled) return

        setError(getErrorMessage(requestError))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [params, reloadKey])

  const reload = useCallback(() => {
    setLoading(true)
    setReloadKey((current) => current + 1)
  }, [])

  const setSearch = useCallback((search: string) => {
    setLoading(true)
    setParams((current) => ({
      ...current,
      search: search || undefined,
      page: 1,
    }))
  }, [])

  const setStatus = useCallback((status: ListParams['status']) => {
    setLoading(true)
    setParams((current) => ({
      ...current,
      status,
      page: 1,
    }))
  }, [])

  const setPage = useCallback((page: number) => {
    setLoading(true)
    setParams((current) => ({
      ...current,
      page,
    }))
  }, [])

  const setLimit = useCallback((limit: number) => {
    setLoading(true)
    setParams((current) => ({
      ...current,
      limit,
      page: 1,
    }))
  }, [])

  const addItem = useCallback(async (payload: SuratTugasFormValues) => {
    setSaving(true)
    setError(null)

    try {
      await createSuratTugas(payload)
      setParams((current) => ({ ...current, page: 1 }))
      reload()
      return true
    } catch (requestError) {
      setError(getErrorMessage(requestError))
      return false
    } finally {
      setSaving(false)
    }
  }, [reload])

  const editItem = useCallback(async (
    id: string,
    payload: SuratTugasFormValues,
  ) => {
    setSaving(true)
    setError(null)

    try {
      await updateSuratTugas(id, payload)
      reload()
      return true
    } catch (requestError) {
      setError(getErrorMessage(requestError))
      return false
    } finally {
      setSaving(false)
    }
  }, [reload])

  const removeItem = useCallback(async (item: SuratTugasListItem) => {
    setDeleting(true)
    setError(null)

    try {
      await deleteSuratTugas(item.id)

      setParams((current) => ({
        ...current,
        page:
          data.length === 1 && pagination.page > 1
            ? pagination.page - 1
            : current.page,
      }))

      reload()
      return true
    } catch (requestError) {
      setError(getErrorMessage(requestError))
      return false
    } finally {
      setDeleting(false)
    }
  }, [data.length, pagination.page, reload])

  return {
    data,
    pagination,
    params,
    loading,
    saving,
    deleting,
    error,
    setSearch,
    setStatus,
    setPage,
    setLimit,
    refresh: reload,
    addItem,
    editItem,
    removeItem,
  }
}
