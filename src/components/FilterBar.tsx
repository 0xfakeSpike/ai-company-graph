import { Search, RotateCcw, Code2 } from 'lucide-react'
import { useGraphData } from '../context/DataContext'
import type { LayerId, RegionId } from '../types'

interface FilterBarProps {
  search: string
  onSearchChange: (v: string) => void
  selectedLayers: LayerId[]
  onToggleLayer: (id: LayerId) => void
  selectedRegions: RegionId[]
  onToggleRegion: (id: RegionId) => void
  openSourceOnly: boolean
  onToggleOpenSource: () => void
  onReset: () => void
  filteredCount: number
  totalCount: number
}

export function FilterBar({
  search,
  onSearchChange,
  selectedLayers,
  onToggleLayer,
  selectedRegions,
  onToggleRegion,
  openSourceOnly,
  onToggleOpenSource,
  onReset,
  filteredCount,
  totalCount,
}: FilterBarProps) {
  const { layers, regions } = useGraphData()
  const hasFilters =
    search.trim().length > 0 ||
    selectedLayers.length > 0 ||
    selectedRegions.length > 0 ||
    openSourceOnly

  return (
    <div className="border-b border-slate-200/80 bg-white/60 backdrop-blur-md dark:border-white/6 dark:bg-[#0b0e14]/70">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-2.5 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Search + Region + Open Source */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="搜索公司、产品、生态标签..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/15 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-100 dark:placeholder-slate-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {regions.map((region) => {
              const active = selectedRegions.includes(region.id)
              return (
                <button
                  key={region.id}
                  onClick={() => onToggleRegion(region.id)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                    active
                      ? 'border-sky-500/40 bg-sky-500/15 text-sky-600 dark:text-sky-300'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/8 dark:bg-white/[0.03] dark:text-slate-400 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <span>{region.flag}</span>
                  <span>{region.label}</span>
                </button>
              )
            })}
          </div>

          <button
            onClick={onToggleOpenSource}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
              openSourceOnly
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/8 dark:bg-white/[0.03] dark:text-slate-400 dark:hover:bg-white/[0.06]'
            }`}
          >
            <Code2 className="h-3 w-3" />
            <span>开源生态</span>
          </button>
        </div>

        {/* Layer filter pills + Reset */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex flex-wrap items-center gap-1">
            {layers
              .slice()
              .reverse()
              .map((layer) => {
                const active = selectedLayers.includes(layer.id)
                return (
                  <button
                    key={layer.id}
                    onClick={() => onToggleLayer(layer.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                      active
                        ? `${layer.badgeBg} ring-1 ring-current/20`
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/8 dark:bg-white/[0.03] dark:text-slate-400 dark:hover:bg-white/[0.06]'
                    }`}
                    title={layer.name}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: layer.accent }}
                    />
                    <span>{layer.code}</span>
                  </button>
                )
              })}
          </div>

          <span className="ml-1 text-[11px] text-slate-500 dark:text-slate-400">
            显示 <strong className="font-semibold text-slate-900 dark:text-white">{filteredCount}</strong> / {totalCount}
          </span>

          {hasFilters && (
            <button
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/8 dark:hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              <span>重置</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
