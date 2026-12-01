import { google } from 'googleapis'

function getGoogleOAuthConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  const redirectUri = process.env.GOOGLE_REDIRECT_URI

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error('Konfigurasi Google OAuth belum lengkap')
  }

  return {
    clientId,
    clientSecret,
    redirectUri,
  }
}

export function createGoogleOAuthClient() {
  const config = getGoogleOAuthConfig()

  return new google.auth.OAuth2(
    config.clientId,
    config.clientSecret,
    config.redirectUri,
  )
}

export function getGoogleAuthorizationUrl(state: string) {
  const oauth2Client = createGoogleOAuthClient()

  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    state,
    scope: [
      'https://www.googleapis.com/auth/drive.file',
      'https://www.googleapis.com/auth/userinfo.email',
    ],
  })
}

export async function exchangeGoogleCode(code: string) {
  const oauth2Client = createGoogleOAuthClient()
  const { tokens } = await oauth2Client.getToken(code)

  if (!tokens.refresh_token) {
    throw new Error('Google tidak memberikan refresh token')
  }

  oauth2Client.setCredentials(tokens)

  const oauth2 = google.oauth2({
    version: 'v2',
    auth: oauth2Client,
  })

  const { data } = await oauth2.userinfo.get()

  if (!data.email) {
    throw new Error('Email akun Google tidak ditemukan')
  }

  return {
    email: data.email,
    refreshToken: tokens.refresh_token,
  }
}
