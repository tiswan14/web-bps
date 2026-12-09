'use client'

import { useEffect, useState } from 'react'

import { getPegawai } from '@/modules/pegawai/services/pegawai.service'

export type PegawaiOption = {
  id: string
  nama: string
}

export function usePegawaiOptions() {
  const [options, setOptions] = useState<PegawaiOption[]>([])

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const response = await getPegawai({
          limit: 100,
          signal: controller.signal,
        })

        if (controller.signal.aborted) return

        setOptions(
          response.data
            .map((item) => ({ id: item.id, nama: item.nama }))
            .sort((a, b) => a.nama.localeCompare(b.nama)),
        )
      } catch {
        if (controller.signal.aborted) return
        setOptions([])
      }
    }

    void load()

    return () => controller.abort()
  }, [])

  return options
}
