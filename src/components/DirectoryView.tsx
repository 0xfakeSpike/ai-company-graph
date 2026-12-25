import { useMemo, useState } from 'react'
import { ArrowUpDown, Code2, ExternalLink } from 'lucide-react'
import { useGraphData } from '../context/DataContext'
import type { Company } from '../types'
import { CompanyAvatar } from './CompanyAvatar'

interface DirectoryViewProps {
  companies: Company[]
  selectedCompanyId: string | null
  onSelectCompany: (company: Company) => void
}

type SortKey = 'layer' | 'name' | 'founded' | 'region'

export function DirectoryView({
  companies,
  selectedCompanyId,
  onSelectCompany,
}: DirectoryViewProps) {
  const { layerMap, regionMap } = useGraphData()
  const [sortKey, setSortKey] = useState<SortKey>('layer')
  const [sortAsc, setSortAsc] = useState(true)

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((v) => !v)
    } else {
      setSortKey(key)
      setSortAsc(true)
    }
  }

  const sorted = useMemo(() => {
    const copy = companies.slice()
    copy.sort((a, b) => {
      let cmp = 0
      if (sortKey === 'layer') cmp = a.layer.localeCompare(b.layer)
      else if (sortKey === 'name') cmp = a.name.localeCompare(b.name)
      else if (sortKey === 'founded') cmp = a.founded - b.founded
      else if (sortKey === 'region') cmp = a.region.localeCompare(b.region)
      return sortAsc ? cmp : -cmp
    })
    return copy
  }, [companies, sortKey, sortAsc])

  if (sorted.length === 0) {
    return (
      <div className="mx-auto max-w-[1600px] px-4 py-24 text-center sm:px-6">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          没有符合条件的公司记录
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/8 dark:bg-[#10141d]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-xs">
            <thead className="border-b border-slate-200/80 bg-slate-50/90 text-[11px] font-semibold text-slate-500 dark:border-white/6 dark:bg-white/[0.03] dark:text-slate-400">
              <tr>
                <th className="whitespace-nowrap px-4 py-3">
                  <button
                    onClick={() => handleSort('name')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    公司名称
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="whitespace-nowrap px-4 py-3">
                  <button
                    onClick={() => handleSort('layer')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    生态位层级
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="whitespace-nowrap px-4 py-3">细分赛道</th>
                <th className="whitespace-nowrap px-4 py-3">
                  <button
                    onClick={() => handleSort('region')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    区域 / 阶段
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="whitespace-nowrap px-4 py-3">
                  <button
                    onClick={() => handleSort('founded')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    成立
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="whitespace-nowrap px-4 py-3">一句话生态位</th>
                <th className="whitespace-nowrap px-4 py-3">代表产品</th>
                <th className="whitespace-nowrap px-4 py-3 text-right">官网</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04]">
              {sorted.map((company) => {
                const layer = layerMap[company.layer]
                const region = regionMap[company.region] ?? { flag: '🌐', label: company.region }
                const isSelected = selectedCompanyId === company.id

                return (
                  <tr
                    key={company.id}
                    onClick={() => onSelectCompany(company)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-violet-500/[0.06] dark:bg-violet-500/10'
                        : 'hover:bg-slate-50/80 dark:hover:bg-white/[0.03]'
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <CompanyAvatar company={company} size="sm" />
                        <div>
                          <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                            <span>{company.name}</span>
                            {company.isOpenSource && (
                              <Code2
                                className="h-3 w-3 text-emerald-500"
                                aria-label="开源生态"
                              />
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                            {company.nameZh && <span>{company.nameZh}</span>}
                            {company.ticker && (
                              <span className="font-mono text-[10px]">
                                {company.ticker}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex whitespace-nowrap items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold ${layer?.badgeBg ?? ''}`}
                      >
                        {layer?.code ?? company.layer} · {layer?.shortName ?? company.layer}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {company.subNiche}
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-slate-700 dark:text-slate-200">
                        {region.flag} {company.country}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {company.stage} · {company.model}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-500 dark:text-slate-400">
                      {company.founded}
                    </td>
                    <td className="max-w-xs px-4 py-3">
                      <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                        {company.positioning}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex max-w-[200px] flex-wrap gap-1">
                        {company.products.slice(0, 2).map((p) => (
                          <span
                            key={p}
                            className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600 dark:bg-white/[0.06] dark:text-slate-300"
                          >
                            {p}
                          </span>
                        ))}
                        {company.products.length > 2 && (
                          <span className="text-[10px] text-slate-400">
                            +{company.products.length - 2}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                        title={`访问 ${company.name} 官网`}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
