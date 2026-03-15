'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Key, Plus, Trash2, Eye, EyeOff, AlertCircle, CheckCircle2, Copy } from 'lucide-react'
import { toast } from 'sonner'

interface ApiKey {
  id: string
  provider: string
  name: string
  isActive: boolean
  createdAt: string
}

const AI_PROVIDERS = [
  { id: 'openai', name: 'OpenAI', description: 'GPT-4, GPT-3.5, DALL-E' },
  { id: 'anthropic', name: 'Anthropic', description: 'Claude 3, Claude 2' },
  { id: 'google', name: 'Google AI', description: 'Gemini Pro, PaLM' },
  { id: 'groq', name: 'Groq', description: 'Fast inference' },
  { id: 'mistral', name: 'Mistral AI', description: 'Mistral, Mixtral' },
  { id: 'cohere', name: 'Cohere', description: 'Command, Embed' },
  { id: 'perplexity', name: 'Perplexity', description: 'Online LLMs' },
  { id: 'deepseek', name: 'DeepSeek', description: 'DeepSeek models' },
]

export function ApiKeysSection() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [showKey, setShowKey] = useState(false)
  const [newKey, setNewKey] = useState({
    provider: '',
    name: '',
    key: '',
  })

  useEffect(() => {
    fetchApiKeys()
  }, [])

  const fetchApiKeys = async () => {
    try {
      const response = await fetch('/api/keys')
      if (response.ok) {
        const data = await response.json()
        setApiKeys(data.keys || [])
      }
    } catch (error) {
      console.error('Failed to fetch API keys:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddKey = async () => {
    if (!newKey.provider || !newKey.key) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      const response = await fetch('/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: newKey.provider,
          name: newKey.name || AI_PROVIDERS.find(p => p.id === newKey.provider)?.name,
          key: newKey.key,
        }),
      })

      if (response.ok) {
        toast.success('API key added successfully')
        setNewKey({ provider: '', name: '', key: '' })
        setIsDialogOpen(false)
        fetchApiKeys()
      } else {
        const error = await response.json()
        toast.error(error.error || 'Failed to add API key')
      }
    } catch (error) {
      toast.error('Failed to add API key')
    }
  }

  const handleDeleteKey = async (id: string) => {
    try {
      const response = await fetch(`/api/keys?id=${id}`, { method: 'DELETE' })
      if (response.ok) {
        toast.success('API key deleted')
        fetchApiKeys()
      }
    } catch (error) {
      toast.error('Failed to delete API key')
    }
  }

  const handleToggleKey = async (id: string, isActive: boolean) => {
    try {
      const response = await fetch('/api/keys', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive }),
      })
      if (response.ok) {
        toast.success(`API key ${isActive ? 'enabled' : 'disabled'}`)
        fetchApiKeys()
      }
    } catch (error) {
      toast.error('Failed to update API key')
    }
  }

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key)
    toast.success('API key copied to clipboard')
  }

  const getProviderInfo = (providerId: string) => {
    return AI_PROVIDERS.find(p => p.id === providerId)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">API Keys</h1>
          <p className="text-muted-foreground mt-1">
            Manage your AI provider API keys for generating briefings
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Add Key
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add API Key</DialogTitle>
              <DialogDescription>
                Add an API key from your preferred AI provider
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="provider">Provider</Label>
                <Select value={newKey.provider} onValueChange={(value) => setNewKey({ ...newKey, provider: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a provider" />
                  </SelectTrigger>
                  <SelectContent>
                    {AI_PROVIDERS.map((provider) => (
                      <SelectItem key={provider.id} value={provider.id}>
                        <div className="flex flex-col">
                          <span>{provider.name}</span>
                          <span className="text-xs text-muted-foreground">{provider.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Name (Optional)</Label>
                <Input
                  id="name"
                  placeholder="e.g., My OpenAI Key"
                  value={newKey.name}
                  onChange={(e) => setNewKey({ ...newKey, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="key">API Key</Label>
                <div className="relative">
                  <Input
                    id="key"
                    type={showKey ? 'text' : 'password'}
                    placeholder="sk-..."
                    value={newKey.key}
                    onChange={(e) => setNewKey({ ...newKey, key: e.target.value })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0"
                    onClick={() => setShowKey(!showKey)}
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddKey}>Add Key</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Info card */}
      <Card className="bg-gradient-to-r from-violet-500/5 to-purple-500/5 border-violet-500/20">
        <CardContent className="flex items-start gap-3 pt-6">
          <AlertCircle className="w-5 h-5 text-violet-500 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-foreground">Secure Key Storage</p>
            <p className="text-muted-foreground">
              Your API keys are stored securely and encrypted. They are only used to make requests to AI providers for generating briefings.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* API Keys list */}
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
      ) : apiKeys.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Key className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No API keys yet</h3>
            <p className="text-muted-foreground text-center max-w-sm mb-4">
              Add your first API key to start using AI-powered features like briefings and smart summaries.
            </p>
            <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Add Your First Key
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {apiKeys.map((apiKey) => {
            const provider = getProviderInfo(apiKey.provider)
            return (
              <Card key={apiKey.id} className={!apiKey.isActive ? 'opacity-60' : ''}>
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Key className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{apiKey.name}</h3>
                          <Badge variant="secondary" className="text-xs">
                            {provider?.name || apiKey.provider}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          Added {new Date(apiKey.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={apiKey.isActive}
                        onCheckedChange={(checked) => handleToggleKey(apiKey.id, checked)}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteKey(apiKey.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
