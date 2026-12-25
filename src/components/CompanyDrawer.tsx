import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Code2,
  ExternalLink,
  MapPin,
  Shield,
  Trash2,
  X,
} from 'lucide-react'
import { useGraphData } from '../context/DataContext'
import type { Company, CompanyRelation } from '../types'
import { CompanyAvatar } from './CompanyAvatar'

interface CompanyDrawerProps {
  company: Company | null
  allCompanies: Company[]
  relations: CompanyRelation[]
  onClose: () => void
  onSelectCompany: (company: Company) => void
  onDeleteCustom?: (id: string) => void
  isCustom?: boolean
}

export function CompanyDrawer({
  company,
  allCompanies,
  relations,
  onClose,
  onSelectCompany,
  onDeleteCustom,
  isCustom,
}: CompanyDrawerProps) {
  const { layerMap, regionMap, relationMetas } = useGraphData()
  if (!company) return null

  const layer = layerMap[company.layer]
  const region = regionMap[company.region] ?? { flag: '🌐', label: company.region }
  const companyMap = new Map(allCompanies.map((c) => [c.id, c]))

  const outgoing = relations
    .filter((r) => r.source === company.id)
    .map((r) => ({ rel: r, peer: companyMap.get(r.target) }))
    .filter((item): item is { rel: CompanyRelation; peer: Company } => Boolean(item.peer))

  const incoming = relations
    .filter((r) => r.target === company.id)
    .map((r) => ({ rel: r, peer: companyMap.get(r.source) }))
    .filter((item): item is { rel: CompanyRelation; peer: Company } => Boolean(item.peer))

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/35 backdrop-blur-[2px] transition-opacity dark:bg-black/55"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0f131b]">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-white/8">
          <div className="flex items-center gap-3">
            <CompanyAvatar company={company} size="lg" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {company.name}
                </h2>
                {company.ticker && (
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
                    {company.ticker}
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                {company.nameZh && <span>{company.nameZh}</span>}
                <span>·</span>
                <span
                  className={`inline-flex items-center rounded border px-1.5 py-px text-[10px] font-semibold ${layer.badgeBg}`}
                >
                  {layer.code} {layer.name}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="关闭详情面板"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Positioning */}
          <section>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              生态位定位
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {company.positioning}
            </p>
          </section>

          {/* Moat */}
          <section className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/8 dark:bg-white/[0.03]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
              <Shield className="h-3.5 w-3.5 text-violet-500" />
              核心护城河
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {company.moat}
            </p>
          </section>

          {/* Metadata grid */}
          <section className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-200/70 p-2.5 dark:border-white/6 dark:bg-white/[0.02]">
              <div className="flex items-center gap-1 text-[10px] text-slate-400">
                <MapPin className="h-3 w-3" /> 总部区域
              </div>
              <div className="mt-1 font-medium text-slate-800 dark:text-slate-200">
                {region.flag} {company.hq}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/70 p-2.5 dark:border-white/6 dark:bg-white/[0.02]">
              <div className="flex items-center gap-1 text-[10px] text-slate-400">
                <Calendar className="h-3 w-3" /> 成立年份
              </div>
              <div className="mt-1 font-mono font-medium text-slate-800 dark:text-slate-200">
                {company.founded}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/70 p-2.5 dark:border-white/6 dark:bg-white/[0.02]">
              <div className="flex items-center gap-1 text-[10px] text-slate-400">
                <Building2 className="h-3 w-3" /> 商业模式
              </div>
              <div className="mt-1 font-medium text-slate-800 dark:text-slate-200">
                {company.model}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/70 p-2.5 dark:border-white/6 dark:bg-white/[0.02]">
              <div className="flex items-center gap-1 text-[10px] text-slate-400">
                <Code2 className="h-3 w-3" /> 发展阶段
              </div>
              <div className="mt-1 font-medium text-slate-800 dark:text-slate-200">
                {company.stage}
                {company.isOpenSource ? ' · 开源' : ''}
              </div>
            </div>
          </section>

          {/* Products */}
          <section>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              代表产品与核心能力
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {company.products.map((product) => (
                <span
                  key={product}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
                >
                  {product}
                </span>
              ))}
            </div>
          </section>

          {/* Tags */}
          {company.tags.length > 0 && (
            <section>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                生态标签
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {company.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-white/[0.06] dark:text-slate-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Relations */}
          {(incoming.length > 0 || outgoing.length > 0) && (
            <section className="space-y-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                上下游与生态关系 ({incoming.length + outgoing.length})
              </h3>

              {incoming.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <ArrowLeft className="h-3 w-3" />
                    上游 / 输入与关联方
                  </div>
                  <div className="space-y-1.5">
                    {incoming.map(({ rel, peer }) => {
                      const meta = relationMetas[rel.type]
                      if (!meta) return null
                      return (
                        <button
                          key={rel.id}
                          onClick={() => onSelectCompany(peer)}
                          className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-left transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/8 dark:bg-white/[0.025] dark:hover:border-white/20 dark:hover:bg-white/[0.06]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <CompanyAvatar company={peer} size="sm" />
                            <div className="min-w-0">
                              <div className="truncate text-xs font-semibold text-slate-800 dark:text-white">
                                {peer.name}
                              </div>
                              <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                                {rel.label}
                              </div>
                            </div>
                          </div>
                          <span
                            className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium"
                            style={{
                              backgroundColor: `${meta.color}20`,
                              color: meta.color,
                            }}
                          >
                            {meta.label}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {outgoing.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <ArrowRight className="h-3 w-3" />
                    下游 / 输出与赋能对象
                  </div>
                  <div className="space-y-1.5">
                    {outgoing.map(({ rel, peer }) => {
                      const meta = relationMetas[rel.type]
                      if (!meta) return null
                      return (
                        <button
                          key={rel.id}
                          onClick={() => onSelectCompany(peer)}
                          className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-left transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/8 dark:bg-white/[0.025] dark:hover:border-white/20 dark:hover:bg-white/[0.06]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <CompanyAvatar company={peer} size="sm" />
                            <div className="min-w-0">
                              <div className="truncate text-xs font-semibold text-slate-800 dark:text-white">
                                {peer.name}
                              </div>
                              <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                                {rel.label}
                              </div>
                            </div>
                          </div>
                          <span
                            className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium"
                            style={{
                              backgroundColor: `${meta.color}20`,
                              color: meta.color,
                            }}
                          >
                            {meta.label}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 px-5 py-3.5 dark:border-white/8">
          <a
            href={company.website}
            target="_blank"
            rel="noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-violet-500 dark:hover:bg-violet-400"
          >
            <span>访问官网</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          {isCustom && onDeleteCustom && (
            <button
              onClick={() => onDeleteCustom(company.id)}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-500 transition hover:bg-rose-500/20"
              title="移除手动收录的公司"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>移除</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  )
}
