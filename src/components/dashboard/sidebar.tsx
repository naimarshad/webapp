'use client'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Key,
  Mail,
  Calendar,
  FileText,
  Settings,
  X,
  Sparkles,
  ChevronRight
} from 'lucide-react'
import type { ActiveSection } from '@/app/page'

interface SidebarProps {
  activeSection: ActiveSection
  setActiveSection: (section: ActiveSection) => void
  isOpen: boolean
  onClose: () => void
}

const menuItems = [
  { id: 'briefing' as ActiveSection, label: 'AI Briefing', icon: Sparkles, description: 'Generate smart summaries' },
  { id: 'api-keys' as ActiveSection, label: 'API Keys', icon: Key, description: 'Manage AI provider keys' },
  { id: 'gmail' as ActiveSection, label: 'Gmail', icon: Mail, description: 'Email management' },
  { id: 'calendar' as ActiveSection, label: 'Calendar', icon: Calendar, description: 'View your schedule' },
  { id: 'settings' as ActiveSection, label: 'Settings', icon: Settings, description: 'App configuration' },
]

export function Sidebar({ activeSection, setActiveSection, isOpen, onClose }: SidebarProps) {
  const handleItemClick = (id: ActiveSection) => {
    setActiveSection(id)
    onClose()
  }

  return (
    <>
      {/* Mobile sidebar */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-72 bg-card border-r transform transition-transform duration-300 ease-in-out lg:hidden',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-lg">AI Hub</span>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>
        <ScrollArea className="flex-1 h-[calc(100vh-73px)]">
          <nav className="p-3 space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-all duration-200',
                  activeSection === item.id
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'hover:bg-accent text-muted-foreground hover:text-foreground'
                )}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium">{item.label}</div>
                  <div className={cn(
                    'text-xs truncate',
                    activeSection === item.id ? 'text-primary-foreground/70' : 'text-muted-foreground'
                  )}>
                    {item.description}
                  </div>
                </div>
                {activeSection === item.id && (
                  <ChevronRight className="w-4 h-4 flex-shrink-0" />
                )}
              </button>
            ))}
          </nav>
        </ScrollArea>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex w-64 border-r bg-card/50 backdrop-blur-sm flex-col">
        <div className="p-4 border-b">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-lg">AI Hub</div>
              <div className="text-xs text-muted-foreground">Smart Assistant</div>
            </div>
          </div>
        </div>
        <ScrollArea className="flex-1">
          <nav className="p-3 space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-200',
                  activeSection === item.id
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'hover:bg-accent text-muted-foreground hover:text-foreground'
                )}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </ScrollArea>
        <div className="p-4 border-t">
          <div className="bg-gradient-to-r from-violet-500/10 to-purple-500/10 rounded-lg p-3">
            <div className="text-sm font-medium">Pro Tip</div>
            <div className="text-xs text-muted-foreground mt-1">
              Connect your Gmail and add AI API keys to unlock full potential
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
