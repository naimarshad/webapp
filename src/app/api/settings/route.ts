import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

const DEFAULT_USER_ID = 'user_default'
const DEFAULT_EMAIL = 'demo@example.com'

// Ensure default user exists
async function ensureDefaultUser() {
  // Use upsert to handle both ID and email uniqueness
  const user = await db.user.upsert({
    where: { id: DEFAULT_USER_ID },
    create: {
      id: DEFAULT_USER_ID,
      email: DEFAULT_EMAIL,
      name: 'Demo User',
    },
    update: {}
  })

  return user
}

// GET - Get user settings
export async function GET() {
  try {
    await ensureDefaultUser()

    const settings = await db.settings.findUnique({
      where: { userId: DEFAULT_USER_ID }
    })

    if (!settings) {
      // Return default settings
      return NextResponse.json({
        preferredAiProvider: 'openai',
        briefingTime: '09:00',
        emailSignature: '',
      })
    }

    return NextResponse.json({
      preferredAiProvider: settings.preferredAiProvider,
      briefingTime: settings.briefingTime,
      emailSignature: settings.emailSignature || '',
    })
  } catch (error) {
    console.error('Failed to fetch settings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    )
  }
}

// POST - Update user settings
export async function POST(request: NextRequest) {
  try {
    await ensureDefaultUser()

    const body = await request.json()
    const { preferredAiProvider, briefingTime, emailSignature } = body

    const settings = await db.settings.upsert({
      where: { userId: DEFAULT_USER_ID },
      create: {
        userId: DEFAULT_USER_ID,
        preferredAiProvider: preferredAiProvider || 'openai',
        briefingTime: briefingTime || '09:00',
        emailSignature: emailSignature || '',
      },
      update: {
        preferredAiProvider: preferredAiProvider || undefined,
        briefingTime: briefingTime || undefined,
        emailSignature: emailSignature !== undefined ? emailSignature : undefined,
      }
    })

    return NextResponse.json({
      success: true,
      settings: {
        preferredAiProvider: settings.preferredAiProvider,
        briefingTime: settings.briefingTime,
        emailSignature: settings.emailSignature || '',
      }
    })
  } catch (error) {
    console.error('Failed to update settings:', error)
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    )
  }
}
