'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Sparkles,
  RefreshCw,
  Mail,
  Calendar,
  FileText,
  Clock,
  AlertCircle,
  Copy,
  Download,
  Share2,
  Wand2,
  Zap,
  Target,
  TrendingUp
} from 'lucide-react'
import { toast } from 'sonner'
import ReactMarkdown from 'react-markdown'

interface Briefing {
  id: string
  title: string
  content: string
  type: string
  createdAt: string
}

interface ConnectionStatus {
  gmail: boolean
  calendar: boolean
  hasApiKeys: boolean
}

export function BriefingSection() {
  const [briefings, setBriefings] = useState<Briefing[]>([])
  const [selectedBriefing, setSelectedBriefing] = useState<Briefing | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    gmail: false,
    calendar: false,
    hasApiKeys: false,
  })
  const [briefingType, setBriefingType] = useState('daily')
  const [customPrompt, setCustomPrompt] = useState('')
  const [generatedContent, setGeneratedContent] = useState('')

  useEffect(() => {
    fetchBriefings()
    checkConnections()
  }, [])

  const fetchBriefings = async () => {
    try {
      const response = await fetch('/api/briefings')
      if (response.ok) {
        const data = await response.json()
        setBriefings(data.briefings || [])
      }
    } catch (error) {
      console.error('Failed to fetch briefings:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const checkConnections = async () => {
    try {
      const [gmailRes, calendarRes, keysRes] = await Promise.all([
        fetch('/api/gmail/status'),
        fetch('/api/calendar/status'),
        fetch('/api/keys'),
      ])

      const gmailData = await gmailRes.json()
      const calendarData = await calendarRes.json()
      const keysData = await keysRes.json()

      setConnectionStatus({
        gmail: gmailData.isConnected || false,
        calendar: calendarData.isConnected || false,
        hasApiKeys: (keysData.keys?.length || 0) > 0,
      })
    } catch (error) {
      console.error('Failed to check connections:', error)
    }
  }

  const handleGenerateBriefing = async () => {
    if (!connectionStatus.hasApiKeys) {
      toast.error('Please add at least one API key to generate briefings')
      return
    }

    setIsGenerating(true)
    setGenerationProgress(0)
    setGeneratedContent('')

    // Simulate progress
    const progressInterval = setInterval(() => {
      setGenerationProgress((prev) => Math.min(prev + 10, 90))
    }, 500)

    try {
      const response = await fetch('/api/briefings/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: briefingType,
          customPrompt,
          includeEmails: connectionStatus.gmail,
          includeCalendar: connectionStatus.calendar,
        }),
      })

      clearInterval(progressInterval)
      setGenerationProgress(100)

      if (response.ok) {
        const data = await response.json()
        setGeneratedContent(data.content)
        toast.success('Briefing generated successfully')
        fetchBriefings()
      } else {
        const error = await response.json()
        toast.error(error.error || 'Failed to generate briefing')
      }
    } catch (error) {
      clearInterval(progressInterval)
      toast.error('Failed to generate briefing')
    } finally {
      setIsGenerating(false)
      setGenerationProgress(0)
    }
  }

  const handleCopyBriefing = () => {
    if (selectedBriefing || generatedContent) {
      navigator.clipboard.writeText(selectedBriefing?.content || generatedContent)
      toast.success('Briefing copied to clipboard')
    }
  }

  const handleSaveBriefing = async () => {
    if (!generatedContent) return

    try {
      const response = await fetch('/api/briefings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `${briefingType.charAt(0).toUpperCase() + briefingType.slice(1)} Briefing - ${new Date().toLocaleDateString()}`,
          content: generatedContent,
          type: briefingType,
        }),
      })

      if (response.ok) {
        toast.success('Briefing saved')
        fetchBriefings()
      }
    } catch (error) {
      toast.error('Failed to save briefing')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getBriefingTypeIcon = (type: string) => {
    switch (type) {
      case 'daily':
        return <Clock className="w-4 h-4" />
      case 'email_summary':
        return <Mail className="w-4 h-4" />
      case 'calendar_summary':
        return <Calendar className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">AI Briefing</h1>
          <p className="text-muted-foreground mt-1">
            Generate intelligent summaries from your emails and calendar
          </p>
        </div>
      </div>

      {/* Connection status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className={connectionStatus.hasApiKeys ? 'border-green-500/30 bg-green-500/5' : 'border-destructive/30 bg-destructive/5'}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${connectionStatus.hasApiKeys ? 'bg-green-500/10' : 'bg-destructive/10'}`}>
              <Zap className={`w-5 h-5 ${connectionStatus.hasApiKeys ? 'text-green-500' : 'text-destructive'}`} />
            </div>
            <div>
              <div className="font-medium">AI Provider</div>
              <div className={`text-sm ${connectionStatus.hasApiKeys ? 'text-green-600 dark:text-green-400' : 'text-destructive'}`}>
                {connectionStatus.hasApiKeys ? 'Connected' : 'No API keys'}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={connectionStatus.gmail ? 'border-green-500/30 bg-green-500/5' : 'border-yellow-500/30 bg-yellow-500/5'}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${connectionStatus.gmail ? 'bg-green-500/10' : 'bg-yellow-500/10'}`}>
              <Mail className={`w-5 h-5 ${connectionStatus.gmail ? 'text-green-500' : 'text-yellow-500'}`} />
            </div>
            <div>
              <div className="font-medium">Gmail</div>
              <div className={`text-sm ${connectionStatus.gmail ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
                {connectionStatus.gmail ? 'Connected' : 'Not connected'}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={connectionStatus.calendar ? 'border-green-500/30 bg-green-500/5' : 'border-yellow-500/30 bg-yellow-500/5'}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${connectionStatus.calendar ? 'bg-green-500/10' : 'bg-yellow-500/10'}`}>
              <Calendar className={`w-5 h-5 ${connectionStatus.calendar ? 'text-green-500' : 'text-yellow-500'}`} />
            </div>
            <div>
              <div className="font-medium">Calendar</div>
              <div className={`text-sm ${connectionStatus.calendar ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
                {connectionStatus.calendar ? 'Connected' : 'Not connected'}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Generate briefing */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5" />
            Generate New Briefing
          </CardTitle>
          <CardDescription>
            Create an AI-powered summary of your emails and calendar events
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Briefing Type</label>
              <Select value={briefingType} onValueChange={setBriefingType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily Summary</SelectItem>
                  <SelectItem value="weekly">Weekly Overview</SelectItem>
                  <SelectItem value="email_summary">Email Summary</SelectItem>
                  <SelectItem value="calendar_summary">Calendar Summary</SelectItem>
                  <SelectItem value="custom">Custom Analysis</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Quick Actions</label>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 gap-1"
                  onClick={() => setBriefingType('daily')}
                >
                  <Target className="w-4 h-4" />
                  Daily
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 gap-1"
                  onClick={() => setBriefingType('email_summary')}
                >
                  <Mail className="w-4 h-4" />
                  Emails
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 gap-1"
                  onClick={() => setBriefingType('calendar_summary')}
                >
                  <Calendar className="w-4 h-4" />
                  Calendar
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Custom Instructions (Optional)</label>
            <Textarea
              placeholder="Add specific instructions for the AI, e.g., 'Focus on urgent emails' or 'Highlight important meetings'..."
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              rows={2}
            />
          </div>

          {isGenerating && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Generating briefing...</span>
                <span className="font-medium">{generationProgress}%</span>
              </div>
              <Progress value={generationProgress} className="h-2" />
            </div>
          )}

          <Button
            onClick={handleGenerateBriefing}
            disabled={isGenerating || !connectionStatus.hasApiKeys}
            className="w-full gap-2"
            size="lg"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Briefing
              </>
            )}
          </Button>

          {!connectionStatus.hasApiKeys && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="w-4 h-4" />
              <span>Add at least one API key to generate briefings</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Generated content preview */}
      {generatedContent && (
        <Card className="border-violet-500/30 bg-violet-500/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-violet-500" />
                Generated Briefing
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleCopyBriefing}>
                  <Copy className="w-4 h-4 mr-1" />
                  Copy
                </Button>
                <Button variant="outline" size="sm" onClick={handleSaveBriefing}>
                  <Download className="w-4 h-4 mr-1" />
                  Save
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown>{generatedContent}</ReactMarkdown>
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Previous briefings */}
      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Previous Briefings
        </h2>
        {isLoading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-6 bg-muted rounded w-1/4 mb-2" />
                  <div className="h-4 bg-muted rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : briefings.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FileText className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No briefings yet</h3>
              <p className="text-muted-foreground text-center max-w-sm">
                Generate your first AI briefing to get started
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {briefings.map((briefing) => (
              <Card
                key={briefing.id}
                className="cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => setSelectedBriefing(briefing)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        {getBriefingTypeIcon(briefing.type)}
                      </div>
                      <div>
                        <h3 className="font-medium">{briefing.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {briefing.content.substring(0, 150)}...
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="secondary" className="text-xs">
                            {briefing.type.replace('_', ' ')}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(briefing.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Briefing detail dialog */}
      <Dialog open={!!selectedBriefing} onOpenChange={() => setSelectedBriefing(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh]">
          {selectedBriefing && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {getBriefingTypeIcon(selectedBriefing.type)}
                  {selectedBriefing.title}
                </DialogTitle>
                <DialogDescription>
                  Generated on {formatDate(selectedBriefing.createdAt)}
                </DialogDescription>
              </DialogHeader>
              <ScrollArea className="max-h-[60vh] mt-4">
                <div className="prose prose-sm dark:prose-invert max-w-none pr-4">
                  <ReactMarkdown>{selectedBriefing.content}</ReactMarkdown>
                </div>
              </ScrollArea>
              <div className="flex justify-end gap-2 pt-4 border-t mt-4">
                <Button variant="outline" onClick={handleCopyBriefing}>
                  <Copy className="w-4 h-4 mr-1" />
                  Copy
                </Button>
                <Button variant="outline">
                  <Share2 className="w-4 h-4 mr-1" />
                  Share
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
