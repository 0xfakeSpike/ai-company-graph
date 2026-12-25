import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const DATA_DIR = resolve(process.cwd(), 'public/data')

function readJson(filename) {
  const path = resolve(DATA_DIR, filename)
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (err) {
    console.error(`❌ 无法读取或解析 public/data/${filename}: ${err.message}`)
    process.exit(1)
  }
}

const errors = []
const warnings = []

const layersPayload = readJson('layers.json')
const companies = readJson('companies.json')
const relations = readJson('relations.json')

const { layers, regions, relationMetas } = layersPayload ?? {}

if (!Array.isArray(layers) || layers.length === 0) {
  errors.push('layers.json: `layers` 必须是非空数组')
}
if (!Array.isArray(regions) || regions.length === 0) {
  errors.push('layers.json: `regions` 必须是非空数组')
}
if (!relationMetas || typeof relationMetas !== 'object') {
  errors.push('layers.json: `relationMetas` 必须是对象')
}
if (!Array.isArray(companies)) {
  errors.push('companies.json: 根节点必须是数组')
}
if (!Array.isArray(relations)) {
  errors.push('relations.json: 根节点必须是数组')
}

const layerIds = new Set()
const layerSubNiches = new Map()
for (const layer of layers ?? []) {
  if (!layer.id || !layer.name) {
    errors.push(`layers.json: 存在缺少 id 或 name 的层级: ${JSON.stringify(layer)}`)
    continue
  }
  if (layerIds.has(layer.id)) {
    errors.push(`layers.json: 重复的层级 id "${layer.id}"`)
  }
  layerIds.add(layer.id)
  layerSubNiches.set(layer.id, new Set(layer.subNiches ?? []))
}

const regionIds = new Set((regions ?? []).map((r) => r.id))
const relationTypes = new Set(Object.keys(relationMetas ?? {}))

const companyIds = new Set()
const requiredCompanyFields = [
  'id',
  'name',
  'layer',
  'subNiche',
  'region',
  'country',
  'hq',
  'founded',
  'stage',
  'model',
  'website',
  'positioning',
  'moat',
  'products',
  'tags',
]

const layerCounts = {}
const regionCounts = {}

for (let i = 0; i < (companies ?? []).length; i++) {
  const c = companies[i]
  const label = c?.id || `#${i}`

  for (const field of requiredCompanyFields) {
    if (c[field] === undefined || c[field] === null || c[field] === '') {
      errors.push(`companies.json [${label}]: 缺少必填字段 "${field}"`)
    }
  }

  if (c.id) {
    if (companyIds.has(c.id)) {
      errors.push(`companies.json: 重复的公司 id "${c.id}"`)
    }
    companyIds.add(c.id)
  }

  if (c.layer && !layerIds.has(c.layer)) {
    errors.push(`companies.json [${label}]: 无效的 layer "${c.layer}"`)
  } else if (c.layer) {
    layerCounts[c.layer] = (layerCounts[c.layer] ?? 0) + 1
    const niches = layerSubNiches.get(c.layer)
    if (niches && niches.size > 0 && c.subNiche && !niches.has(c.subNiche)) {
      warnings.push(
        `companies.json [${label}]: subNiche "${c.subNiche}" 未在 layers.json 的 ${c.layer}.subNiches 中预设（UI 仍会自动分组展示）`
      )
    }
  }

  if (c.region && !regionIds.has(c.region)) {
    errors.push(`companies.json [${label}]: 无效的 region "${c.region}"`)
  } else if (c.region) {
    regionCounts[c.region] = (regionCounts[c.region] ?? 0) + 1
  }

  if (c.products && !Array.isArray(c.products)) {
    errors.push(`companies.json [${label}]: products 必须是数组`)
  }
  if (c.tags && !Array.isArray(c.tags)) {
    errors.push(`companies.json [${label}]: tags 必须是数组`)
  }
}

const relationIds = new Set()
for (let i = 0; i < (relations ?? []).length; i++) {
  const r = relations[i]
  const label = r?.id || `#${i}`

  if (!r.id || !r.source || !r.target || !r.type || !r.label) {
    errors.push(`relations.json [${label}]: 缺少必填字段 (id/source/target/type/label)`)
    continue
  }
  if (relationIds.has(r.id)) {
    errors.push(`relations.json: 重复的关系 id "${r.id}"`)
  }
  relationIds.add(r.id)

  if (!companyIds.has(r.source)) {
    errors.push(`relations.json [${label}]: source "${r.source}" 在 companies.json 中不存在`)
  }
  if (!companyIds.has(r.target)) {
    errors.push(`relations.json [${label}]: target "${r.target}" 在 companies.json 中不存在`)
  }
  if (!relationTypes.has(r.type)) {
    errors.push(`relations.json [${label}]: type "${r.type}" 未在 layers.json 的 relationMetas 中定义`)
  }
}

if (warnings.length > 0) {
  console.warn('\n⚠️ 提示：')
  for (const w of warnings) console.warn(`  - ${w}`)
}

if (errors.length > 0) {
  console.error(`\n❌ 数据校验失败（共 ${errors.length} 个错误）：`)
  for (const e of errors) console.error(`  - ${e}`)
  process.exit(1)
}

console.log('\n✅ public/data 校验通过！')
console.log(`   - 层级数量: ${layers.length}`)
console.log(`   - 公司总数: ${companies.length}`)
console.log(`   - 关系总数: ${relations.length}`)
console.log('   - 按层级分布:', Object.entries(layerCounts).sort().map(([k, v]) => `${k}=${v}`).join(', '))
console.log('   - 按区域分布:', Object.entries(regionCounts).sort().map(([k, v]) => `${k}=${v}`).join(', '))
