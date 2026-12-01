import { randomBytes } from 'node:crypto'
import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getGoogleAuthorizationUrl } from '@/lib/google/oauth'

const STATE_COOKIE = 'google_oauth_state'

export async function GET() {
  const user = await getCurrentUser()

  if (!user) {
    return NextResponse.json(
      { success: false, message: 'Unauthorized' },
      { status: 401 },
    )
  }


  const state = randomBytes(32).toString('hex')
  const response = NextResponse.redirect(
    getGoogleAuthorizationUrl(state),
  )

  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/google/callback',
    maxAge: 600,
  })

  return response
}
