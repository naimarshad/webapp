import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

const DEFAULT_USER_ID = 'user_default'

export async function GET() {
  try {
    const settings = await db.settings.findUnique({
      where: { userId: DEFAULT_USER_ID }
    })

    // For demo, we consider calendar connected if Gmail is connected
    const isConnected = !!(settings?.googleConnected && settings.googleAccessToken)

    return NextResponse.json({
      isConnected,
      email: isConnected ? 'demo@gmail.com' : undefined
    })
  } catch (error) {
    console.error('Failed to check Calendar status:', error)
    return NextResponse.json({ isConnected: false })
  }
}
