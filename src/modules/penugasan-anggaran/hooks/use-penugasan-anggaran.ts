
'use client'

import { useCallback, useEffect, useState } from 'react'

import {
  getPenugasanAnggaran,
  type PenugasanAnggaran,
} from '../services/penugasan-anggaran.service'

export function usePenugasanAnggaran() {
  const [penugasan, setPenugasan] = useState<PenugasanAnggaran[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const data = await getPenugasanAnggaran()
      setPenugasan(data)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat mengambil data',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    getPenugasanAnggaran()
      .then((data) => {
        if (!cancelled) {
          setPenugasan(data)
          setLoading(false)
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : 'Terjadi kesalahan saat mengambil data',
          )
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  return {
    penugasan,
    loading,
    error,
    refresh,
  }
}
