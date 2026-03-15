import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Default user ID for demo (in production, this would come from auth)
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

// GET - List all API keys for user
export async function GET() {
  try {
    await ensureDefaultUser()

    const keys = await db.apiKey.findMany({
      where: { userId: DEFAULT_USER_ID },
      select: {
        id: true,
        provider: true,
        name: true,
        isActive: true,
        createdAt: true,
        // Don't return the actual key for security
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ keys })
  } catch (error) {
    console.error('Failed to fetch API keys:', error)
    return NextResponse.json(
      { error: 'Failed to fetch API keys' },
      { status: 500 }
    )
  }
}

// POST - Add a new API key
export async function POST(request: NextRequest) {
  try {
    await ensureDefaultUser()

    const body = await request.json()
    const { provider, name, key } = body

    if (!provider || !key) {
      return NextResponse.json(
        { error: 'Provider and key are required' },
        { status: 400 }
      )
    }

    // Check if key already exists for this provider
    const existingKey = await db.apiKey.findFirst({
      where: {
        userId: DEFAULT_USER_ID,
        provider: provider
      }
    })

    if (existingKey) {
      // Update existing key
      const updatedKey = await db.apiKey.update({
        where: { id: existingKey.id },
        data: {
          name: name || provider,
          key: key, // In production, encrypt this!
          isActive: true,
        }
      })

      return NextResponse.json({
        success: true,
        key: {
          id: updatedKey.id,
          provider: updatedKey.provider,
          name: updatedKey.name,
          isActive: updatedKey.isActive,
          createdAt: updatedKey.createdAt,
        }
      })
    }

    // Create new key
    const newKey = await db.apiKey.create({
      data: {
        userId: DEFAULT_USER_ID,
        provider,
        name: name || provider,
        key: key, // In production, encrypt this!
      }
    })

    return NextResponse.json({
      success: true,
      key: {
        id: newKey.id,
        provider: newKey.provider,
        name: newKey.name,
        isActive: newKey.isActive,
        createdAt: newKey.createdAt,
      }
    })
  } catch (error) {
    console.error('Failed to add API key:', error)
    return NextResponse.json(
      { error: 'Failed to add API key' },
      { status: 500 }
    )
  }
}

// PATCH - Update API key status
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, isActive } = body

    if (!id) {
      return NextResponse.json(
        { error: 'Key ID is required' },
        { status: 400 }
      )
    }

    const updatedKey = await db.apiKey.update({
      where: { id },
      data: { isActive }
    })

    return NextResponse.json({ success: true, key: updatedKey })
  } catch (error) {
    console.error('Failed to update API key:', error)
    return NextResponse.json(
      { error: 'Failed to update API key' },
      { status: 500 }
    )
  }
}

// DELETE - Remove an API key
export async function DELETE(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const id = url.searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Key ID is required' },
        { status: 400 }
      )
    }

    await db.apiKey.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete API key:', error)
    return NextResponse.json(
      { error: 'Failed to delete API key' },
      { status: 500 }
    )
  }
}
