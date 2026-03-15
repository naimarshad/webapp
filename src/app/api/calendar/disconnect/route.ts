import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

const DEFAULT_USER_ID = 'user_default'

export async function POST() {
  try {
    await db.settings.update({
      where: { userId: DEFAULT_USER_ID },
      data: {
        googleConnected: false,
        googleAccessToken: null,
        googleRefreshToken: null,
        googleTokenExpiry: null,
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to disconnect Calendar:', error)
    return NextResponse.json(
      { error: 'Failed to disconnect Calendar' },
      { status: 500 }
    )
  }
}
