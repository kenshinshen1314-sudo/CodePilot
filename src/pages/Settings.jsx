/**
 * [INPUT]: 依赖 react-router-dom 的 useNavigate，依赖 framer-motion 的 motion，
 *         依赖 @/components/ui 的 Button/Input/ScrollArea/Tooltip/Switch/Dialog/Select/Collapsible，
 *         依赖 @/lib/motion 的 pageTransition
 * [OUTPUT]: 对外提供 Settings 页面组件，完整的 Claude CLI 配置管理
 * [POS]: pages/ 的系统配置页，被 App.jsx 路由消费
 * [PROTOCOL]: 变更时更新此头部，然后检查 src/pages/CLAUDE.md
 */

import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { pageTransition } from '@/lib/motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  MessageSquare,
  Puzzle,
  Settings as SettingsIcon,
  Plus,
  RefreshCw,
  Check,
  X,
  Edit2,
  Trash2,
  ExternalLink,
  ChevronDown,
  LayoutTemplate,
  FileJson,
  Save,
  RotateCcw,
} from 'lucide-react'

/* ========================================
   模拟数据 - API Providers
   ======================================== */

const MOCK_PROVIDERS = [
  {
    id: 1,
    name: 'GLM (CN)',
    type: 'custom',
    status: 'active',
    url: 'https://open.bigmodel.cn/api/anthropic',
  },
  {
    id: 2,
    name: 'OpenRouter',
    type: 'openrouter',
    status: 'inactive',
    url: 'https://openrouter.ai/api',
  },
  {
    id: 3,
    name: 'Gemini',
    type: 'custom',
    status: 'inactive',
    url: 'https://generativelanguage.googleapis.com/v1beta/',
  },
  {
    id: 4,
    name: 'Kimi Coding Plan',
    type: 'custom',
    status: 'inactive',
    url: 'https://api.kimi.com/coding/',
  },
  {
    id: 5,
    name: 'ExternalMCP Tools',
    type: 'custom',
    status: 'inactive',
    url: 'http://localhost:3001/sse',
  },
]

const PROVIDER_TYPES = [
  { value: 'anthropic', label: 'Anthropic' },
  { value: 'openrouter', label: 'OpenRouter' },
  { value: 'openai', label: 'OpenAI' },
  { value: 'gemini', label: 'Gemini' },
  { value: 'custom', label: 'Custom' },
]

const QUICK_ADD_PROVIDERS = [
  ['Anthropic', 'OpenRouter', 'GLM (CN)', 'GLM (Global)', 'Kimi Coding Plan', 'Moonshot'],
  ['MiniMax (CN)', 'MiniMax (Global)', 'AWS Bedrock', 'Google Vertex', 'LiteLLM'],
]

/* ========================================
   JSON 编辑器组件
   ======================================== */

function JsonEditor({ value, onChange, label, description }) {
  return (
    <div className="space-y-2">
      {label && (
        <div>
          <label className="text-sm font-medium">{label}</label>
          {description && (
            <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
          )}
        </div>
      )}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'w-full min-h-[200px] p-4 rounded-xl border bg-background text-sm font-mono',
          'placeholder:text-muted-foreground',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          'resize-y'
        )}
        spellCheck={false}
      />
    </div>
  )
}

/* ========================================
   子组件 - 添加 Provider Dialog
   ======================================== */

