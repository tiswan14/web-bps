'use client'

import { useCallback, useEffect, useState } from 'react'

import {
  getArsipDokumenList,
  type ArsipDokumenListItem,
  type Pagination,
} from '../services/arsip-dokumen.service'

const INITIAL_PAGINATION: Pagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
}

type ListParams = {
  search?: string
  page: number
  limit: number
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'Terjadi kesalahan. Silakan coba kembali.'
}

export function useArsipDokumen() {
  const [data, setData] = useState<ArsipDokumenListItem[]>([])
  const [pagination, setPagination] = useState(INITIAL_PAGINATION)
  const [params, setParams] = useState<ListParams>({
    page: 1,
    limit: 10,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    getArsipDokumenList(params)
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

  return {
    data,
    pagination,
    params,
    loading,
    error,
    setSearch,
    setPage,
    setLimit,
    refresh: reload,
  }
}
