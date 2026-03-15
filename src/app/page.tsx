'use client'

import { useState } from 'react'
import { Sidebar } from '@/components/dashboard/sidebar'
import { Header } from '@/components/dashboard/header'
import { ApiKeysSection } from '@/components/dashboard/api-keys-section'
import { GmailSection } from '@/components/dashboard/gmail-section'
import { CalendarSection } from '@/components/dashboard/calendar-section'
import { BriefingSection } from '@/components/dashboard/briefing-section'
import { SettingsSection } from '@/components/dashboard/settings-section'

export type ActiveSection = 'api-keys' | 'gmail' | 'calendar' | 'briefing' | 'settings'

export default function Home() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('briefing')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const renderSection = () => {
    switch (activeSection) {
      case 'api-keys':
        return <ApiKeysSection />
      case 'gmail':
        return <GmailSection />
      case 'calendar':
        return <CalendarSection />
      case 'briefing':
        return <BriefingSection />
      case 'settings':
        return <SettingsSection />
      default:
        return <BriefingSection />
    }
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-auto">
          <div className="container mx-auto p-4 md:p-6 max-w-7xl">
            {renderSection()}
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t bg-card/50 backdrop-blur-sm py-4 px-6">
          <div className="container mx-auto max-w-7xl flex items-center justify-between text-sm text-muted-foreground">
            <span>AI Assistant Hub</span>
            <span>Powered by AI</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
