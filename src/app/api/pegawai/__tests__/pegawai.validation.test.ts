import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import { prisma } from '@/lib/prisma'

const BASE_URL = process.env.TEST_BASE_URL ?? 'http://localhost:3001'
const PASSWORD = 'Test-Password-123'

const suffix = randomUUID()
const shortId = suffix.slice(0, 8)
const NAMA_PREFIX = 'Validation Test'

const testUser = {
  username: `validation_${shortId}`,
  email: `validation_${suffix}@test.local`,
}

function createIdentity() {
  const id = randomUUID().replaceAll('-', '')

  return {
    nipLama: `VALL${id.slice(0, 10)}`,
    nipBaru: `VALB${id.slice(0, 16)}`,
    nik: `VALN${id.slice(0, 12)}`,
  }
}

const existingPegawai = {
  nama: `${NAMA_PREFIX} Existing`,
  ...createIdentity(),
  jabatan: 'Staf Test',
  golongan: 'III/a',
  pangkat: 'Penata Muda',
}

let sessionCookie = ''
let pegawaiId = ''

function buildPayload(overrides: Record<string, unknown> = {}) {
  return {
    nama: `${NAMA_PREFIX} Baru`,
    ...createIdentity(),
    jabatan: 'Staf Test',
    golongan: 'III/a',
    pangkat: 'Penata Muda',
    username: `validation_${shortId}_${randomUUID().slice(0, 6)}`,
    emailAkun: `validation_${randomUUID()}@test.local`,
    password: PASSWORD,
    ...overrides,
  }
}

async function apiRequest(
  path: string,
  options: RequestInit = {},
) {
  const headers = new Headers(options.headers)

  headers.set('Cookie', sessionCookie)
  headers.set('Content-Type', 'application/json')

  return fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  })
}

function postPegawai(overrides: Record<string, unknown> = {}) {
  return apiRequest('/api/pegawai', {
    method: 'POST',
    body: JSON.stringify(buildPayload(overrides)),
  })
}

function patchPegawai(payload: Record<string, unknown>) {
  return apiRequest(`/api/pegawai/${pegawaiId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

async function createSession() {
  const response = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      identifier: testUser.username,
      password: PASSWORD,
    }),
  })

  if (!response.ok) {
    throw new Error(`Login testing gagal: HTTP ${response.status}`)
  }

  const setCookie = response.headers.get('set-cookie')
  const cookie = setCookie?.match(/simarlin_session=[^;]+/)?.[0]

  if (!cookie) {
    throw new Error('Session cookie tidak ditemukan')
  }

  return cookie
}

describe('Pegawai Validation Integration Test', () => {
  beforeAll(async () => {
    const passwordHash = await bcrypt.hash(PASSWORD, 4)

    await prisma.user.create({
      data: {
        ...testUser,
        passwordHash,
        role: 'ADMIN',
      },
    })

    const pegawai = await prisma.pegawai.create({
      data: existingPegawai,
    })

    pegawaiId = pegawai.id
    sessionCookie = await createSession()
  })

  afterAll(async () => {
    // Pegawai dihapus lebih dulu karena FK userId bersifat Restrict.
    await prisma.pegawai.deleteMany({
      where: { nama: { startsWith: NAMA_PREFIX } },
    })

    await prisma.user.deleteMany({
      where: { username: { startsWith: `validation_${shortId}` } },
    })
  })

  it('should reject empty nama', async () => {
    const response = await postPegawai({ nama: '' })

    expect(response.status).toBe(400)
  })

  it('should reject empty NIP lama', async () => {
    const response = await postPegawai({ nipLama: '' })

    expect(response.status).toBe(400)
  })

  it('should reject invalid field types', async () => {
    const response = await postPegawai({ nama: 12345, nik: true })

    expect(response.status).toBe(400)
  })

  it('should reject password shorter than 8 characters', async () => {
    const response = await postPegawai({ password: 'short' })

    expect(response.status).toBe(400)
  })

  it('should reject duplicate NIP lama', async () => {
    const response = await postPegawai({
      nipLama: existingPegawai.nipLama,
    })

    expect(response.status).toBe(409)
  })

  it('should reject duplicate NIK', async () => {
    const response = await postPegawai({ nik: existingPegawai.nik })

    expect(response.status).toBe(409)
  })

  it('should reject invalid nama type during update', async () => {
    const response = await patchPegawai({ nama: 12345 })

    expect(response.status).toBe(400)
  })

  it('should reject unknown field during update', async () => {
    const response = await patchPegawai({
      fungsiId: `fungsi-${randomUUID()}`,
    })

    expect(response.status).toBe(400)
  })
})
