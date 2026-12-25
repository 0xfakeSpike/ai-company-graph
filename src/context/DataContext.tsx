import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type {
  Company,
  CompanyRelation,
  EcosystemLayer,
  LayersPayload,
  RegionMeta,
  RelationMeta,
  RelationType,
} from '../types'

interface DataContextValue {
  loading: boolean
  error: string | null
  reload: () => void
  layers: EcosystemLayer[]
  layerMap: Record<string, EcosystemLayer>
  regions: RegionMeta[]
  regionMap: Record<string, RegionMeta>
  relationMetas: Record<RelationType, RelationMeta>
  companies: Company[]
  relations: CompanyRelation[]
}

const DataContext = createContext<DataContextValue | null>(null)

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: 'no-cache' })
  if (!res.ok) {
    throw new Error(`加载 ${url} 失败 (HTTP ${res.status})`)
  }
  try {
    return (await res.json()) as T
  } catch (err) {
    throw new Error(
      `解析 ${url} JSON 格式失败：${err instanceof Error ? err.message : String(err)}`
    )
  }
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [layersPayload, setLayersPayload] = useState<LayersPayload | null>(null)
  const [companies, setCompanies] = useState<Company[]>([])
  const [relations, setRelations] = useState<CompanyRelation[]>([])

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const base = `${import.meta.env.BASE_URL}data`
      const [layersRes, companiesRes, relationsRes] = await Promise.all([
        fetchJson<LayersPayload>(`${base}/layers.json`),
        fetchJson<Company[]>(`${base}/companies.json`),
        fetchJson<CompanyRelation[]>(`${base}/relations.json`),
      ])
      setLayersPayload(layersRes)
      setCompanies(companiesRes)
      setRelations(relationsRes)
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知数据加载错误')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const value = useMemo<DataContextValue>(() => {
    const layers = layersPayload?.layers ?? []
    const regions = layersPayload?.regions ?? []
    const relationMetas =
      layersPayload?.relationMetas ?? ({} as Record<RelationType, RelationMeta>)

    const layerMap: Record<string, EcosystemLayer> = {}
    for (const layer of layers) layerMap[layer.id] = layer

    const regionMap: Record<string, RegionMeta> = {}
    for (const region of regions) regionMap[region.id] = region

    return {
      loading,
      error,
      reload: loadData,
      layers,
      layerMap,
      regions,
      regionMap,
      relationMetas,
      companies,
      relations,
    }
  }, [loading, error, loadData, layersPayload, companies, relations])

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useGraphData(): DataContextValue {
  const ctx = useContext(DataContext)
  if (!ctx) {
    throw new Error('useGraphData 必须在 DataProvider 内部使用')
  }
  return ctx
}
