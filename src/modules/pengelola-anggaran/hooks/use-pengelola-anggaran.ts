'use client'

import { useCallback, useEffect, useState } from 'react'

import { getPengelolaAnggaran } from '@/lib/api/penugasan-anggaran'

import type { PenugasanAnggaran } from '@/modules/penugasan-anggaran/services/penugasan-anggaran.service'

export function usePengelolaAnggaran() {
  const [pengelolaAnggaran, setPengelolaAnggaran] = useState<
    PenugasanAnggaran[]
  >([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    getPengelolaAnggaran('').then((res) => {
      if (cancelled) return

      if (res.success && res.data) {
        setPengelolaAnggaran(res.data)
        setError(null)
      } else {
        setError(res.message)
      }

      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const refresh = useCallback(() => {
    setLoading(true)
    setReloadKey((previous) => previous + 1)
  }, [])

  return { pengelolaAnggaran, loading, error, refresh }
}