function AddProviderDialog({ children }) {
  const [open, setOpen] = useState(false)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    providerType: 'anthropic',
    baseUrl: 'https://api.anthropic.com',
    apiKey: '',
    envVars: '{}',
    notes: '',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    console.log('Adding provider:', formData)
    setOpen(false)
    setFormData({
      name: '',
      providerType: 'anthropic',
      baseUrl: 'https://api.anthropic.com',
      apiKey: '',
      envVars: '{}',
      notes: '',
    })
  }

  const handleTypeChange = (value) => {
    const baseUrls = {
      anthropic: 'https://api.anthropic.com',
      openrouter: 'https://openrouter.ai/api',
      openai: 'https://api.openai.com',
      gemini: 'https://generativelanguage.googleapis.com/v1beta',
      custom: '',
    }
    setFormData({
      ...formData,
      providerType: value,
      baseUrl: baseUrls[value] || '',
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden">
        <form onSubmit={handleSubmit}>
          <DialogHeader className="px-6 pt-6 pb-2">
            <DialogTitle className="text-base font-semibold">Add Provider</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Configure a new API provider for Claude Code.
            </DialogDescription>
          </DialogHeader>

          <div className="px-6 py-4 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <Input
                placeholder="My API Provider"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="h-9"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Provider Type</label>
              <Select value={formData.providerType} onValueChange={handleTypeChange}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROVIDER_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">API Base URL</label>
              <Input
                placeholder="https://api.anthropic.com"
                value={formData.baseUrl}
                onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
                className="h-9"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">API Key</label>
              <Input
                type="password"
                placeholder="sk-ant-..."
                value={formData.apiKey}
                onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                className="h-9"
              />
            </div>

            <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
              <CollapsibleTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 px-0 text-sm text-muted-foreground hover:text-foreground"
                >
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 mr-1 transition-transform duration-200',
                      advancedOpen && 'rotate-180'
                    )}
                  />
                  Advanced Options
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-4 pt-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Extra Environment Variables (JSON)</label>
                  <textarea
                    value={formData.envVars}
                    onChange={(e) => setFormData({ ...formData, envVars: e.target.value })}
                    className={cn(
                      'w-full min-h-[80px] p-3 rounded-xl border bg-background text-sm font-mono',
                      'placeholder:text-muted-foreground',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
                    )}
                    spellCheck={false}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Notes</label>
                  <textarea
                    placeholder="Optional notes about this provider..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className={cn(
                      'w-full min-h-[60px] p-3 rounded-xl border bg-background text-sm',
                      'placeholder:text-muted-foreground',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                      'resize-none'
                    )}
                  />
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>

          <DialogFooter className="px-6 py-4 border-t border-border/40 gap-2 shadow-[inset_0_1px_0_0_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="h-9 px-4"
            >
              Cancel
            </Button>
            <Button type="submit" className="h-9 px-4">
              Add Provider
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/* ========================================
   子组件 - 分割线
   ======================================== */

function Divider({ className }) {
  return (
    <div className={cn("absolute top-0 bottom-0 flex flex-col items-center", className)}>
      {/* 顶部渐变淡出 */}
      <div className="h-16 w-px bg-gradient-to-b from-transparent to-border/40"></div>
      {/* 主线条 */}
      <div className="flex-1 w-px bg-border/40"></div>
      {/* 底部渐变淡出 */}
      <div className="h-16 w-px bg-gradient-to-t from-transparent to-border/40"></div>
    </div>
  )
}

/* ========================================
   子组件 - 左侧导航栏
   ======================================== */

function SidebarNav() {
  const navigate = useNavigate()
  const location = useLocation()

  const navItems = [
    { icon: MessageSquare, label: 'Chat', path: '/chat' },
    { icon: Puzzle, label: 'Extensions', path: '/extensions' },
    { icon: SettingsIcon, label: 'Settings', path: '/settings' },
  ]

  return (
    <div className="flex flex-col items-center gap-2 py-4 w-14 bg-background">
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-xl hover:bg-accent"
              onClick={() => navigate('/chat')}
            >
              <Plus className="h-5 w-5 text-muted-foreground" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">
            <p>New Chat</p>
          </TooltipContent>
        </Tooltip>

        <div className="flex-1 flex flex-col gap-1 mt-4">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path
            return (
              <Tooltip key={item.path}>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "rounded-xl transition-all duration-200",
                      isActive
                        ? "bg-primary/10 text-primary hover:bg-primary/15"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                    onClick={() => navigate(item.path)}
                  >
                    <Icon className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p>{item.label}</p>
                </TooltipContent>
              </Tooltip>
            )
          })}
        </div>
      </TooltipProvider>
    </div>
  )
}

/* ========================================
   子组件 - Provider 卡片
   ======================================== */

function ProviderCard({ provider }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex items-center justify-between p-4 rounded-2xl border",
        provider.status === 'active'
          ? "bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/50"
          : "bg-background hover:bg-accent/30"
      )}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">{provider.name}</h3>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground">
            {provider.type}
          </span>
          {provider.status === 'active' && (
            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
              Active
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1 truncate">
          {provider.url}
        </p>
      </div>

      <div className="flex items-center gap-1 ml-4">
        {provider.status === 'active' ? (
          <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground hover:text-foreground">
            <X className="h-3.5 w-3.5 mr-1" />
            Disable
          </Button>
        ) : (
          <Button variant="ghost" size="sm" className="h-7 text-xs text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/30">
            <Check className="h-3.5 w-3.5 mr-1" />
            Apply
          </Button>
        )}
        <TooltipProvider delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <Edit2 className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Edit provider</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <TooltipProvider delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Delete provider</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </motion.div>
  )
}

/* ========================================
   子组件 - Auto-approve 确认对话框
   ======================================== */

