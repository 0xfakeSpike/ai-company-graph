import { useMemo, useRef, useState } from 'react'
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react'
import { useGraphData } from '../context/DataContext'
import type { Company, CompanyRelation, RelationType } from '../types'

interface GraphViewProps {
  companies: Company[]
  relations: CompanyRelation[]
  selectedCompanyId: string | null
  onSelectCompany: (company: Company) => void
}

const COL_GAP = 235
const ROW_GAP = 64
const PADDING_X = 95
const PADDING_Y = 86

export function GraphView({
  companies,
  relations,
  selectedCompanyId,
  onSelectCompany,
}: GraphViewProps) {
  const { layers, layerMap, relationMetas } = useGraphData()
  const orderedLayers = useMemo(() => layers.slice().reverse(), [layers])
  const [activeRelTypes, setActiveRelTypes] = useState<RelationType[]>([
    'supplies',
    'hosts',
    'invests',
    'integrates',
    'ecosystem',
  ])
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const draggingRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null)

  const toggleRelType = (type: RelationType) => {
    setActiveRelTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    )
  }

  // Compute deterministic layered positions (L0 left -> L5 right)
  const { nodeMap, width, height, columnHeaders } = useMemo(() => {
    const columns = orderedLayers.map((layer) => ({
      layer,
      items: companies.filter((c) => c.layer === layer.id),
    }))

    const maxRows = Math.max(1, ...columns.map((c) => c.items.length))
    const totalH = Math.max(680, PADDING_Y * 2 + maxRows * ROW_GAP)
    const totalW = PADDING_X * 2 + Math.max(0, orderedLayers.length - 1) * COL_GAP

    const map = new Map<string, { company: Company; x: number; y: number }>()
    const headers: { id: string; code: string; name: string; accent: string; x: number; count: number }[] = []

    columns.forEach((col, colIndex) => {
      const x = PADDING_X + colIndex * COL_GAP
      const colHeight = Math.max(0, (col.items.length - 1) * ROW_GAP)
      const startY = (totalH - colHeight) / 2 + 12

      headers.push({
        id: col.layer.id,
        code: col.layer.code,
        name: col.layer.name,
        accent: col.layer.accent,
        x,
        count: col.items.length,
      })

      col.items.forEach((company, rowIndex) => {
        map.set(company.id, {
          company,
          x,
          y: startY + rowIndex * ROW_GAP,
        })
      })
    })

    return { nodeMap: map, width: totalW, height: totalH, columnHeaders: headers }
  }, [companies, orderedLayers])

  const visibleRelations = useMemo(() => {
    return relations.filter(
      (r) =>
        activeRelTypes.includes(r.type) &&
        nodeMap.has(r.source) &&
        nodeMap.has(r.target)
    )
  }, [relations, activeRelTypes, nodeMap])

  const focusId = hoveredNodeId ?? selectedCompanyId

  const focusNeighbors = useMemo(() => {
    if (!focusId) return null
    const set = new Set<string>([focusId])
    for (const r of visibleRelations) {
      if (r.source === focusId) set.add(r.target)
      if (r.target === focusId) set.add(r.source)
    }
    return set
  }, [focusId, visibleRelations])

  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-node]')) return
    draggingRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    }
  }

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return
    setPan({
      x: draggingRef.current.origX + (e.clientX - draggingRef.current.startX),
      y: draggingRef.current.origY + (e.clientY - draggingRef.current.startY),
    })
  }

  const handleMouseUp = () => {
    draggingRef.current = null
  }

  const resetView = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  if (companies.length === 0) {
    return (
      <div className="mx-auto max-w-[1600px] px-4 py-24 text-center sm:px-6">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          当前筛选条件下没有可展示的图谱节点
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/8 dark:bg-[#0d1118]">
        {/* Graph toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-2.5 dark:border-white/6">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              关系连线：
            </span>
            {(Object.keys(relationMetas) as RelationType[]).map((type) => {
              const meta = relationMetas[type]
              const active = activeRelTypes.includes(type)
              return (
                <button
                  key={type}
                  onClick={() => toggleRelType(type)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                    active
                      ? 'border-slate-300 bg-slate-100 text-slate-800 dark:border-white/15 dark:bg-white/10 dark:text-slate-100'
                      : 'border-slate-200 bg-transparent text-slate-400 opacity-60 hover:opacity-100 dark:border-white/6'
                  }`}
                >
                  <span
                    className="h-1.5 w-3 rounded-full"
                    style={{
                      backgroundColor: meta.color,
                      opacity: active ? 1 : 0.4,
                    }}
                  />
                  <span>{meta.label}</span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="mr-2 hidden text-[11px] text-slate-400 sm:inline">
              {visibleRelations.length} 条可见连线 · 拖动画布平移
            </span>
            <button
              onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/8"
              title="缩小"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="w-10 text-center font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/8"
              title="放大"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={resetView}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/8"
              title="重置视图"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* SVG Graph Canvas */}
        <div className="graph-grid relative h-[700px] w-full overflow-hidden">
          <svg
            className="h-full w-full cursor-grab active:cursor-grabbing"
            viewBox={`0 0 ${width} ${height}`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
              {/* Column guides & headers */}
              {columnHeaders.map((col) => (
                <g key={col.id}>
                  <line
                    x1={col.x}
                    y1={56}
                    x2={col.x}
                    y2={height - 20}
                    stroke={col.accent}
                    strokeOpacity={0.14}
                    strokeDasharray="4 6"
                  />
                  <rect
                    x={col.x - 86}
                    y={16}
                    width={172}
                    height={34}
                    rx={10}
                    fill={col.accent}
                    fillOpacity={0.12}
                    stroke={col.accent}
                    strokeOpacity={0.35}
                  />
                  <text
                    x={col.x}
                    y={30}
                    textAnchor="middle"
                    fill={col.accent}
                    fontSize={10}
                    fontWeight={700}
                  >
                    {col.code} · {col.count} 家
                  </text>
                  <text
                    x={col.x}
                    y={43}
                    textAnchor="middle"
                    className="fill-slate-600 dark:fill-slate-300"
                    fontSize={10}
                    fontWeight={500}
                  >
                    {col.name}
                  </text>
                </g>
              ))}

              {/* Relationship edges */}
              {visibleRelations.map((r) => {
                const src = nodeMap.get(r.source)
                const tgt = nodeMap.get(r.target)
                if (!src || !tgt) return null
                const meta = relationMetas[r.type]
                if (!meta) return null
                const isRelatedToFocus =
                  focusId === null || r.source === focusId || r.target === focusId
                const opacity = focusId === null ? 0.32 : isRelatedToFocus ? 0.92 : 0.05

                const dx = tgt.x - src.x
                const isSameCol = Math.abs(dx) < 10
                const d = isSameCol
                  ? `M ${src.x + 68} ${src.y} C ${src.x + 125} ${src.y}, ${tgt.x + 125} ${tgt.y}, ${tgt.x + 68} ${tgt.y}`
                  : `M ${src.x} ${src.y} C ${src.x + dx * 0.45} ${src.y}, ${tgt.x - dx * 0.45} ${tgt.y}, ${tgt.x} ${tgt.y}`

                return (
                  <path
                    key={r.id}
                    d={d}
                    fill="none"
                    stroke={meta.color}
                    strokeWidth={isRelatedToFocus && focusId ? 2.2 : 1.25}
                    strokeOpacity={opacity}
                    strokeDasharray={meta.dashed ? '5 4' : undefined}
                    className="transition-all duration-150"
                  />
                )
              })}

              {/* Company nodes */}
              {Array.from(nodeMap.values()).map(({ company, x, y }) => {
                const layer = layerMap[company.layer]
                const isSelected = selectedCompanyId === company.id
                const isHovered = hoveredNodeId === company.id
                const isDimmed =
                  focusNeighbors !== null && !focusNeighbors.has(company.id)

                return (
                  <g
                    key={company.id}
                    data-node="true"
                    transform={`translate(${x}, ${y})`}
                    className="cursor-pointer transition-opacity duration-150"
                    style={{ opacity: isDimmed ? 0.22 : 1 }}
                    onMouseEnter={() => setHoveredNodeId(company.id)}
                    onMouseLeave={() => setHoveredNodeId(null)}
                    onClick={() => onSelectCompany(company)}
                  >
                    <rect
                      x={-72}
                      y={-20}
                      width={144}
                      height={40}
                      rx={10}
                      className="fill-white stroke-slate-200 dark:fill-[#151b26] dark:stroke-white/12"
                      strokeWidth={isSelected || isHovered ? 2 : 1}
                      style={{
                        stroke:
                          isSelected || isHovered ? layer.accent : undefined,
                      }}
                    />
                    {/* Color dot */}
                    <circle
                      cx={-56}
                      cy={0}
                      r={5}
                      fill={company.brandColor || layer.accent}
                    />
                    <text
                      x={-44}
                      y={-2}
                      fontSize={11}
                      fontWeight={600}
                      className="fill-slate-900 dark:fill-white"
                    >
                      {company.name.length > 14
                        ? `${company.name.slice(0, 13)}…`
                        : company.name}
                    </text>
                    <text
                      x={-44}
                      y={11}
                      fontSize={9}
                      className="fill-slate-500 dark:fill-slate-400"
                    >
                      {(company.nameZh || company.subNiche).slice(0, 11)}
                    </text>
                  </g>
                )
              })}
            </g>
          </svg>

          {/* Bottom hint */}
          <div className="pointer-events-none absolute bottom-3 left-4 rounded-lg border border-slate-200/80 bg-white/85 px-2.5 py-1 text-[11px] text-slate-500 backdrop-blur dark:border-white/10 dark:bg-[#111622]/85 dark:text-slate-400">
            从左至右呈现产业链流向：算力底座 (L0) → 云设施 (L1) → 基础模型 (L2) → 工具平台 (L3) → 应用层 (L4) → 具身终端 (L5)
          </div>
        </div>
      </div>
    </div>
  )
}
