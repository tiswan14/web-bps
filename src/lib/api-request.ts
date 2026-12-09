import type { NextRequest } from 'next/server'
import type { z } from 'zod'

import { ApiError } from '@/lib/api'

export async function parseJsonBody<T extends z.ZodType>(
  request: NextRequest,
  schema: T,
): Promise<z.output<T>> {
  const body: unknown = await request.json().catch(() => {
    throw new ApiError(
      400,
      'INVALID_JSON',
      'Body permintaan harus berupa JSON yang valid.',
    )
  })

  const result = schema.safeParse(body)

  if (!result.success) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      result.error.issues[0]?.message ?? 'Data tidak valid.',
    )
  }

  return result.data
}
