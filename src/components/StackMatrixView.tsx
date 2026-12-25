import { useMemo, useState } from 'react'
import { ArrowUpRight, Code2 } from 'lucide-react'
import { useGraphData } from '../context/DataContext'
import type { Company, CompanyRelation } from '../types'
import { CompanyAvatar } from './CompanyAvatar'

interface StackMatrixViewProps {
  companies: Company[]
  relations: CompanyRelation[]
  selectedCompanyId: string | null
  onSelectCompany: (company: Company) => void
}

export function StackMatrixView({
  companies,
  relations,
  selectedCompanyId,
  onSelectCompany,
}: StackMatrixViewProps) {
  const { layers, regionMap } = useGraphData()
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const activeId = hoveredId ?? selectedCompanyId

  const connectedMap = useMemo(() => {
    const map = new Map<string, Set<string>>()
    for (const r of relations) {
      if (!map.has(r.source)) map.set(r.source, new Set())
      if (!map.has(r.target)) map.set(r.target, new Set())
      map.get(r.source)!.add(r.target)
      map.get(r.target)!.add(r.source)
    }
    return map
  }, [relations])

  const activeNeighbors = useMemo(() => {
    if (!activeId) return null
    const neighbors = new Set<string>(connectedMap.get(activeId) ?? [])
    neighbors.add(activeId)
    return neighbors
  }, [activeId, connectedMap])

  const visibleLayers = useMemo(() => {
    return layers.map((layer) => {
      const layerCompanies = companies.filter((c) => c.layer === layer.id)
      // Group by subNiche while preserving order
      const groups = new Map<string, Company[]>()
      for (const niche of layer.subNiches) {
        groups.set(niche, [])
      }
      for (const company of layerCompanies) {
        if (!groups.has(company.subNiche)) groups.set(company.subNiche, [])
        groups.get(company.subNiche)!.push(company)
      }
      const nonEmptyGroups = Array.from(groups.entries()).filter(
        ([, list]) => list.length > 0
      )
      return {
        layer,
        count: layerCompanies.length,
        groups: nonEmptyGroups,
      }
    }).filter((item) => item.count > 0)
  }, [companies, layers])

  if (visibleLayers.length === 0) {
    return (
      <div className="mx-auto max-w-[1600px] px-4 py-24 text-center sm:px-6">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          没有匹配当前筛选条件的 AI 公司
        </p>
        <p className="mt-1 text-xs text-slate-400">
          请尝试清空搜索词或调整层级 / 区域筛选。
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-4 px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>
          自上而下展示全球 AI 产业生态分层：<strong>L5 终端与具身应用</strong> →{' '}
          <strong>L0 物理算力底座</strong>
        </span>
        <span>悬停任意公司卡片可高亮其上下游关联企业，点击查看完整生态位详情</span>
      </div>

      <div className="space-y-3.5">
        {visibleLayers.map(({ layer, count, groups }) => (
          <section
            key={layer.id}
            className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition dark:border-white/8 dark:bg-[#10141d]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr]">
              {/* Layer header sidebar */}
              <div className="relative flex flex-col justify-between border-b border-slate-200/70 bg-slate-50/80 p-4 lg:border-b-0 lg:border-r dark:border-white/6 dark:bg-white/[0.02]">
                <div
                  className="absolute inset-y-0 left-0 w-1"
                  style={{ backgroundColor: layer.accent }}
                />
                <div className="pl-2">
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold tracking-wide ${layer.badgeBg}`}
                    >
                      {layer.code}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {count} 家
                    </span>
                  </div>
                  <h2 className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
                    {layer.name}
                  </h2>
                  <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    {layer.nameEn}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {layer.tagline}
                  </p>
                </div>
              </div>

              {/* Sub-niche lanes */}
              <div className="divide-y divide-slate-100 p-2 sm:p-3 dark:divide-white/[0.04]">
                {groups.map(([niche, items]) => (
                  <div
                    key={niche}
                    className="py-2.5 first:pt-1 last:pb-1"
                  >
                    <div className="mb-2 flex items-center gap-2 px-1">
                      <span
                        className="h-1.5 w-1.5 rounded-full opacity-80"
                        style={{ backgroundColor: layer.accent }}
                      />
                      <span className="text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                        {niche}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">
                        {items.length}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {items.map((company) => {
                        const isSelected = selectedCompanyId === company.id
                        const isDimmed =
                          activeNeighbors !== null &&
                          !activeNeighbors.has(company.id)
                        const isConnected =
                          activeNeighbors !== null &&
                          activeNeighbors.has(company.id) &&
                          activeId !== company.id
                        const region = regionMap[company.region] ?? { flag: '🌐', label: company.region }
                        const relationCount =
                          connectedMap.get(company.id)?.size ?? 0

                        return (
                          <button
                            key={company.id}
                            onClick={() => onSelectCompany(company)}
                            onMouseEnter={() => setHoveredId(company.id)}
                            onMouseLeave={() => setHoveredId(null)}
                            className={`group relative flex flex-col rounded-xl border p-3 text-left transition-all duration-150 ${
                              isSelected
                                ? 'border-violet-500/70 bg-violet-500/[0.06] ring-2 ring-violet-500/20 dark:bg-violet-500/10'
                                : isConnected
                                  ? `${layer.borderColor} bg-slate-50 shadow-sm dark:bg-white/[0.06]`
                                  : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/70 dark:border-white/[0.07] dark:bg-white/[0.025] dark:hover:border-white/20 dark:hover:bg-white/[0.05]'
                            } ${isDimmed ? 'opacity-30' : 'opacity-100'}`}
                          >
                            <div className="flex items-start gap-2.5">
                              <CompanyAvatar company={company} size="sm" />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                                    {company.name}
                                  </span>
                                  <ArrowUpRight className="h-3 w-3 shrink-0 text-slate-300 opacity-0 transition group-hover:opacity-100 dark:text-slate-500" />
                                </div>
                                <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                                  {company.nameZh && (
                                    <span className="truncate">{company.nameZh}</span>
                                  )}
                                  {company.ticker && (
                                    <span className="rounded bg-slate-100 px-1 py-px font-mono text-[9px] text-slate-600 dark:bg-white/8 dark:text-slate-300">
                                      {company.ticker}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                              {company.positioning}
                            </p>

                            <div className="mt-2.5 flex items-center justify-between gap-1 pt-1 text-[10px] text-slate-400 dark:text-slate-500">
                              <div className="flex items-center gap-1.5">
                                <span title={company.country}>{region.flag}</span>
                                <span>{company.stage}</span>
                                {company.isOpenSource && (
                                  <span
                                    className="inline-flex items-center gap-0.5 rounded bg-emerald-500/12 px-1 py-px text-[9px] font-medium text-emerald-600 dark:text-emerald-400"
                                    title="含核心开源模型或项目"
                                  >
                                    <Code2 className="h-2.5 w-2.5" />
                                    开源
                                  </span>
                                )}
                              </div>
                              {relationCount > 0 && (
                                <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                                  {relationCount} 关联
                                </span>
                              )}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
