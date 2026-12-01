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
  const [data, setData] = useState<Mitra[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchMitra = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const result = await getMitra(params)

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
  }, [params?.q, params?.kecamatan])

  useEffect(() => {
    void fetchMitra()
  }, [fetchMitra])

  return {
    data,
    loading,
    error,
    refetch: fetchMitra,
  }
}
