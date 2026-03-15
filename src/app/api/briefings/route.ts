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

// GET - List all briefings
export async function GET() {
  try {
    await ensureDefaultUser()

    const briefings = await db.briefing.findMany({
      where: { userId: DEFAULT_USER_ID },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })

    return NextResponse.json({ briefings })
  } catch (error) {
    console.error('Failed to fetch briefings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch briefings' },
      { status: 500 }
    )
  }
}

// POST - Save a new briefing
export async function POST(request: NextRequest) {
  try {
    await ensureDefaultUser()

    const body = await request.json()
    const { title, content, type, source } = body

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      )
    }

    const briefing = await db.briefing.create({
      data: {
        userId: DEFAULT_USER_ID,
        title,
        content,
        type: type || 'daily',
        source: source ? JSON.stringify(source) : null,
      }
    })

    return NextResponse.json({ success: true, briefing })
  } catch (error) {
    console.error('Failed to save briefing:', error)
    return NextResponse.json(
      { error: 'Failed to save briefing' },
      { status: 500 }
    )
  }
}
