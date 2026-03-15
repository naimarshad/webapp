import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

const DEFAULT_USER_ID = 'user_default'

export async function POST(request: NextRequest) {
  try {
    const settings = await db.settings.findUnique({
      where: { userId: DEFAULT_USER_ID }
    })

    if (!settings?.googleConnected) {
      return NextResponse.json(
        { error: 'Gmail not connected' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { to, subject, body: emailBody } = body

    if (!to || !subject || !emailBody) {
      return NextResponse.json(
        { error: 'To, subject, and body are required' },
        { status: 400 }
      )
    }

    // In production, this would send via Gmail API
    console.log('Sending email:', { to, subject, bodyLength: emailBody.length })

    return NextResponse.json({
      success: true,
      messageId: `sent_${Date.now()}`,
      message: 'Email sent successfully'
    })
  } catch (error) {
    console.error('Failed to send email:', error)
    return NextResponse.json(
      { error: 'Failed to send email' },
      { status: 500 }
    )
  }
}
