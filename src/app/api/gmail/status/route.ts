import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

const DEFAULT_USER_ID = 'user_default'

export async function GET() {
  try {
    const settings = await db.settings.findUnique({
      where: { userId: DEFAULT_USER_ID }
    })

    const isConnected = !!(settings?.googleConnected && settings.googleAccessToken)

    return NextResponse.json({
      isConnected,
      email: isConnected ? 'demo@gmail.com' : undefined
    })
  } catch (error) {
    console.error('Failed to check Gmail status:', error)
    return NextResponse.json({ isConnected: false })
  }
}
