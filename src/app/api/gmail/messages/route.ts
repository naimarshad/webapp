import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

const DEFAULT_USER_ID = 'user_default'

// Demo emails for simulation
const DEMO_EMAILS = [
  {
    id: 'email_1',
    threadId: 'thread_1',
    subject: 'Q4 Planning Meeting Follow-up',
    from: 'Sarah Johnson <sarah.johnson@company.com>',
    to: 'demo@gmail.com',
    snippet: 'Hi team, thanks for the great discussion today. I wanted to follow up on the action items we discussed...',
    date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    isRead: false,
    isStarred: true,
    labelIds: ['IMPORTANT', 'INBOX'],
  },
  {
    id: 'email_2',
    threadId: 'thread_2',
    subject: 'Project Update: Website Redesign',
    from: 'Mike Chen <mike.chen@agency.com>',
    to: 'demo@gmail.com',
    snippet: 'We\'ve completed the first phase of the website redesign. Please review the mockups attached...',
    date: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    isRead: false,
    isStarred: false,
    labelIds: ['INBOX'],
  },
  {
    id: 'email_3',
    threadId: 'thread_3',
    subject: 'Invoice #2024-001 - Payment Reminder',
    from: 'Accounting <accounting@vendor.com>',
    to: 'demo@gmail.com',
    snippet: 'This is a friendly reminder that Invoice #2024-001 for $2,500 is due in 3 days...',
    date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    isRead: true,
    isStarred: false,
    labelIds: ['INBOX', 'FINANCE'],
  },
  {
    id: 'email_4',
    threadId: 'thread_4',
    subject: 'Team Lunch This Friday',
    from: 'HR Department <hr@company.com>',
    to: 'demo@gmail.com',
    snippet: 'Join us for a team lunch this Friday at 12:30 PM at the downtown restaurant...',
    date: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    isRead: true,
    isStarred: false,
    labelIds: ['INBOX'],
  },
  {
    id: 'email_5',
    threadId: 'thread_5',
    subject: 'Your Weekly Newsletter',
    from: 'Newsletter <newsletter@techblog.com>',
    to: 'demo@gmail.com',
    snippet: 'This week in tech: AI advancements, new framework releases, and more...',
    date: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    isRead: true,
    isStarred: false,
    labelIds: ['NEWSLETTER', 'INBOX'],
  },
]

export async function GET() {
  try {
    const settings = await db.settings.findUnique({
      where: { userId: DEFAULT_USER_ID }
    })

    if (!settings?.googleConnected) {
      return NextResponse.json({ messages: [], error: 'Gmail not connected' })
    }

    // Return demo emails
    // In production, this would call the Gmail API
    return NextResponse.json({ messages: DEMO_EMAILS })
  } catch (error) {
    console.error('Failed to fetch emails:', error)
    return NextResponse.json(
      { error: 'Failed to fetch emails' },
      { status: 500 }
    )
  }
}
