/**
 * [INPUT]: 依赖 react-router-dom 的 useNavigate，依赖 framer-motion 的 motion，
 *         依赖 @/components/ui 的 Button/Input/ScrollArea/Tabs/Tooltip/Dialog/RadioGroup，
 *         依赖 @/lib/motion 的 pageTransition/fadeInUp
 * [OUTPUT]: 对外提供 Extensions 页面组件，Skills 和 MCP Servers 管理
 * [POS]: pages/ 的功能配置页，被 App.jsx 路由消费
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
  MessageSquare,
  Puzzle,
  Settings,
  Plus,
  Search,
  Zap,
  Bot,
  FileText,
  Image,
  Code,
  Users,
  ExternalLink,
  MoreHorizontal,
  Folder,
  Globe,
} from 'lucide-react'

/* ========================================
   模拟数据 - Skills
   ======================================== */

const MOCK_SKILLS = [
  {
    id: 1,
    name: 'baoyu-post-to-wechat',
    displayName: 'baoyu-p...',
    description: 'Posts content to WeChat Official...',
    tags: ['installed:agents'],
    icon: 'message',
  },
  {
    id: 2,
    name: 'baoyu-post-to-x',
    displayName: 'baoyu-p...',
    description: 'Posts content and articles to X (T...',
    tags: ['installed:agents'],
    icon: 'message',
  },
  {
    id: 3,
    name: '/baoyu-s...',
    displayName: '/baoyu-s...',
    description: 'Generates professional slide de...',
    tags: ['installed:agents'],
    icon: 'file',
  },
  {
    id: 4,
    name: '/agent-br...',
    displayName: '/agent-br...',
    description: 'Automates browser interactions...',
    tags: ['installed:claude'],
    icon: 'bot',
  },
  {
    id: 5,
    name: '/annas-t...',
    displayName: '/annas-t...',
    description: "自动从 Anna's Archive 下载书籍...",
    tags: ['installed:claude'],
    icon: 'book',
  },
  {
    id: 6,
    name: '/art-mast...',
    displayName: '/art-mast...',
    description: '艺术风格主控 - 自动生成艺术风格...',
    tags: ['installed:claude'],
    icon: 'image',
  },
  {
    id: 7,
    name: '/article-c...',
    displayName: '/article-c...',
    description: 'Generate article cover images fr...',
    tags: ['installed:claude'],
    icon: 'image',
  },
  {
    id: 8,
    name: '/design-m...',
    displayName: '/design-m...',
    description: '平面设计主控 - 自动生成平面设...',
    tags: ['installed:claude'],
    icon: 'design',
  },
  {
    id: 9,
    name: '/dev-team',
    displayName: '/dev-team',
    description: '启动4人并行研发团队进行系统...',
    tags: ['installed:claude'],
    icon: 'team',
  },
  {
    id: 10,
    name: '/dev2-te...',
    displayName: '/dev2-te...',
    description: '启动9人并行研发团队进行代码...',
    tags: ['installed:claude'],
    icon: 'team',
  },
]

const TEMPLATES = [
  { id: 'blank', label: 'Blank' },
  { id: 'commit-helper', label: 'Commit Helper' },
  { id: 'code-reviewer', label: 'Code Reviewer' },
]

const SERVER_TYPES = [
  { id: 'stdio', label: 'stdio', icon: 'command' },
  { id: 'sse', label: 'SSE', icon: 'wifi' },
  { id: 'http', label: 'HTTP', icon: 'globe' },
]

/* ========================================
   模拟数据 - MCP Servers
   ======================================== */

const MOCK_MCP_SERVERS = [
  { id: 1, name: 'filesystem', status: 'active', tools: 5 },
  { id: 2, name: 'github', status: 'inactive', tools: 12 },
  { id: 3, name: 'fetch', status: 'active', tools: 2 },
]

/* ========================================
   子组件 - 创建 Skill Dialog
   ======================================== */