function AutoApproveConfirmDialog({ open, onOpenChange, onConfirm, onCancel }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] p-0 overflow-hidden bg-background border-border">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle className="text-lg font-semibold">
            Enable Auto-approve All Actions?
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 pb-6 space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            This will bypass all permission checks. Claude will be able to execute any tool action without asking for your confirmation, including:
          </p>

          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-foreground mt-0.5">•</span>
              <span>Running arbitrary shell commands</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-foreground mt-0.5">•</span>
              <span>Reading, writing, and deleting files</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-foreground mt-0.5">•</span>
              <span>Making network requests</span>
            </li>
          </ul>

          <p className="text-sm font-medium text-orange-500 leading-relaxed">
            Only enable this if you fully trust the task at hand. This setting applies to all new chat sessions.
          </p>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-border/40 gap-3">
          <Button
            variant="outline"
            onClick={onCancel}
            className="h-10 px-6 flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            className="h-10 px-6 flex-1 bg-primary hover:bg-primary/90"
          >
            Enable Auto-approve
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ========================================
   主组件 - Settings 页面
   ======================================== */

export function Settings() {
  const [editorMode, setEditorMode] = useState('visual')
  const [autoApprove, setAutoApprove] = useState(false)
  const [autoApproveDialogOpen, setAutoApproveDialogOpen] = useState(false)
  const [pendingAutoApprove, setPendingAutoApprove] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  // 配置数据
  const [permissions, setPermissions] = useState(JSON.stringify({
    "allow": [
      "WebSearch",
      "Bash(/Users/kenshin/miniconda3/envs/llm/bin/python:*)",
      "Bash(/Users/kenshin/miniconda3/envs/llm/bin/pip list:*)",
      "Bash(echo:*)",
      "Bash(npm create:*)",
      "Bash(npm install:*)",
      "Bash(npm run build:*)",
      "Bash(npx shadcn@latest init:*)",
      "Bash(npx shadcn@latest add:*)",
      "Bash(kill:*)",
      "Bash(lsof:*)",
      "Bash(xargs kill:*)",
      "Bash(npm run dev:*)",
      "Bash(git init:*)",
      "Bash(git branch:*)",
      "Bash(git remote add:*)",
      "Bash(git add:*)",
      "Bash(git commit:*)",
      "Bash(git push:*)",
      "Bash(curl:*)",
    ]
  }, null, 2))

  const [envVars, setEnvVars] = useState(JSON.stringify({
    "ANTHROPIC_AUTH_TOKEN": "09b53b04ed3440f29ccc135079c1bd2b_zH5QazEjnthFwh1D4",
    "ANTHROPIC_BASE_URL": "https://open.bigmodel.cn/api/anthropic",
    "ANTHROPIC_DEFAULT_HAIKU_MODEL": "GLM-4.7",
    "ANTHROPIC_DEFAULT_OPUS_MODEL": "GLM-4.7",
    "ANTHROPIC_DEFAULT_SONNET_MODEL": "GLM-4.7",
    "ANTHROPIC_MODEL": "GLM-4.7",
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }, null, 2))

  const [enabledPlugins, setEnabledPlugins] = useState(JSON.stringify({
    "rust-analyzer-lsp@claude-plugins-official": true
  }, null, 2))

  const [language, setLanguage] = useState('chinese')

  const handleSave = () => {
    console.log('Saving settings...')
    setHasChanges(false)
  }

  const handleReset = () => {
    setAutoApprove(false)
    setEditorMode('visual')
    setHasChanges(false)
  }

  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageTransition}
      className="h-screen flex bg-background"
    >
      <SidebarNav />
      <div className="relative flex-1 flex flex-col min-w-0">
        <div className="absolute left-0 top-0 bottom-0 flex flex-col items-center pointer-events-none">
          {/* 顶部渐变淡出 */}
          <div className="h-16 w-px bg-gradient-to-b from-transparent to-border/40"></div>
          {/* 主线条 */}
          <div className="flex-1 w-px bg-border/40"></div>
          {/* 底部渐变淡出 */}
          <div className="h-16 w-px bg-gradient-to-t from-transparent to-border/40"></div>
        </div>
        <ScrollArea className="flex-1">
          <div className="max-w-3xl mx-auto px-8 py-6">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-xl font-semibold">Settings</h1>
              <p className="text-sm text-muted-foreground">
                Manage CodePilot and Claude CLI settings
              </p>
            </div>

            {/* App Info */}
            <section className="mb-8">
              <div className="flex items-start justify-between p-4 rounded-2xl border bg-background">
                <div>
                  <h2 className="text-sm font-semibold">CodePilot</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">Version 0.8.0</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    You're on the latest version.
                  </p>
                </div>
                <Button variant="outline" size="sm" className="gap-1.5">
                  <RefreshCw className="h-3.5 w-3.5" />
                  Check for Updates
                </Button>
              </div>
            </section>

            {/* API Providers */}
            <section className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-semibold">
                    API Providers <span className="text-muted-foreground">({MOCK_PROVIDERS.length})</span>
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Manage API providers for Claude Code. The active provider will be used for all sessions.
                  </p>
                </div>
                <AddProviderDialog>
                  <Button size="sm" className="gap-1.5">
                    <Plus className="h-4 w-4" />
                    Add Provider
                  </Button>
                </AddProviderDialog>
              </div>

              <div className="space-y-2">
                {MOCK_PROVIDERS.map((provider) => (
                  <ProviderCard key={provider.id} provider={provider} />
                ))}
              </div>
            </section>

            {/* Quick Add */}
            <section className="mb-8">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Quick add
              </h2>
              <div className="space-y-2">
                {QUICK_ADD_PROVIDERS.map((row, rowIndex) => (
                  <div key={rowIndex} className="flex flex-wrap gap-2">
                    {row.map((provider) => (
                      <Button
                        key={provider}
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs rounded-full px-3"
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        {provider}
                      </Button>
                    ))}
                  </div>
                ))}
              </div>
            </section>

            {/* Auto-approve All Actions */}
            <section className="mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold">Auto-approve All Actions</h2>
                  <p className="text-xs text-muted-foreground mt-0.5 max-w-xl">
                    Skip all permission checks and auto-approve every tool action. This is dangerous and should only be used for trusted tasks.
                  </p>
                </div>
                <Switch
                  checked={autoApprove}
                  onCheckedChange={(checked) => {
                    if (checked && !autoApprove) {
                      // 尝试开启时，先打开确认对话框
                      setPendingAutoApprove(true)
                      setAutoApproveDialogOpen(true)
                    } else if (!checked) {
                      // 关闭开关时直接生效
                      setAutoApprove(false)
                      setHasChanges(true)
                    }
                  }}
                />
              </div>
            </section>

            {/* Auto-approve 确认对话框 */}
            <AutoApproveConfirmDialog
              open={autoApproveDialogOpen}
              onOpenChange={setAutoApproveDialogOpen}
              onConfirm={() => {
                setAutoApprove(true)
                setHasChanges(true)
                setPendingAutoApprove(false)
                setAutoApproveDialogOpen(false)
              }}
              onCancel={() => {
                setPendingAutoApprove(false)
                setAutoApproveDialogOpen(false)
              }}
            />

            {/* Editor Mode Toggle */}
            <section className="mb-8">
              <div className="flex items-center gap-2 p-1 w-fit bg-muted rounded-lg">
                <Button
                  variant={editorMode === 'visual' ? 'secondary' : 'ghost'}
                  size="sm"
                  className="h-8 gap-1.5 text-xs"
                  onClick={() => setEditorMode('visual')}
                >
                  <LayoutTemplate className="h-3.5 w-3.5" />
                  Visual Editor
                </Button>
                <Button
                  variant={editorMode === 'json' ? 'secondary' : 'ghost'}
                  size="sm"
                  className="h-8 gap-1.5 text-xs"
                  onClick={() => setEditorMode('json')}
                >
                  <FileJson className="h-3.5 w-3.5" />
                  JSON Editor
                </Button>
              </div>
            </section>

            {/* Permissions */}
            <section className="mb-8">
              <div className="mb-3">
                <h2 className="text-sm font-semibold">Permissions</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Configure permission settings for Claude CLI
                </p>
              </div>
              <JsonEditor
                value={permissions}
                onChange={(value) => {
                  setPermissions(value)
                  setHasChanges(true)
                }}
              />
            </section>

            {/* Environment Variables */}
            <section className="mb-8">
              <JsonEditor
                label="Environment Variables"
                description="Environment variables passed to Claude"
                value={envVars}
                onChange={(value) => {
                  setEnvVars(value)
                  setHasChanges(true)
                }}
              />
            </section>

            {/* Enabled Plugins */}
            <section className="mb-8">
              <JsonEditor
                label="enabledPlugins"
                value={enabledPlugins}
                onChange={(value) => {
                  setEnabledPlugins(value)
                  setHasChanges(true)
                }}
              />
            </section>

            {/* Language */}
            <section className="mb-8">
              <div className="space-y-2">
                <label className="text-sm font-medium">language</label>
                <Select value={language} onValueChange={(value) => {
                  setLanguage(value)
                  setHasChanges(true)
                }}>
                  <SelectTrigger className="h-9 w-[200px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="chinese">Chinese</SelectItem>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="japanese">Japanese</SelectItem>
                    <SelectItem value="korean">Korean</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </section>

            {/* Bottom Action Bar */}
            <div className="pt-4 border-t border-border/40 shadow-[inset_0_1px_0_0_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]">
              <div className="flex items-center justify-end gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={handleReset}
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </Button>
                <Button
                  size="sm"
                  className="gap-1.5"
                  onClick={handleSave}
                >
                  <Save className="h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>
    </motion.div>
  )
}
