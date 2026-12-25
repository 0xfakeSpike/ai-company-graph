import {
  Download,
  Layers,
  Moon,
  Network,
  Plus,
  Sun,
  Table2,
} from 'lucide-react'

export type ViewMode = 'stack' | 'graph' | 'directory'

interface HeaderProps {
  view: ViewMode
  onViewChange: (view: ViewMode) => void
  isDark: boolean
  onToggleTheme: () => void
  onOpenAdd: () => void
  onExportJson: () => void
  totalCompanies: number
  totalRelations: number
}

const VIEW_TABS: { id: ViewMode; label: string; icon: typeof Layers }[] = [
  { id: 'stack', label: '生态全景矩阵', icon: Layers },
  { id: 'graph', label: '关系拓扑图谱', icon: Network },
  { id: 'directory', label: '公司目录筛选', icon: Table2 },
]

export function Header({
  view,
  onViewChange,
  isDark,
  onToggleTheme,
  onOpenAdd,
  onExportJson,
  totalCompanies,
  totalRelations,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-white/8 dark:bg-[#090b10]/85">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-sky-500 to-emerald-400 text-white shadow-lg shadow-violet-500/20">
            <Network className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                AI Company Graph
              </h1>
              <span className="hidden rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 sm:inline-flex dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                {totalCompanies} 家公司 · {totalRelations} 条关系
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              全球 AI 科技公司生态位分层与上下游关系图谱
            </p>
          </div>
        </div>

        {/* View Switcher */}
        <nav
          className="flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-white/[0.04]"
          aria-label="视图切换"
        >
          {VIEW_TABS.map(({ id, label, icon: Icon }) => {
            const active = view === id
            return (
              <button
                key={id}
                onClick={() => onViewChange(id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-white/12 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            )
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08]"
            title="导出当前完整数据集为 JSON"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden md:inline">导出 JSON</span>
          </button>

          <button
            onClick={onOpenAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800 dark:bg-violet-500 dark:hover:bg-violet-400"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>收录公司</span>
          </button>

          <button
            onClick={onToggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08]"
            title={isDark ? '切换浅色模式' : '切换深色模式'}
            aria-label="切换主题"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  )
}
