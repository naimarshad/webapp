'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Mail,
  Send,
  Inbox,
  Star,
  Trash2,
  RefreshCw,
  Plus,
  ExternalLink,
  User,
  Clock,
  Paperclip,
  AlertCircle,
  CheckCircle2
} from 'lucide-react'
import { toast } from 'sonner'

interface Email {
  id: string
  threadId: string
  subject: string
  from: string
  to: string
  snippet: string
  date: string
  isRead: boolean
  isStarred: boolean
  labelIds: string[]
}

interface GmailConnection {
  isConnected: boolean
  email?: string
}

export function GmailSection() {
  const [connection, setConnection] = useState<GmailConnection>({ isConnected: false })
  const [emails, setEmails] = useState<Email[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null)
  const [emailContent, setEmailContent] = useState('')
  const [isComposeOpen, setIsComposeOpen] = useState(false)
  const [composeEmail, setComposeEmail] = useState({
    to: '',
    subject: '',
    body: '',
  })
  const [isSending, setIsSending] = useState(false)

  useEffect(() => {
    checkGmailConnection()
  }, [])

  useEffect(() => {
    if (connection.isConnected) {
      fetchEmails()
    }
  }, [connection.isConnected])

  const checkGmailConnection = async () => {
    try {
      const response = await fetch('/api/gmail/status')
      if (response.ok) {
        const data = await response.json()
        setConnection(data)
      }
    } catch (error) {
      console.error('Failed to check Gmail connection:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleConnect = () => {
    // For demo, we'll simulate connection
    // In production, this would redirect to Google OAuth
    window.location.href = '/api/gmail/connect'
  }

  const handleDisconnect = async () => {
    try {
      const response = await fetch('/api/gmail/disconnect', { method: 'POST' })
      if (response.ok) {
        setConnection({ isConnected: false })
        setEmails([])
        toast.success('Gmail disconnected')
      }
    } catch (error) {
      toast.error('Failed to disconnect')
    }
  }

  const fetchEmails = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/gmail/messages')
      if (response.ok) {
        const data = await response.json()
        setEmails(data.messages || [])
      }
    } catch (error) {
      console.error('Failed to fetch emails:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchEmailContent = async (emailId: string) => {
    try {
      const response = await fetch(`/api/gmail/messages/${emailId}`)
      if (response.ok) {
        const data = await response.json()
        setEmailContent(data.body || '')
      }
    } catch (error) {
      console.error('Failed to fetch email content:', error)
    }
  }

  const handleSendEmail = async () => {
    if (!composeEmail.to || !composeEmail.subject || !composeEmail.body) {
      toast.error('Please fill in all fields')
      return
    }

    setIsSending(true)
    try {
      const response = await fetch('/api/gmail/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(composeEmail),
      })

      if (response.ok) {
        toast.success('Email sent successfully')
        setIsComposeOpen(false)
        setComposeEmail({ to: '', subject: '', body: '' })
        fetchEmails()
      } else {
        const error = await response.json()
        toast.error(error.error || 'Failed to send email')
      }
    } catch (error) {
      toast.error('Failed to send email')
    } finally {
      setIsSending(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } else if (days === 1) {
      return 'Yesterday'
    } else if (days < 7) {
      return date.toLocaleDateString([], { weekday: 'short' })
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
    }
  }

  if (isLoading && !connection.isConnected) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Gmail</h1>
        <Card className="animate-pulse">
          <CardContent className="p-6">
            <div className="h-6 bg-muted rounded w-1/4 mb-2" />
            <div className="h-4 bg-muted rounded w-1/2" />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!connection.isConnected) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Gmail</h1>
          <p className="text-muted-foreground mt-1">
            Connect your Gmail account to manage emails and generate AI summaries
          </p>
        </div>

        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
              <Mail className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-lg font-medium mb-2">Connect Gmail</h3>
            <p className="text-muted-foreground text-center max-w-sm mb-6">
              Connect your Gmail account to send emails, browse your inbox, and generate AI-powered email briefings.
            </p>
            <Button onClick={handleConnect} className="gap-2">
              <Mail className="w-4 h-4" />
              Connect Gmail Account
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Gmail</h1>
          <p className="text-muted-foreground mt-1">
            Connected as {connection.email}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={fetchEmails}>
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button onClick={() => setIsComposeOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Compose
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Email list */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Inbox</CardTitle>
              <Badge variant="secondary">{emails.filter(e => !e.isRead).length} unread</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[500px]">
              {emails.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground">
                  <Inbox className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No emails found</p>
                </div>
              ) : (
                <div className="divide-y">
                  {emails.map((email) => (
                    <button
                      key={email.id}
                      onClick={() => {
                        setSelectedEmail(email)
                        fetchEmailContent(email.id)
                      }}
                      className={`w-full p-4 text-left hover:bg-accent/50 transition-colors ${
                        !email.isRead ? 'bg-accent/30' : ''
                      } ${selectedEmail?.id === email.id ? 'bg-accent' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`truncate ${!email.isRead ? 'font-semibold' : ''}`}>
                              {email.from.split('<')[0].trim()}
                            </span>
                            {email.isStarred && (
                              <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                            )}
                          </div>
                          <p className={`text-sm truncate ${!email.isRead ? 'font-medium' : 'text-muted-foreground'}`}>
                            {email.subject}
                          </p>
                          <p className="text-xs text-muted-foreground truncate mt-1">
                            {email.snippet}
                          </p>
                        </div>
                        <span className="text-xs text-muted-foreground flex-shrink-0">
                          {formatDate(email.date)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Email content */}
        <Card className="lg:col-span-2">
          {selectedEmail ? (
            <>
              <CardHeader className="border-b">
                <CardTitle className="text-lg">{selectedEmail.subject}</CardTitle>
                <CardDescription className="flex items-center gap-4 mt-2">
                  <span className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    {selectedEmail.from}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {new Date(selectedEmail.date).toLocaleString()}
                  </span>
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <ScrollArea className="h-[400px]">
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: emailContent || selectedEmail.snippet }}
                  />
                </ScrollArea>
                <div className="flex gap-2 mt-4 pt-4 border-t">
                  <Button variant="outline" className="gap-2">
                    <RefreshCw className="w-4 h-4" />
                    Reply
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <ExternalLink className="w-4 h-4" />
                    Forward
                  </Button>
                </div>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex flex-col items-center justify-center py-24">
              <Inbox className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">Select an email</h3>
              <p className="text-muted-foreground text-center">
                Choose an email from the list to view its contents
              </p>
            </CardContent>
          )}
        </Card>
      </div>

      {/* Compose dialog */}
      <Dialog open={isComposeOpen} onOpenChange={setIsComposeOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Compose Email</DialogTitle>
            <DialogDescription>
              Write and send a new email
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="to">To</Label>
              <Input
                id="to"
                type="email"
                placeholder="recipient@example.com"
                value={composeEmail.to}
                onChange={(e) => setComposeEmail({ ...composeEmail, to: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                placeholder="Email subject"
                value={composeEmail.subject}
                onChange={(e) => setComposeEmail({ ...composeEmail, subject: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="body">Message</Label>
              <Textarea
                id="body"
                placeholder="Write your message..."
                rows={10}
                value={composeEmail.body}
                onChange={(e) => setComposeEmail({ ...composeEmail, body: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsComposeOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSendEmail} disabled={isSending} className="gap-2">
                <Send className="w-4 h-4" />
                {isSending ? 'Sending...' : 'Send'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
