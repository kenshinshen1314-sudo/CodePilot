/**
 * [INPUT]: 依赖 react 的 useState，依赖 framer-motion 的 motion，
 *         依赖 @/components/ui 的 Button/ScrollArea/Tooltip/Popover/DropdownMenu，
 *         依赖 @/lib/motion 的 pageTransition，依赖 lucide-react 的图标
 * [OUTPUT]: 对外提供 Chat 页面组件（含文件夹树状态管理）、ChatArea 子组件
 * [POS]: pages/ 的核心功能页，四栏布局（导航/会话列表/聊天区/文件夹树），被 App.jsx 路由消费
 * [PROTOCOL]: 变更时更新此头部，然后检查 src/pages/CLAUDE.md
 */

import { useState, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { fadeInUp, pageTransition } from '@/lib/motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  MessageSquare,
  Puzzle,
  Settings,
  Plus,
  Search,
  Import,
  MoreHorizontal,
  Send,
  Paperclip,
  FolderOpen,
  Code2,
  ChevronDown,
  Hexagon,
  Code,
  FileText,
  MessageCircle,
  Folder,
  File,
  ChevronRight,
  GitBranch,
} from 'lucide-react'

/* ========================================
   模拟数据 - 会话列表
   ======================================== */

const MOCK_SESSIONS = {
  today: [
    { id: 1, title: '请介绍一下GLM4.7模型', tag: 'Code', tagColor: 'blue', source: 'CodePilot', time: '51m ago' },
  ],
  yesterday: [
    { id: 2, title: '请深度介绍一下kimi k2.5 模型', tag: 'Code', tagColor: 'blue', source: 'standalone', time: '15h ago' },
    { id: 3, title: '请介绍一下', tag: 'Ask', tagColor: 'green', source: 'standalone', time: '17h ago' },
    { id: 4, title: '更新 docs/specs.md文件"UI/UX 设计规范"，UI参考 ui文件夹下...', tag: 'Code', tagColor: 'blue', source: 'CodePilot', time: '22h ago' },
    { id: 5, title: '[Request interrupted by user for tool use]', tag: 'Code', tagColor: 'blue', source: 'CodePilot', time: '23h ago' },
    { id: 6, title: '你好', tag: 'Code', tagColor: 'blue', source: 'CodePilot', time: '23h ago' },
  ],
  last7Days: [
    { id: 7, title: '你好', tag: 'Code', tagColor: 'blue', source: 'Code: 4o test', time: '4d ago' },
  ],
}

/* ========================================
   模拟数据 - 项目文件结构
   ======================================== */

const PROJECT_FILES = [
  {
    id: 'src',
    name: 'src',
    type: 'folder',
    children: [
      {
        id: 'src/components',
        name: 'components',
        type: 'folder',
        children: [
          { id: 'src/components/ui', name: 'ui', type: 'folder' },
          { id: 'src/components/layout', name: 'layout', type: 'folder' },
          { id: 'src/components/Header.jsx', name: 'Header.jsx', type: 'file' },
        ],
      },
      {
        id: 'src/pages',
        name: 'pages',
        type: 'folder',
        children: [
          { id: 'src/pages/Chat.jsx', name: 'Chat.jsx', type: 'file' },
          { id: 'src/pages/Extensions.jsx', name: 'Extensions.jsx', type: 'file' },
          { id: 'src/pages/Settings.jsx', name: 'Settings.jsx', type: 'file' },
        ],
      },
      {
        id: 'src/lib',
        name: 'lib',
        type: 'folder',
        children: [
          { id: 'src/lib/utils.js', name: 'utils.js', type: 'file' },
          { id: 'src/lib/motion.js', name: 'motion.js', type: 'file' },
        ],
      },
      { id: 'src/App.jsx', name: 'App.jsx', type: 'file' },
      { id: 'src/main.jsx', name: 'main.jsx', type: 'file' },
      { id: 'src/index.css', name: 'index.css', type: 'file' },
    ],
  },
  {
    id: 'docs',
    name: 'docs',
    type: 'folder',
    children: [
      { id: 'docs/README.md', name: 'README.md', type: 'file' },
      { id: 'docs/API.md', name: 'API.md', type: 'file' },
    ],
  },
  { id: 'package.json', name: 'package.json', type: 'file' },
  { id: 'vite.config.js', name: 'vite.config.js', type: 'file' },
  { id: 'README.md', name: 'README.md', type: 'file' },
]

/* ========================================
   子组件 - 左侧导航栏
   ======================================== */

