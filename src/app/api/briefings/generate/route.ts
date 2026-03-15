import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { LLM } from 'z-ai-web-dev-sdk'

const DEFAULT_USER_ID = 'user_default'

// Demo data for generating briefings
function getDemoEmailData() {
  return `
Email Summary:
1. From: Sarah Johnson (sarah.johnson@company.com)
   Subject: Q4 Planning Meeting Follow-up
   Preview: Thanks for the great discussion today. Action items include finalizing the budget proposal by Friday and scheduling follow-up meetings with stakeholders.

2. From: Mike Chen (mike.chen@agency.com)
   Subject: Project Update: Website Redesign
   Preview: First phase complete. Mockups attached for review. Need feedback by Wednesday.

3. From: Accounting (accounting@vendor.com)
   Subject: Invoice #2024-001 - Payment Reminder
   Preview: Invoice for $2,500 due in 3 days.

4. From: HR Department (hr@company.com)
   Subject: Team Lunch This Friday
   Preview: Team lunch at 12:30 PM at downtown restaurant.

5. From: Newsletter (newsletter@techblog.com)
   Subject: Your Weekly Newsletter
   Preview: AI advancements, new framework releases, and tech industry updates.
`
}

function getDemoCalendarData() {
  const now = new Date()
  return `
Today's Schedule (${now.toLocaleDateString()}):
- 9:00 AM - 9:30 AM: Team Standup (Conference Room A)
  Attendees: Sarah, Mike, Alex
  Daily sync meeting

- 11:00 AM - 12:00 PM: Product Review (Main Conference Room)
  Attendees: Director, PM
  Quarterly product review with stakeholders

- 12:30 PM - 2:00 PM: Lunch with Client (Downtown Restaurant)
  Discuss partnership opportunities

- 3:00 PM - 5:00 PM: Design Workshop (Online)
  Attendees: Designer, Developer
  UX design workshop for new features
  Meeting Link: https://meet.google.com/abc-defg-hij

Upcoming:
- Tomorrow 10:00 AM: Sprint Planning
- Day after 2:00 PM: 1:1 with Manager
`
}

function getBriefingPrompt(type: string, customPrompt: string | null, includeEmails: boolean, includeCalendar: boolean) {
  let context = ''

  if (includeEmails) {
    context += getDemoEmailData()
  }

  if (includeCalendar) {
    context += getDemoCalendarData()
  }

  const typeInstructions: Record<string, string> = {
    daily: 'Create a comprehensive daily briefing that summarizes emails and calendar events. Highlight urgent items, important meetings, and action items.',
    weekly: 'Create a weekly overview that summarizes the week\'s emails and upcoming calendar events. Focus on patterns, key themes, and important deadlines.',
    email_summary: 'Focus primarily on email analysis. Summarize key communications, identify action items, and highlight urgent messages that need attention.',
    calendar_summary: 'Focus on calendar analysis. Summarize upcoming meetings, highlight conflicts or busy periods, and suggest optimal times for focused work.',
    custom: 'Analyze the provided information according to the custom instructions.',
  }

  return `You are an AI assistant helping a busy professional stay organized. Generate a well-structured briefing in Markdown format.

${context ? `Context Information:\n${context}\n` : ''}

Instructions: ${typeInstructions[type] || typeInstructions.daily}

${customPrompt ? `Additional Instructions: ${customPrompt}` : ''}

Format the briefing with:
1. A brief executive summary (2-3 sentences)
2. Key highlights section with bullet points
3. Action items (if any)
4. Upcoming events/deadlines
5. Recommendations for the day

Make it concise, actionable, and easy to scan. Use appropriate formatting with headers, bullet points, and bold text for emphasis.`
}

export async function POST(request: NextRequest) {
  try {
    // Get active API key
    const apiKey = await db.apiKey.findFirst({
      where: {
        userId: DEFAULT_USER_ID,
        isActive: true,
      },
      orderBy: { createdAt: 'desc' }
    })

    if (!apiKey) {
      return NextResponse.json(
        { error: 'No active API key found. Please add an API key in the API Keys section.' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { type = 'daily', customPrompt, includeEmails = true, includeCalendar = true } = body

    // Initialize LLM with the user's API key
    const llm = new LLM({
      apiKey: apiKey.key,
      provider: apiKey.provider as 'openai' | 'anthropic' | 'google' | 'groq' | 'mistral' | 'cohere' | 'perplexity' | 'deepseek',
    })

    const prompt = getBriefingPrompt(type, customPrompt, includeEmails, includeCalendar)

    // Generate briefing
    const response = await llm.chat({
      messages: [
        {
          role: 'system',
          content: 'You are a helpful AI assistant that creates concise, actionable briefings for busy professionals. Always respond in well-formatted Markdown.',
        },
        {
          role: 'user',
          content: prompt,
        }
      ],
      model: apiKey.provider === 'openai' ? 'gpt-4o-mini' :
             apiKey.provider === 'anthropic' ? 'claude-3-haiku-20240307' :
             apiKey.provider === 'google' ? 'gemini-1.5-flash' :
             apiKey.provider === 'groq' ? 'llama-3.1-8b-instant' :
             apiKey.provider === 'mistral' ? 'mistral-small-latest' :
             'gpt-4o-mini',
      temperature: 0.7,
      maxTokens: 2000,
    })

    const content = response.choices[0]?.message?.content || ''

    return NextResponse.json({
      success: true,
      content,
      type,
      generatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Failed to generate briefing:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate briefing' },
      { status: 500 }
    )
  }
}
