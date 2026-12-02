
import { useCallback, useEffect, useState } from 'react'

import {
  getMitra,
  type Mitra,
} from '@/modules/mitra/services/mitra.service'

type UseMitraParams = {
  q?: string
  kecamatan?: string
}

export function useMitra(params?: UseMitraParams) {
  const q = params?.q
  const kecamatan = params?.kecamatan

  const [data, setData] = useState<Mitra[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchMitra = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const result = await getMitra({ q, kecamatan })

      setData(result)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Gagal mengambil data mitra',
      )
    } finally {
      setLoading(false)
    }
  }, [q, kecamatan])

  useEffect(() => {
    let active = true

    getMitra({ q, kecamatan })
      .then((result) => {
        if (active) setData(result)
      })
      .catch((error: unknown) => {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : 'Gagal mengambil data mitra',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [q, kecamatan])

  return {
    data,
    loading,
    error,
    refetch: fetchMitra,
  }
}