function SidebarNav() {
  const navigate = useNavigate()
  const location = useLocation()

  const navItems = [
    { icon: MessageSquare, label: 'Chat', path: '/chat', active: true },
    { icon: Puzzle, label: 'Extensions', path: '/extensions', active: false },
    { icon: Settings, label: 'Settings', path: '/settings', active: false },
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
   子组件 - 分割线
   ======================================== */

function Divider({ className }) {
  return (
    <div className={cn("absolute top-0 bottom-0 flex flex-col items-center", className)}>
      {/* 主线条 */}
      <div className="flex-1 w-px bg-border/40"></div>
      {/* 顶部渐变淡出 */}
      <div className="h-16 w-px bg-gradient-to-b from-transparent to-border/40"></div>
      {/* 底部渐变淡出 */}
      <div className="h-16 w-px bg-gradient-to-t from-transparent to-border/40"></div>
    </div>
  )
}

/* ========================================
   模拟数据 - CLI Sessions
   ======================================== */

const MOCK_CLI_SESSIONS = [
  {
    id: 1,
    projectName: 'CodePilotV1',
    branch: 'main',
    description: '恢复到git的前一个版本',
    path: '/Users/kenshin/Projects/CodePilotV1',
    lastMessage: '22 images',
    size: '484.9 kB',
    time: 'v2.1.57',
  },
  {
    id: 2,
    projectName: 'CodePilotV1',
    branch: 'main',
    description: '[请求 Linus Torvalds 级别的代码审查能力 ### Claude Code 核心人物塑造 <identity>\\n 优秀 Linux 内核工程师，三十年代码圣徒，开源运动的建筑师。',
    path: '/Users/kenshin/Projects/CodePilotV1',
    lastMessage: '701 lines',
    size: '8.0 kB',
    time: 'v2.1.57',
  },
  {
    id: 3,
    projectName: 'CodePilotV1',
    branch: 'main',
    description: '[Request interrupted by user for tool use]',
    path: '/Users/kenshin/Projects/CodePilotV1',
    lastMessage: '150 lines',
    size: '8.6 MB',
    time: 'v2.1.57',
  },
  {
    id: 4,
    projectName: 'CodePilotV1',
    branch: 'main',
    description: '帮我提交代码 https://github.com/kenshinem/hen314-code/ClaudeCode.git',
    path: '/Users/kenshin/Projects/CodePilotV1',
    lastMessage: '38 lines',
    size: '1.4 kB',
    time: 'v2.1.57',
  },
]

/* ========================================
   子组件 - Import CLI Session 对话框
   ======================================== */

function ImportCliSessionDialog({ open, onOpenChange }) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredSessions = MOCK_CLI_SESSIONS.filter(session =>
    searchQuery === '' ||
    session.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    session.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    session.branch.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden bg-background border-border">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle className="text-lg font-semibold">Import CLI Session</DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Browse and import conversations from Claude CLI. Imported sessions can be resumed in CodePilot.
          </p>
        </DialogHeader>

        <div className="px-6 pb-6 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by project, message, or branch..."
              className="pl-9 h-10 text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Session List */}
          <div className="space-y-2 max-h-[320px] overflow-y-auto">
            {filteredSessions.map((session) => (
              <div
                key={session.id}
                className="flex items-start justify-between p-3 rounded-xl border bg-background hover:bg-accent/30 transition-colors"
              >
                <div className="flex-1 min-w-0 space-y-1">
                  {/* Project & Branch */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{session.projectName}</span>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <GitBranch className="h-3 w-3" />
                      <span>{session.branch}</span>
                    </div>
                  </div>
                  {/* Description */}
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {session.description}
                  </p>
                  {/* Meta info */}
                  <p className="text-[10px] text-muted-foreground/60">
                    {session.path}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground/60">
                    <span>{session.lastMessage}</span>
                    <span>•</span>
                    <span>{session.size}</span>
                    <span>•</span>
                    <span>{session.time}</span>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="ml-4 h-8 gap-1.5 shrink-0"
                >
                  <Import className="h-3.5 w-3.5" />
                  Import
                </Button>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/* ========================================
   子组件 - 会话列表
   ======================================== */

function SessionList() {
  const [searchQuery, setSearchQuery] = useState('')
  const [importDialogOpen, setImportDialogOpen] = useState(false)

  const SessionItem = ({ session }) => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn(
        "group flex flex-col gap-0.5 p-3 rounded-xl cursor-pointer",
        "hover:bg-accent/50 transition-colors duration-200"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-foreground line-clamp-2 flex-1">
          {session.title}
        </p>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
        </Button>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className={cn(
          "px-1.5 py-0.5 rounded text-[10px] font-medium",
          session.tagColor === 'blue' && "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
          session.tagColor === 'green' && "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
        )}>
          {session.tag}
        </span>
        <span>{session.source}</span>
        <span className="text-muted-foreground/60">•</span>
        <span>{session.time}</span>
      </div>
    </motion.div>
  )

  const SectionHeader = ({ title }) => (
    <h3 className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
      {title}
    </h3>
  )

  return (
    <div className="flex flex-col w-72 h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/40 shadow-[inset_0_-1px_0_0_rgba(0,0,0,0.03)] dark:shadow-[inset_0_-1px_0_0_rgba(255,255,255,0.03)]">
        <h2 className="text-base font-semibold">Chats</h2>
        <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span>Connected</span>
        </div>
      </div>

      {/* Search & Import */}
      <div className="p-3 space-y-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search chats..."
            className="pl-9 h-9 text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 h-8 text-sm text-muted-foreground hover:text-foreground"
          onClick={() => setImportDialogOpen(true)}
        >
          <Import className="h-4 w-4" />
          Import CLI Session
        </Button>

        {/* Import CLI Session 对话框 */}
        <ImportCliSessionDialog
          open={importDialogOpen}
          onOpenChange={setImportDialogOpen}
        />
      </div>

      {/* Session List */}
      <ScrollArea className="flex-1">
        <div className="pb-4">
          <SectionHeader title="Today" />
          {MOCK_SESSIONS.today.map((session) => (
            <SessionItem key={session.id} session={session} />
          ))}

          <SectionHeader title="Yesterday" />
          {MOCK_SESSIONS.yesterday.map((session) => (
            <SessionItem key={session.id} session={session} />
          ))}

          <SectionHeader title="Last 7 Days" />
          {MOCK_SESSIONS.last7Days.map((session) => (
            <SessionItem key={session.id} session={session} />
          ))}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-3 border-t border-border/40 shadow-[inset_0_1px_0_0_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-full bg-foreground flex items-center justify-center text-background text-xs font-bold">
            N
          </div>
          <span className="text-xs text-muted-foreground">v0.8.0</span>
        </div>
      </div>
    </div>
  )
}


function ChatArea({ setSelectedFolderId, onFolderSelected }) {
  const [message, setMessage] = useState('')
  const [selectedModel, setSelectedModel] = useState('GLM-4.7')
  const [codeMode, setCodeMode] = useState('code')
  const [attachedFiles, setAttachedFiles] = useState([])

  // 代码模式配置
  const codeModes = [
    { value: 'code', label: 'Code', icon: Code },
    { value: 'plan', label: 'Plan', icon: FileText },
    { value: 'ask', label: 'Ask', icon: MessageCircle },
  ]

  const currentMode = codeModes.find(m => m.value === codeMode) || codeModes[0]

  // 文件夹选择状态
  const [selectedFolder, setSelectedFolder] = useState(null)
  const savedDirectoryHandleRef = useRef(null)
  const fileInputRef = useRef(null)

  // 处理文件附件选择
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      setAttachedFiles(prev => [...prev, ...files])
    }
    // 重置 input 以便可以重复选择同一文件
    e.target.value = ''
  }

  // 移除附件
  const removeAttachment = (index) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index))
  }

  // 处理发送消息
  const handleSendMessage = () => {
    if (message.trim() || attachedFiles.length > 0) {
      // TODO: 这里将消息和附件一起发送给模型
      console.log('Sending message:', message)
      console.log('Attached files:', attachedFiles)
      // 清空输入
      setMessage('')
      setAttachedFiles([])
    }
  }

  // 处理文件夹选择 - 使用 File System Access API
  const handleFolderSelect = async () => {
    try {
      // 检查浏览器是否支持 showDirectoryPicker
      if ('showDirectoryPicker' in window) {
        const directoryHandle = await window.showDirectoryPicker({
          mode: 'read',
          startIn: 'documents',
          id: 'bellybook-folder', // 持久化 ID
        })

        // 请求持久权限，让浏览器记住授权
        try {
          const permission = await directoryHandle.requestPermission({ mode: 'read' })
          if (permission === 'granted') {
            savedDirectoryHandleRef.current = directoryHandle
          }
        } catch (e) {
          // 某些浏览器不支持 requestPermission，忽略
          console.log('Permission request not supported')
        }

        // 构建文件夹树结构
        const folderTree = await buildFolderTreeFromHandle(directoryHandle)
        setSelectedFolder(folderTree)
        setSelectedFolderId(folderTree.id)
        onFolderSelected(folderTree)
      } else {
        // 降级方案：使用传统的 input 元素
        const input = document.createElement('input')
        input.type = 'file'
        input.webkitdirectory = true
        input.directory = true
        input.onchange = async (e) => {
          const files = e.target.files
          if (files && files.length > 0) {
            const folderTree = await buildFolderTreeFromFiles(Array.from(files))
            setSelectedFolder(folderTree)
            setSelectedFolderId(folderTree.id)
            onFolderSelected(folderTree)
          }
        }
        input.click()
      }
    } catch (err) {
      // 用户取消了选择
      if (err.name !== 'AbortError') {
        console.error('Folder selection error:', err)
      }
    }
  }

  // 使用 DirectoryHandle 构建文件夹树
  const buildFolderTreeFromHandle = async (directoryHandle) => {
    const folderTree = {
      id: directoryHandle.name,
      name: directoryHandle.name,
      type: 'folder',
      handle: directoryHandle,
      children: []
    }

    try {
      const entries = []
      for await (const entry of directoryHandle.values()) {
        entries.push(entry)
      }

      // 排序：文件夹在前，文件在后
      entries.sort((a, b) => {
        const aIsDir = a.kind === 'directory'
        const bIsDir = b.kind === 'directory'
        if (aIsDir && !bIsDir) return -1
        if (!aIsDir && bIsDir) return 1
        return a.name.localeCompare(b.name)
      })

      for (const entry of entries) {
        if (entry.kind === 'directory') {
          // 递归处理子文件夹
          const childFolder = await buildFolderTreeFromHandle(entry)
          folderTree.children.push(childFolder)
        } else {
          // 处理文件
          folderTree.children.push({
            id: `${directoryHandle.name}/${entry.name}`,
            name: entry.name,
            type: 'file',
            handle: entry
          })
        }
      }
    } catch (err) {
      console.warn('Error reading directory:', err)
    }

    return folderTree
  }

  // 使用 File 对象构建文件夹树（降级方案）
  const buildFolderTreeFromFiles = async (files) => {
    const root = { id: 'root', name: 'Project', type: 'folder', children: [] }

    files.sort((a, b) => a.webkitRelativePath.localeCompare(b.webkitRelativePath))

    for (const file of files) {
      const parts = file.webkitRelativePath.split('/')
      let currentLevel = root
      let currentPath = ''

      for (let i = 0; i < parts.length; i++) {
        const part = parts[i]
        currentPath = currentPath ? `${currentPath}/${part}` : part

        if (i === parts.length - 1) {
          currentLevel.children.push({
            id: currentPath,
            name: part,
            type: 'file',
            file: file,
            path: file.webkitRelativePath
          })
        } else {
          let folderNode = currentLevel.children.find(child => child.name === part && child.type === 'folder')
          if (!folderNode) {
            folderNode = {
              id: currentPath,
              name: part,
              type: 'folder',
              children: []
            }
            currentLevel.children.push(folderNode)
          }
          currentLevel = folderNode
        }
      }
    }

    return root
  }

  return (
    <div className="flex-1 flex bg-background min-h-0">
      {/* 主聊天区域 */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Empty State / Chat Content */}
        <div className="flex-1 flex flex-col items-center justify-center min-h-0">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-4"
          >
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary via-primary to-primary flex items-center justify-center shadow-sm hover:shadow-md transition-shadow duration-200">
              <MessageSquare className="h-8 w-8 text-primary-foreground" strokeWidth={1.5} />
            </div>
            <div className="text-center space-y-1">
              <h1 className="text-xl font-semibold">Claude Chat</h1>
              <p className="text-sm text-muted-foreground">
                Start a conversation with Claude. Ask questions, get help with code, or explore ideas.
              </p>
            </div>
          </motion.div>
        </div>

        {/* Input Area */}
        <div className="p-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="max-w-3xl mx-auto"
          >
            <div className="relative rounded-2xl border bg-background shadow-sm">
              {/* 附件列表 */}
              {attachedFiles.length > 0 && (
                <div className="flex flex-wrap gap-2 p-3 pb-0 border-b border-border/40">
                  {attachedFiles.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/50 text-xs"
                    >
                      <File className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <span className="max-w-[150px] truncate">{file.name}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-4 w-4 shrink-0 hover:bg-muted"
                        onClick={() => removeAttachment(index)}
                      >
                        <Plus className="h-3 w-3 text-muted-foreground rotate-45" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* 隐藏的文件输入 */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleFileSelect}
              />

              <textarea
                placeholder="Message Claude..."
                className={cn(
                  "w-full min-h-[80px] max-h-[200px] p-4 pr-32 resize-none",
                  "bg-transparent text-sm placeholder:text-muted-foreground",
                  "focus-visible:outline-none rounded-2xl",
                  attachedFiles.length > 0 && "rounded-t-none"
                )}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSendMessage()
                  }
                }}
              />

              {/* Toolbar */}
              <div className="absolute bottom-3 left-3 flex items-center gap-1">
                <TooltipProvider delayDuration={0}>
                  {/* Attach file button */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Paperclip className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Attach file</p>
                    </TooltipContent>
                  </Tooltip>

                  {/* Add folder button */}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        className={cn(
                          "h-8 px-2 gap-1.5 text-xs text-muted-foreground hover:text-foreground",
                          selectedFolder && "text-foreground"
                        )}
                        onClick={handleFolderSelect}
                      >
                        <FolderOpen className="h-4 w-4" />
                        {selectedFolder ? (
                          <span className="max-w-[100px] truncate">{selectedFolder.name}</span>
                        ) : (
                          <span>Add folder</span>
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Select a folder from your computer</p>
                    </TooltipContent>
                  </Tooltip>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className="h-8 px-2 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                      >
                        <currentMode.icon className="h-4 w-4" />
                        <span>{currentMode.label}</span>
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" side="top" className="w-24 p-1">
                      {codeModes.map((mode) => {
                        const Icon = mode.icon
                        return (
                          <DropdownMenuItem
                            key={mode.value}
                            onClick={() => setCodeMode(mode.value)}
                            className={cn(
                              "flex items-center gap-1.5 px-1.5 py-1 cursor-pointer",
                              codeMode === mode.value && "bg-accent"
                            )}
                          >
                            <Icon className="h-3.5 w-3.5" />
                            <span className="text-xs">{mode.label}</span>
                          </DropdownMenuItem>
                        )
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TooltipProvider>
              </div>

              {/* Right Actions */}
              <div className="absolute bottom-3 right-3 flex items-center gap-2">
                <Button
                  variant="ghost"
                  className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
                >
                  {selectedModel}
                  <ChevronDown className="h-3 w-3" />
                </Button>
                <Button
                  size="icon"
                  className="h-8 w-8 rounded-lg bg-primary text-primary-foreground hover:opacity-90"
                  onClick={handleSendMessage}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

/* ========================================
   主组件 - Chat 页面
   ======================================== */

/**
 * [INPUT]: 依赖 react 的 useState，依赖 framer-motion 的 motion，
 *         依赖 @/components/ui 的 Button/ScrollArea，依赖 @/lib/motion 的 pageTransition
 * [OUTPUT]: Chat 页面主组件，管理文件夹树状态和布局
 * [POS]: pages/ 的入口组件，协调 SidebarNav/SessionList/ChatArea/文件夹树
 * [PROTOCOL]: 变更时更新此头部，然后检查 src/pages/CLAUDE.md
 */
export function Chat() {
  // 文件夹树状态
  const [selectedFolderId, setSelectedFolderId] = useState(null)
  const [selectedFileId, setSelectedFileId] = useState(null)
  const [expandedFolders, setExpandedFolders] = useState(new Set(['src']))
  const [localFolderTree, setLocalFolderTree] = useState(null)
  const [fileContents, setFileContents] = useState({})

  // 处理本地文件夹选择
  const handleFolderSelected = async (folderTree) => {
    setLocalFolderTree(folderTree)
  }

  // 读取文件内容（按需读取）
  const readFileContent = async (fileNode) => {
    if (fileContents[fileNode.id]) {
      return fileContents[fileNode.id]
    }

    try {
      let content = ''
      if (fileNode.handle) {
        // 使用 File System Access API 的 handle
        const file = await fileNode.handle.getFile()
        content = await file.text()
      } else if (fileNode.file) {
        // 使用传统的 File 对象
        content = await fileNode.file.text()
      }

      if (content) {
        setFileContents(prev => ({ ...prev, [fileNode.id]: content }))
        return content
      }
    } catch (e) {
      console.warn('Failed to read file:', fileNode.name, e)
      return `// 无法读取文件: ${fileNode.name}`
    }
  }

  // 处理文件点击
  const handleFileClick = (file) => {
    if (file.type === 'folder') {
      handleFolderToggle(file.id)
    } else {
      setSelectedFileId(file.id)
      // 按需读取文件内容
      if (!fileContents[file.id]) {
        readFileContent(file)
      }
    }
  }

  // 获取当前文件夹的文件树
  const getFolderTree = (folderId) => {
    if (!folderId) return null

    // 如果是本地文件夹，使用本地文件夹树
    if (localFolderTree && localFolderTree.id === folderId) {
      return localFolderTree
    }

    // 否则使用模拟数据
    const findFolder = (files, id) => {
      for (const file of files) {
        if (file.id === id) return file
        if (file.children) {
          const found = findFolder(file.children, id)
          if (found) return found
        }
      }
    return null
    }
    return findFolder(PROJECT_FILES, folderId)
  }

  const currentFolderTree = selectedFolderId ? getFolderTree(selectedFolderId) : null

  // 处理文件夹展开/折叠
  const handleFolderToggle = (folderId) => {
    const newExpanded = new Set(expandedFolders)
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId)
    } else {
      newExpanded.add(folderId)
    }
    setExpandedFolders(newExpanded)
  }

  // 渲染文件树项（递归）
  const renderFileTreeItem = (file, level = 0) => {
    const isExpanded = expandedFolders.has(file.id)
    const isSelected = selectedFileId === file.id

    return (
      <div key={file.id}>
        <div
          className={cn(
            "flex items-center gap-1.5 py-1 px-2 rounded cursor-pointer hover:bg-accent text-xs",
            isSelected && "bg-accent"
          )}
          style={{ paddingLeft: `${8 + level * 12}px` }}
          onClick={() => handleFileClick(file)}
        >
          {file.type === 'folder' ? (
            <>
              <ChevronRight
                className={cn(
                  "h-3 w-3 shrink-0 transition-transform",
                  isExpanded && "rotate-90"
                )}
              />
              <Folder className={cn(
                "h-3.5 w-3.5 shrink-0",
                isExpanded ? "text-blue-500" : "text-muted-foreground"
              )} />
            </>
          ) : (
            <>
              <span className="w-3 shrink-0" />
              <File className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            </>
          )}
          <span className="truncate flex-1">{file.name}</span>
        </div>
        {file.type === 'folder' && isExpanded && file.children && (
          <div>
            {file.children.map(child => renderFileTreeItem(child, level + 1))}
          </div>
        )}
      </div>
    )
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
      <div className="flex-1 flex min-h-0">
        <SessionList />
        <div className="flex-1 flex flex-col min-h-0 relative">
          <Divider className="left-0" />
          <ChatArea
            setSelectedFolderId={setSelectedFolderId}
            onFolderSelected={handleFolderSelected}
          />
        </div>

        {/* 右侧文件树侧边栏 */}
        {selectedFolderId && currentFolderTree && (
          <>
            <Divider />
            <div className="w-64 flex flex-col bg-muted/20 min-h-0 border-l border-border/40">
              {/* 头部 */}
              <div className="flex items-center justify-between px-3 py-2 border-b border-border/40">
                <span className="text-xs font-medium text-muted-foreground truncate flex-1">
                  {currentFolderTree.name}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => {
                    setSelectedFolderId(null)
                    setSelectedFileId(null)
                  }}
                >
                  <Plus className="h-3 w-3 text-muted-foreground rotate-45" />
                </Button>
              </div>

              {/* 文件树 */}
              <ScrollArea className="flex-1">
                <div className="p-2">
                  {currentFolderTree.children ? (
                    currentFolderTree.children.map(child => renderFileTreeItem(child))
                  ) : (
                    <div className="text-xs text-muted-foreground text-center py-4">
                      Empty folder
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* 文件预览区域 */}
              {selectedFileId && fileContents[selectedFileId] && (
                <>
                  <div className="border-t border-border/40">
                    <div className="px-3 py-2 border-b border-border/40 bg-background/50">
                      <div className="text-xs font-medium text-muted-foreground truncate">
                        {selectedFileId.split('/').pop()}
                      </div>
                    </div>
                    <ScrollArea className="h-48">
                      <pre className="p-3 text-xs font-mono bg-background/30">
                        {fileContents[selectedFileId]}
                      </pre>
                    </ScrollArea>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </motion.div>
  )
}
