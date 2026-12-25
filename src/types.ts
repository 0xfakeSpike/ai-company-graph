export type LayerId = string

export type RegionId = string

export type BusinessModel =
  | '硬件/半导体'
  | '云与算力租赁'
  | '闭源模型'
  | '开源模型'
  | '开发平台/Infra'
  | 'AI 原生应用'
  | '具身智能/终端'

export type CompanyStage = '科技巨头' | '上市龙头' | '独角兽' | '成长期'

export type RelationType =
  | 'supplies'    // 芯片/算力/数据供应
  | 'hosts'       // 云托管 / 算力集群
  | 'invests'     // 战略投资
  | 'integrates'  // 模型/API 集成
  | 'competes'    // 直接竞争
  | 'ecosystem'   // 开源/生态协同

export interface EcosystemLayer {
  id: LayerId
  code: string
  name: string
  shortName: string
  nameEn: string
  tagline: string
  subNiches: string[]
  accent: string       // CSS hex for graph/dots
  badgeBg: string      // Tailwind dark+light safe badge classes
  borderColor: string  // Tailwind border highlight
  barColor: string     // Tailwind solid accent bar
}

export interface RegionMeta {
  id: RegionId
  label: string
  flag: string
}

export interface Company {
  id: string
  name: string
  nameZh?: string
  ticker?: string
  layer: LayerId
  subNiche: string
  region: RegionId
  country: string
  hq: string
  founded: number
  stage: CompanyStage
  model: BusinessModel
  website: string
  positioning: string       // 一句话生态位定义
  moat: string              // 核心护城河
  products: string[]        // 代表产品
  tags: string[]
  isOpenSource?: boolean
  monogram?: string         // Short 1-3 char emblem
  brandColor?: string       // Accent swatch for avatar
}

export interface CompanyRelation {
  id: string
  source: string
  target: string
  type: RelationType
  label: string
}

export interface RelationMeta {
  type: RelationType
  label: string
  color: string
  dashed?: boolean
}

export interface LayersPayload {
  layers: EcosystemLayer[]
  regions: RegionMeta[]
  relationMetas: Record<RelationType, RelationMeta>
}

export interface GraphDataset {
  layers: EcosystemLayer[]
  regions: RegionMeta[]
  relationMetas: Record<RelationType, RelationMeta>
  companies: Company[]
  relations: CompanyRelation[]
}
