'use client'

import { useEffect, useState } from 'react'

import { getPegawai } from '@/modules/pegawai/services/pegawai.service'

import { getPpkOptions } from '../services/daftar-pengeluaran-riil.service'
import type {
  PegawaiOption,
  PpkOption,
} from '../types/daftar-pengeluaran-riil.type'

const PEGAWAI_LIMIT = 100

export function useFormOptions() {
  const [pegawaiOptions, setPegawaiOptions] = useState<PegawaiOption[]>([])
  const [ppkOptions, setPpkOptions] = useState<PpkOption[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError(null)

      try {
        const [pegawai, ppk] = await Promise.all([
          getPegawai({ page: 1, limit: PEGAWAI_LIMIT, signal: controller.signal }),
          getPpkOptions(controller.signal),
        ])

        if (controller.signal.aborted) return

        setPegawaiOptions(
          pegawai.data
            .filter((item) => item.aktif)
            .map((item) => ({
              id: item.id,
              nama: item.nama,
              nipBaru: item.nipBaru,
            }))
            .sort((a, b) => a.nama.localeCompare(b.nama)),
        )
        setPpkOptions(ppk)
      } catch (err) {
        if (controller.signal.aborted) return

        setError(
          err instanceof Error ? err.message : 'Gagal memuat pilihan pegawai.',
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => controller.abort()
  }, [])

  return { pegawaiOptions, ppkOptions, loading, error }
}
