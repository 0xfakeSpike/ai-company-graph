import { useState } from 'react'
import { X } from 'lucide-react'
import { useGraphData } from '../context/DataContext'
import type { BusinessModel, Company, CompanyStage, LayerId, RegionId } from '../types'

interface AddCompanyModalProps {
  open: boolean
  onClose: () => void
  onAdd: (company: Company) => void
}

const BUSINESS_MODELS: BusinessModel[] = [
  '硬件/半导体',
  '云与算力租赁',
  '闭源模型',
  '开源模型',
  '开发平台/Infra',
  'AI 原生应用',
  '具身智能/终端',
]

const STAGES: CompanyStage[] = ['科技巨头', '上市龙头', '独角兽', '成长期']

export function AddCompanyModal({ open, onClose, onAdd }: AddCompanyModalProps) {
  const { layers, layerMap, regions } = useGraphData()
  const [name, setName] = useState('')
  const [nameZh, setNameZh] = useState('')
  const [layer, setLayer] = useState<LayerId>('L2')
  const [subNiche, setSubNiche] = useState('前沿闭源通用模型')
  const [region, setRegion] = useState<RegionId>('US')
  const [country, setCountry] = useState('美国')
  const [hq, setHq] = useState('')
  const [founded, setFounded] = useState('2024')
  const [stage, setStage] = useState<CompanyStage>('成长期')
  const [model, setModel] = useState<BusinessModel>('AI 原生应用')
  const [website, setWebsite] = useState('')
  const [positioning, setPositioning] = useState('')
  const [moat, setMoat] = useState('')
  const [products, setProducts] = useState('')
  const [isOpenSource, setIsOpenSource] = useState(false)

  if (!open) return null

  const handleLayerChange = (newLayer: LayerId) => {
    setLayer(newLayer)
    setSubNiche(layerMap[newLayer]?.subNiches[0] ?? '')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !positioning.trim()) return

    const id = `custom-${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')}-${Date.now().toString(36)}`

    const company: Company = {
      id,
      name: name.trim(),
      nameZh: nameZh.trim() || undefined,
      layer,
      subNiche,
      region,
      country: country.trim() || '未知',
      hq: hq.trim() || country.trim() || 'Global',
      founded: Number(founded) || new Date().getFullYear(),
      stage,
      model,
      website: website.trim()
        ? website.trim().startsWith('http')
          ? website.trim()
          : `https://${website.trim()}`
        : 'https://example.com',
      positioning: positioning.trim(),
      moat: moat.trim() || '待补充核心护城河与壁垒分析。',
      products: products
        .split(/[,，]/)
        .map((s) => s.trim())
        .filter(Boolean),
      tags: [subNiche, stage],
      isOpenSource,
      monogram: name.trim().slice(0, 2).toUpperCase(),
      brandColor: layerMap[layer]?.accent ?? '#6366f1',
    }

    onAdd(company)
    setName('')
    setNameZh('')
    setHq('')
    setWebsite('')
    setPositioning('')
    setMoat('')
    setProducts('')
    setIsOpenSource(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#10141d]">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200/80 bg-white/95 px-5 py-4 backdrop-blur dark:border-white/8 dark:bg-[#10141d]/95">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              收录新 AI 科技公司
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              数据将保存至本地浏览器，可随时点击右上角「导出 JSON」备份入库
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 p-5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                公司英文名 *
              </span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：Cohere"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                中文名（可选）
              </span>
              <input
                value={nameZh}
                onChange={(e) => setNameZh(e.target.value)}
                placeholder="例如：科希尔"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                生态位层级
              </span>
              <select
                value={layer}
                onChange={(e) => handleLayerChange(e.target.value as LayerId)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-[#171c28] dark:text-white"
              >
                {layers.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.code} - {l.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                细分赛道
              </span>
              <select
                value={subNiche}
                onChange={(e) => setSubNiche(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-[#171c28] dark:text-white"
              >
                {(layerMap[layer]?.subNiches ?? []).map((niche) => (
                  <option key={niche} value={niche}>
                    {niche}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                大区
              </span>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value as RegionId)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-[#171c28] dark:text-white"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.flag} {r.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                国家/地区
              </span>
              <input
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="美国 / 中国"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                成立年份
              </span>
              <input
                type="number"
                value={founded}
                onChange={(e) => setFounded(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-slate-900 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                发展阶段
              </span>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as CompanyStage)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-[#171c28] dark:text-white"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                商业模式
              </span>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value as BusinessModel)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-[#171c28] dark:text-white"
              >
                {BUSINESS_MODELS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              一句话生态位定位 *
            </span>
            <textarea
              required
              rows={2}
              value={positioning}
              onChange={(e) => setPositioning(e.target.value)}
              placeholder="描述该公司在全球 AI 产业链中占据的独特生态位..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              核心护城河
            </span>
            <input
              value={moat}
              onChange={(e) => setMoat(e.target.value)}
              placeholder="例如：企业级数据合规与检索精度..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                代表产品（逗号分隔）
              </span>
              <input
                value={products}
                onChange={(e) => setProducts(e.target.value)}
                placeholder="Command R+, Embed"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                官网链接
              </span>
              <input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
              />
            </label>
          </div>

          <label className="flex items-center gap-2 pt-1 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={isOpenSource}
              onChange={(e) => setIsOpenSource(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-emerald-500"
            />
            <span>核心产品/模型包含开源生态</span>
          </label>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 font-medium text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/6"
            >
              取消
            </button>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-800 dark:bg-violet-500 dark:hover:bg-violet-400"
            >
              确认收录
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
