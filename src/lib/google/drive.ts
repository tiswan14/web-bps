import { google, type drive_v3 } from 'googleapis'
import { prisma } from '@/lib/prisma'
import { createGoogleOAuthClient } from '@/lib/google/oauth'
import { decryptToken } from '@/lib/google/token-encryption'

const CONFIG_ID = 'central'
const FOLDER_MIME_TYPE = 'application/vnd.google-apps.folder'

const SUBFOLDERS = [
  'surat_tugas',
  'surat_pernyataan',
  'pengeluaran_riil',
  'arsip_dokumen',
  'arsip_tugas',
] as const

export type GoogleDriveFolders = {
  root: string
  surat_tugas: string
  surat_pernyataan: string
  pengeluaran_riil: string
  arsip_dokumen: string
  arsip_tugas: string
}

export async function getGoogleDriveClient() {
  const config = await prisma.googleDriveConfig.findUnique({
    where: { id: CONFIG_ID },
  })

  if (!config?.isConnected || !config.refreshToken) {
    throw new Error('Akun Google Drive belum terhubung')
  }

  const oauth2Client = createGoogleOAuthClient()

  oauth2Client.setCredentials({
    refresh_token: decryptToken(config.refreshToken),
  })

  return google.drive({
    version: 'v3',
    auth: oauth2Client,
  })
}

async function findOrCreateFolder(
  drive: drive_v3.Drive,
  name: string,
  parentId?: string,
): Promise<string> {
  const escapedName = name.replace(/\\/g, '\\\\').replace(/'/g, "\\'")

  const conditions = [
    `name = '${escapedName}'`,
    `mimeType = '${FOLDER_MIME_TYPE}'`,
    'trashed = false',
  ]

  if (parentId) {
    conditions.push(`'${parentId}' in parents`)
  }

  const result = await drive.files.list({
    q: conditions.join(' and '),
    fields: 'files(id, name)',
    pageSize: 100,
  })

  const existingFolder = result.data.files?.[0]

  if (existingFolder?.id) {
    return existingFolder.id
  }

  const createdFolder = await drive.files.create({
    requestBody: {
      name,
      mimeType: FOLDER_MIME_TYPE,
      ...(parentId ? { parents: [parentId] } : {}),
    },
    fields: 'id',
  })

  if (!createdFolder.data.id) {
    throw new Error(`Gagal membuat folder ${name}`)
  }

  return createdFolder.data.id
}

export async function ensureGoogleDriveFolders(): Promise<GoogleDriveFolders> {
  const drive = await getGoogleDriveClient()

  const root = await findOrCreateFolder(drive, 'SIMARLIN')

  await prisma.googleDriveConfig.update({
    where: { id: CONFIG_ID },
    data: { rootFolderId: root },
  })

  const folders = await Promise.all(
    SUBFOLDERS.map(async (name) => ({
      name,
      id: await findOrCreateFolder(drive, name, root),
    })),
  )

  return {
    root,
    surat_tugas: folders.find((folder) => folder.name === 'surat_tugas')!.id,
    surat_pernyataan: folders.find((folder) => folder.name === 'surat_pernyataan')!.id,
    pengeluaran_riil: folders.find((folder) => folder.name === 'pengeluaran_riil')!.id,
    arsip_dokumen: folders.find((folder) => folder.name === 'arsip_dokumen')!.id,
    arsip_tugas: folders.find((folder) => folder.name === 'arsip_tugas')!.id,
  }
}
