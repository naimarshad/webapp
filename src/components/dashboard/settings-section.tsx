'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Shield,
  Palette,
  Clock,
  Mail,
  Calendar,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { toast } from 'sonner'

interface Settings {
  preferredAiProvider: string
  briefingTime: string
  emailSignature: string
  emailNotifications: boolean
  dailyBriefingEnabled: boolean
}

interface ConnectionStatus {
  gmail: boolean
  calendar: boolean
}

export function SettingsSection() {
  const [settings, setSettings] = useState<Settings>({
    preferredAiProvider: 'openai',
    briefingTime: '09:00',
    emailSignature: '',
    emailNotifications: true,
    dailyBriefingEnabled: true,
  })
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    gmail: false,
    calendar: false,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    fetchSettings()
    checkConnections()
  }, [])

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings')
      if (response.ok) {
        const data = await response.json()
        setSettings((prev) => ({ ...prev, ...data }))
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const checkConnections = async () => {
    try {
      const [gmailRes, calendarRes] = await Promise.all([
        fetch('/api/gmail/status'),
        fetch('/api/calendar/status'),
      ])

      const gmailData = await gmailRes.json()
      const calendarData = await calendarRes.json()

      setConnectionStatus({
        gmail: gmailData.isConnected || false,
        calendar: calendarData.isConnected || false,
      })
    } catch (error) {
      console.error('Failed to check connections:', error)
    }
  }

  const handleSaveSettings = async () => {
    setIsSaving(true)
    try {
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })

      if (response.ok) {
        toast.success('Settings saved successfully')
      } else {
        toast.error('Failed to save settings')
      }
    } catch (error) {
      toast.error('Failed to save settings')
    } finally {
      setIsSaving(false)
    }
  }

  const handleConnectGmail = () => {
    window.location.href = '/api/gmail/connect'
  }

  const handleConnectCalendar = () => {
    window.location.href = '/api/calendar/connect'
  }

  const handleDisconnectGmail = async () => {
    try {
      const response = await fetch('/api/gmail/disconnect', { method: 'POST' })
      if (response.ok) {
        setConnectionStatus((prev) => ({ ...prev, gmail: false }))
        toast.success('Gmail disconnected')
      }
    } catch (error) {
      toast.error('Failed to disconnect Gmail')
    }
  }

  const handleDisconnectCalendar = async () => {
    try {
      const response = await fetch('/api/calendar/disconnect', { method: 'POST' })
      if (response.ok) {
        setConnectionStatus((prev) => ({ ...prev, calendar: false }))
        toast.success('Calendar disconnected')
      }
    } catch (error) {
      toast.error('Failed to disconnect Calendar')
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Settings</h1>
        <Card className="animate-pulse">
          <CardContent className="p-6">
            <div className="h-6 bg-muted rounded w-1/4 mb-2" />
            <div className="h-4 bg-muted rounded w-1/2" />
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Configure your AI assistant preferences
        </p>
      </div>

      {/* Connections */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Connections
          </CardTitle>
          <CardDescription>
            Manage your connected accounts
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Gmail */}
          <div className="flex items-center justify-between p-4 rounded-lg border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
                <Mail className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <div className="font-medium">Gmail</div>
                <div className="text-sm text-muted-foreground">
                  {connectionStatus.gmail ? 'Connected' : 'Not connected'}
                </div>
              </div>
            </div>
            {connectionStatus.gmail ? (
              <Button variant="outline" onClick={handleDisconnectGmail}>
                Disconnect
              </Button>
            ) : (
              <Button onClick={handleConnectGmail}>Connect</Button>
            )}
          </div>

          {/* Calendar */}
          <div className="flex items-center justify-between p-4 rounded-lg border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <div className="font-medium">Google Calendar</div>
                <div className="text-sm text-muted-foreground">
                  {connectionStatus.calendar ? 'Connected' : 'Not connected'}
                </div>
              </div>
            </div>
            {connectionStatus.calendar ? (
              <Button variant="outline" onClick={handleDisconnectCalendar}>
                Disconnect
              </Button>
            ) : (
              <Button onClick={handleConnectCalendar}>Connect</Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* AI Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SettingsIcon className="w-5 h-5" />
            AI Preferences
          </CardTitle>
          <CardDescription>
            Configure how the AI generates your briefings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="aiProvider">Preferred AI Provider</Label>
              <Select
                value={settings.preferredAiProvider}
                onValueChange={(value) => setSettings({ ...settings, preferredAiProvider: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="openai">OpenAI (GPT-4)</SelectItem>
                  <SelectItem value="anthropic">Anthropic (Claude)</SelectItem>
                  <SelectItem value="google">Google AI (Gemini)</SelectItem>
                  <SelectItem value="groq">Groq (Fast)</SelectItem>
                  <SelectItem value="mistral">Mistral AI</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                This provider will be used for generating briefings
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="briefingTime">Daily Briefing Time</Label>
              <Input
                id="briefingTime"
                type="time"
                value={settings.briefingTime}
                onChange={(e) => setSettings({ ...settings, briefingTime: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                When to generate your daily briefing (if enabled)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Notifications
          </CardTitle>
          <CardDescription>
            Manage notification preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Email Notifications</div>
              <div className="text-sm text-muted-foreground">
                Receive notifications via email
              </div>
            </div>
            <Switch
              checked={settings.emailNotifications}
              onCheckedChange={(checked) => setSettings({ ...settings, emailNotifications: checked })}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Daily Briefing</div>
              <div className="text-sm text-muted-foreground">
                Automatically generate daily briefings
              </div>
            </div>
            <Switch
              checked={settings.dailyBriefingEnabled}
              onCheckedChange={(checked) => setSettings({ ...settings, dailyBriefingEnabled: checked })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Email Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Email Settings
          </CardTitle>
          <CardDescription>
            Configure email defaults
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="signature">Email Signature</Label>
            <Textarea
              id="signature"
              placeholder="Your email signature..."
              value={settings.emailSignature}
              onChange={(e) => setSettings({ ...settings, emailSignature: e.target.value })}
              rows={4}
            />
            <p className="text-xs text-muted-foreground">
              This signature will be appended to emails you send
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Save button */}
      <div className="flex justify-end">
        <Button onClick={handleSaveSettings} disabled={isSaving} className="gap-2">
          {isSaving ? (
            <>
              <div className="w-4 h-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Saving...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Save Settings
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