function CreateSkillDialog({ children }) {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    scope: 'project',
    template: 'blank',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    console.log('Creating skill:', formData)
    setOpen(false)
    setFormData({ name: '', scope: 'project', template: 'blank' })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden">
        <form onSubmit={handleSubmit}>
          <DialogHeader className="px-6 pt-6 pb-2">
            <DialogTitle className="text-base font-semibold">Create New Skill</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Create a new slash command skill. It will be saved as a .md file.
            </DialogDescription>
          </DialogHeader>

          <div className="px-6 py-4 space-y-5">
            {/* Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <Input
                placeholder="my-skill"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="h-9"
              />
            </div>

            {/* Scope */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Scope</label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, scope: 'project' })}
                  className={cn(
                    "flex-1 flex items-center gap-3 p-3 rounded-xl border text-left transition-all",
                    formData.scope === 'project'
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <div className={cn(
                    "p-2 rounded-lg",
                    formData.scope === 'project' ? "bg-primary/10" : "bg-muted"
                  )}>
                    <Folder className={cn(
                      "h-4 w-4",
                      formData.scope === 'project' ? "text-primary" : "text-muted-foreground"
                    )} />
                  </div>
                  <p className={cn(
                    "text-sm font-medium",
                    formData.scope === 'project' ? "text-primary" : "text-foreground"
                  )}>
                    Project
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, scope: 'global' })}
                  className={cn(
                    "flex-1 flex items-center gap-3 p-3 rounded-xl border text-left transition-all",
                    formData.scope === 'global'
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <div className={cn(
                    "p-2 rounded-lg",
                    formData.scope === 'global' ? "bg-primary/10" : "bg-muted"
                  )}>
                    <Globe className={cn(
                      "h-4 w-4",
                      formData.scope === 'global' ? "text-primary" : "text-muted-foreground"
                    )} />
                  </div>
                  <p className={cn(
                    "text-sm font-medium",
                    formData.scope === 'global' ? "text-primary" : "text-foreground"
                  )}>
                    Global
                  </p>
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                {formData.scope === 'project'
                  ? "Saved in .claude/commands/ (this project only)"
                  : "Saved in ~/.claude/commands/ (available everywhere)"}
              </p>
            </div>

            {/* Template */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Template</label>
              <div className="flex gap-2">
                {TEMPLATES.map((template) => (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, template: template.id })}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                      formData.template === template.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {template.label}
                  </button>
                ))}
              </div>
            </div>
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
              Create Skill
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/* ========================================
   子组件 - 添加 MCP Server Dialog
   ======================================== */

