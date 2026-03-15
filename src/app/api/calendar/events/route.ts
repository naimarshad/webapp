import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

const DEFAULT_USER_ID = 'user_default'

// Demo events for simulation
function getDemoEvents() {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  return [
    {
      id: 'event_1',
      title: 'Team Standup',
      description: 'Daily team standup meeting',
      start: new Date(today.getTime() + 9 * 60 * 60 * 1000).toISOString(),
      end: new Date(today.getTime() + 9.5 * 60 * 60 * 1000).toISOString(),
      location: 'Conference Room A',
      attendees: ['sarah@company.com', 'mike@company.com', 'alex@company.com'],
      isOnline: false,
      colorId: '1',
    },
    {
      id: 'event_2',
      title: 'Product Review',
      description: 'Quarterly product review with stakeholders',
      start: new Date(today.getTime() + 11 * 60 * 60 * 1000).toISOString(),
      end: new Date(today.getTime() + 12 * 60 * 60 * 1000).toISOString(),
      location: 'Main Conference Room',
      attendees: ['director@company.com', 'pm@company.com'],
      isOnline: false,
      colorId: '2',
    },
    {
      id: 'event_3',
      title: 'Lunch with Client',
      description: 'Discuss partnership opportunities',
      start: new Date(today.getTime() + 12.5 * 60 * 60 * 1000).toISOString(),
      end: new Date(today.getTime() + 14 * 60 * 60 * 1000).toISOString(),
      location: 'Downtown Restaurant',
      attendees: ['client@partner.com'],
      isOnline: false,
      colorId: '3',
    },
    {
      id: 'event_4',
      title: 'Design Workshop',
      description: 'UX design workshop for new features',
      start: new Date(today.getTime() + 15 * 60 * 60 * 1000).toISOString(),
      end: new Date(today.getTime() + 17 * 60 * 60 * 1000).toISOString(),
      location: 'Online',
      attendees: ['designer@company.com', 'dev@company.com'],
      isOnline: true,
      meetingLink: 'https://meet.google.com/abc-defg-hij',
      colorId: '4',
    },
    {
      id: 'event_5',
      title: 'Sprint Planning',
      description: 'Sprint planning for next iteration',
      start: new Date(today.getTime() + 24 * 60 * 60 * 1000 + 10 * 60 * 60 * 1000).toISOString(),
      end: new Date(today.getTime() + 24 * 60 * 60 * 1000 + 11.5 * 60 * 60 * 1000).toISOString(),
      location: 'Team Room',
      attendees: ['team@company.com'],
      isOnline: false,
      colorId: '5',
    },
    {
      id: 'event_6',
      title: '1:1 with Manager',
      description: 'Weekly one-on-one meeting',
      start: new Date(today.getTime() + 48 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000).toISOString(),
      end: new Date(today.getTime() + 48 * 60 * 60 * 1000 + 14.5 * 60 * 60 * 1000).toISOString(),
      location: 'Manager Office',
      attendees: ['manager@company.com'],
      isOnline: false,
      colorId: '6',
    },
  ]
}

export async function GET(request: NextRequest) {
  try {
    const settings = await db.settings.findUnique({
      where: { userId: DEFAULT_USER_ID }
    })

    if (!settings?.googleConnected) {
      return NextResponse.json({ events: [], error: 'Calendar not connected' })
    }

    const { searchParams } = new URL(request.url)
    const start = searchParams.get('start')
    const end = searchParams.get('end')

    // In production, this would call the Google Calendar API
    console.log('Fetching events for range:', { start, end })

    return NextResponse.json({ events: getDemoEvents() })
  } catch (error) {
    console.error('Failed to fetch events:', error)
    return NextResponse.json(
      { error: 'Failed to fetch events' },
      { status: 500 }
    )
  }
}
