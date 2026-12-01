import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ensureGoogleDriveFolders } from '@/lib/google/drive'

export async function GET() {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 },
      )
    }

    const config = await prisma.googleDriveConfig.findUnique({
      where: { id: 'central' },
      select: {
        email: true,
        isConnected: true,
        rootFolderId: true,
      },
    })

    if (!config?.isConnected) {
      return NextResponse.json({
        success: true,
        data: {
          isConnected: false,
          email: null,
          folders: null,
        },
      })
    }

    const folders = await ensureGoogleDriveFolders()

    return NextResponse.json({
      success: true,
      data: {
        isConnected: true,
        email: config.email,
        rootFolderId: folders.root,
        folders,
      },
    })
  } catch (error) {
    console.error('Google Drive status error:', error)

    return NextResponse.json(
      { success: false, message: 'Gagal memeriksa koneksi Google Drive' },
      { status: 500 },
    )
  }
}
