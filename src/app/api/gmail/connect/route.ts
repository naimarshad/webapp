import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

const DEFAULT_USER_ID = 'user_default'
const DEFAULT_EMAIL = 'demo@example.com'

// Simulate Gmail OAuth connection
// In production, this would redirect to Google OAuth
export async function GET() {
  try {
    // Use upsert to ensure user exists
    await db.user.upsert({
      where: { id: DEFAULT_USER_ID },
      create: {
        id: DEFAULT_USER_ID,
        email: DEFAULT_EMAIL,
        name: 'Demo User',
      },
      update: {}
    })

    // Update or create settings to simulate connection
    await db.settings.upsert({
      where: { userId: DEFAULT_USER_ID },
      create: {
        userId: DEFAULT_USER_ID,
        googleConnected: true,
        googleAccessToken: 'demo_access_token',
        googleRefreshToken: 'demo_refresh_token',
        googleTokenExpiry: new Date(Date.now() + 3600000),
      },
      update: {
        googleConnected: true,
        googleAccessToken: 'demo_access_token',
        googleRefreshToken: 'demo_refresh_token',
        googleTokenExpiry: new Date(Date.now() + 3600000),
      }
    })

    // Redirect back to home
    return NextResponse.redirect(new URL('/', process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'))
  } catch (error) {
    console.error('Failed to connect Gmail:', error)
    return NextResponse.json(
      { error: 'Failed to connect Gmail' },
      { status: 500 }
    )
  }
}