function AddMcpServerDialog({ children }) {
  const [open, setOpen] = useState(false)
  const [editMode, setEditMode] = useState('form')
  const [serverType, setServerType] = useState('stdio')
  const [formData, setFormData] = useState({
    name: '',
    command: '',
    args: '',
    envVars: '{}',
    jsonConfig: '{"command": ""}',
  })

  const isHttpType = serverType === 'sse' || serverType === 'http'

  const handleTypeChange = (type) => {
    setServerType(type)
    const defaultCommands = {
      stdio: '',
      sse: 'http://localhost:3001/sse',
      http: 'http://localhost:3001',
    }
    setFormData({
      ...formData,
      command: defaultCommands[type],
      args: type === 'stdio' ? formData.args : '{}'
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    console.log('Adding MCP server:', { ...formData, serverType, editMode })
    setOpen(false)
    setFormData({ name: '', command: '', args: '', envVars: '{}', jsonConfig: '{"command": ""}' })
    setEditMode('form')
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[520px] p-0 overflow-hidden">
        <form onSubmit={handleSubmit}>
          <DialogHeader className="px-6 pt-6 pb-2">
            <DialogTitle className="text-base font-semibold">Add MCP Server</DialogTitle>
          </DialogHeader>

          <div className="px-6 py-4 space-y-5">
            {/* Server Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Server Name</label>
              <Input
                placeholder="my-mcp-server"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="h-9"
              />
            </div>

            {/* Edit Mode */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Edit Mode:</span>
              <div className="flex items-center gap-1 p-1 bg-muted rounded-lg">
                <button
                  type="button"
                  onClick={() => setEditMode('form')}
                  className={cn(
                    "px-3 py-1 rounded-md text-sm font-medium transition-all",
                    editMode === 'form'
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Form
                </button>
                <button
                  type="button"
                  onClick={() => setEditMode('json')}
                  className={cn(
                    "px-3 py-1 rounded-md text-sm font-medium transition-all",
                    editMode === 'json'
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {'{ }'} JSON
                </button>
              </div>
            </div>

            {editMode === 'form' ? (
              <>
                {/* Server Type */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Server Type</label>
                  <div className="flex bg-muted rounded-lg p-1">
                    {SERVER_TYPES.map((type) => (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => handleTypeChange(type.id)}
                        className={cn(
                          "flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all",
                          serverType === type.id
                            ? "bg-background text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Command / URL */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">{isHttpType ? 'URL' : 'Command'}</label>
                  <Input
                    placeholder={isHttpType ? 'http://localhost:3001' : 'npx -y @modelcontextprotocol/server-name'}
                    value={formData.command}
                    onChange={(e) => setFormData({ ...formData, command: e.target.value })}
                    className="h-9"
                  />
                </div>

                {/* Arguments / Headers */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    {isHttpType ? 'Headers (JSON)' : 'Arguments (one per line)'}
                  </label>
                  <textarea
                    placeholder={isHttpType ? '{}' : '--flag\nvalue'}
                    value={formData.args}
                    onChange={(e) => setFormData({ ...formData, args: e.target.value })}
                    className={cn(
                      'w-full min-h-[80px] p-3 rounded-xl border bg-background text-sm font-mono',
                      'placeholder:text-muted-foreground',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                      'resize-y'
                    )}
                  />
                </div>

                {/* Environment Variables */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Environment Variables (JSON)</label>
                  <textarea
                    value={formData.envVars}
                    onChange={(e) => setFormData({ ...formData, envVars: e.target.value })}
                    className={cn(
                      'w-full min-h-[80px] p-3 rounded-xl border bg-background text-sm font-mono',
                      'placeholder:text-muted-foreground',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                      'resize-y'
                    )}
                    spellCheck={false}
                  />
                </div>
              </>
            ) : (
              /* JSON Configuration */
              <div className="space-y-2">
                <label className="text-sm font-medium">Server Configuration (JSON)</label>
                <textarea
                  value={formData.jsonConfig}
                  onChange={(e) => setFormData({ ...formData, jsonConfig: e.target.value })}
                  className={cn(
                    'w-full min-h-[200px] p-3 rounded-xl border bg-background text-sm font-mono',
                    'placeholder:text-muted-foreground',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    'resize-y'
                  )}
                  spellCheck={false}
                />
              </div>
            )}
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
              Add Server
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
    { icon: Settings, label: 'Settings', path: '/settings' },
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
   子组件 - Skill 图标
   ======================================== */

function SkillIcon({ type }) {
  const iconMap = {
    message: MessageSquare,
    file: FileText,
    bot: Bot,
    book: FileText,
    image: Image,
    design: Zap,
    team: Users,
    code: Code,
  }
  const Icon = iconMap[type] || Zap
  return <Icon className="h-4 w-4" />
}

/* ========================================
   子组件 - Skills 面板
   ======================================== */

function SkillsPanel() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSkill, setSelectedSkill] = useState(null)

  return (
    <div className="flex-1 flex h-full">
      {/* Skills List */}
      <div className="w-80 flex flex-col bg-muted/30 h-full">
        {/* Search */}
        <div className="p-4 border-b border-border/40">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search skills..."
              className="pl-9 h-10 text-sm bg-background shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-3 space-y-2">
            <h3 className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Installed Skills
            </h3>
            {MOCK_SKILLS.map((skill) => (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setSelectedSkill(skill.id)}
                className={cn(
                  "group flex items-start gap-3 p-3 rounded-2xl cursor-pointer transition-all duration-200",
                  selectedSkill === skill.id
                    ? "bg-primary/10 shadow-sm ring-1 ring-primary/20"
                    : "bg-background hover:bg-accent/70 hover:shadow-sm hover:scale-[1.01]"
                )}
              >
                <div className={cn(
                  "mt-0.5 p-2 rounded-xl transition-all duration-200",
                  selectedSkill === skill.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-gradient-to-br from-primary/20 to-primary/10 group-hover:from-primary/30 group-hover:to-primary/20"
                )}>
                  <SkillIcon type={skill.icon} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "text-sm font-medium truncate transition-colors",
                      selectedSkill === skill.id ? "text-primary" : ""
                    )}>
                      {skill.displayName}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1 mt-1">
                    {skill.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {skill.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-primary/10 text-primary border border-primary/20"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Empty State / Detail */}
      <div className="flex-1 bg-background relative flex items-center justify-center">
        <Divider className="left-0 inset-y-0" />
        {!selectedSkill ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-6 text-center px-8 w-full max-w-md"
          >
            {/* Icon */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
            >
              <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center">
                <Zap className="h-7 w-7 text-muted-foreground" strokeWidth={1.5} />
              </div>
            </motion.div>

            {/* Text content */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="space-y-2"
            >
              <h2 className="text-lg font-semibold">No skill selected</h2>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">
                Choose a skill from the list to view its details and capabilities
              </p>
            </motion.div>

            {/* CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
            >
              <CreateSkillDialog>
                <Button size="default" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create New Skill
                </Button>
              </CreateSkillDialog>
            </motion.div>

            {/* Helper text */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              className="text-xs text-muted-foreground/60"
            >
              Or browse the library to discover available skills
            </motion.p>
          </motion.div>
        ) : (
          <div className="w-full max-w-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">Skill Details</h2>
              <Button variant="ghost" size="sm" onClick={() => setSelectedSkill(null)}>
                Close
              </Button>
            </div>
            {/* Detail view would go here */}
          </div>
        )}
      </div>
    </div>
  )
}

/* ========================================
   子组件 - MCP Servers 面板
   ======================================== */

function MCPServersPanel() {
  const [selectedServer, setSelectedServer] = useState(null)

  return (
    <div className="flex-1 flex h-full">
      {/* MCP Servers List */}
      <div className="w-80 flex flex-col bg-muted/30 h-full">
        {/* Search */}
        <div className="p-4 border-b border-border/40">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search MCP servers..."
              className="pl-9 h-10 text-sm bg-background shadow-sm"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-3 space-y-2">
            <h3 className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Connected Servers
            </h3>
            {MOCK_MCP_SERVERS.map((server) => (
              <motion.div
                key={server.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setSelectedServer(server.id)}
                className={cn(
                  "group flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-all duration-200",
                  selectedServer === server.id
                    ? "bg-primary/10 shadow-sm ring-1 ring-primary/20"
                    : "bg-background hover:bg-accent/70 hover:shadow-sm hover:scale-[1.01]"
                )}
              >
                {/* Status Indicator */}
                <div className="relative">
                  <div className={cn(
                    "h-2.5 w-2.5 rounded-full",
                    server.status === 'active' ? "bg-muted-foreground/60" : "bg-muted-foreground/40"
                  )} />
                  <div className={cn(
                    "absolute inset-0 rounded-full animate-ping",
                    server.status === 'active' ? "bg-muted-foreground/20" : "bg-muted-foreground/10"
                  )} style={{ animationDuration: '3s' }} />
                </div>

                {/* Server Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "text-sm font-medium truncate transition-colors",
                      selectedServer === server.id ? "text-primary" : ""
                    )}>
                      {server.name}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {server.tools} tools available
                  </p>
                </div>

                {/* External Link */}
                <ExternalLink className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Empty State / Detail */}
      <div className="flex-1 bg-background relative flex items-center justify-center">
        <Divider className="left-0 inset-y-0" />
        {!selectedServer ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-6 text-center px-8 w-full max-w-md"
          >
            {/* Icon */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
            >
              <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center">
                <Bot className="h-7 w-7 text-muted-foreground" strokeWidth={1.5} />
              </div>
            </motion.div>

            {/* Text content */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="space-y-2"
            >
              <h2 className="text-lg font-semibold">No MCP server selected</h2>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">
                Add an MCP server to extend functionality with external tools and APIs
              </p>
            </motion.div>

            {/* CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
            >
              <AddMcpServerDialog>
                <Button size="default" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add MCP Server
                </Button>
              </AddMcpServerDialog>
            </motion.div>

            {/* Helper text */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              className="text-xs text-muted-foreground/60"
            >
              Configure servers to connect to external services and tools
            </motion.p>
          </motion.div>
        ) : (
          <div className="w-full max-w-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">Server Details</h2>
              <Button variant="ghost" size="sm" onClick={() => setSelectedServer(null)}>
                Close
              </Button>
            </div>
            {/* Detail view would go here */}
          </div>
        )}
      </div>
    </div>
  )
}

/* ========================================
   主组件 - Extensions 页面
   ======================================== */

export function Extensions() {
  const [activeTab, setActiveTab] = useState('skills')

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
        <Divider className="left-0" />
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/40 shadow-[inset_0_-1px_0_0_rgba(0,0,0,0.03)] dark:shadow-[inset_0_-1px_0_0_rgba(255,255,255,0.03)]">
          <div>
            <h1 className="text-lg font-semibold">Extensions</h1>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-2">
              <TabsList className="h-8 bg-muted/50">
                <TabsTrigger value="skills" className="text-xs px-3">
                  Skills
                </TabsTrigger>
                <TabsTrigger value="mcp" className="text-xs px-3">
                  MCP Servers
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {activeTab === 'skills' && (
            <CreateSkillDialog>
              <Button size="sm" className="gap-1.5">
                <Plus className="h-4 w-4" />
                New Skill
              </Button>
            </CreateSkillDialog>
          )}
          {activeTab === 'mcp' && (
            <AddMcpServerDialog>
              <Button size="sm" className="gap-1.5">
                <Plus className="h-4 w-4" />
                Add Server
              </Button>
            </AddMcpServerDialog>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {activeTab === 'skills' ? <SkillsPanel /> : <MCPServersPanel />}
        </div>
      </div>
    </motion.div>
  )
}
