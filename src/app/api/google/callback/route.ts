import { timingSafeEqual } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { encryptToken } from '@/lib/google/token-encryption'
import { exchangeGoogleCode } from '@/lib/google/oauth'

const STATE_COOKIE = 'google_oauth_state'
const CONFIG_ID = 'central'

function clearStateCookie(response: NextResponse) {
  response.cookies.set(STATE_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/google/callback',
    maxAge: 0,
  })

  return response
}

function jsonResponse(
  message: string,
  status: number,
) {
  return clearStateCookie(
    NextResponse.json(
      { success: status < 400, message },
      { status },
    ),
  )
}

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return jsonResponse('Unauthorized', 401)
    }


    const code = request.nextUrl.searchParams.get('code')
    const returnedState = request.nextUrl.searchParams.get('state')
    const savedState = request.cookies.get(STATE_COOKIE)?.value

    if (!code || !returnedState || !savedState) {
      return jsonResponse('Parameter OAuth tidak lengkap', 400)
    }

    const expected = Buffer.from(savedState)
    const received = Buffer.from(returnedState)

    if (
      expected.length !== received.length ||
      !timingSafeEqual(expected, received)
    ) {
      return jsonResponse('OAuth state tidak valid', 400)
    }

    const { email, refreshToken } = await exchangeGoogleCode(code)

    const encryptedToken = encryptToken(refreshToken)

    await prisma.googleDriveConfig.upsert({
      where: { id: CONFIG_ID },
      create: {
        id: CONFIG_ID,
        email,
        refreshToken: encryptedToken,
        isConnected: true,
      },
      update: {
        email,
        refreshToken: encryptedToken,
        isConnected: true,
      },
    })

    return jsonResponse(
      `Akun Google ${email} berhasil dihubungkan`,
      200,
    )
  } catch (error) {
    console.error('Google OAuth callback error:', error)

    return jsonResponse(
      'Gagal menghubungkan akun Google. Periksa konfigurasi OAuth.',
      500,
    )
  }
}
