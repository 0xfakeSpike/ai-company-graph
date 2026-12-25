import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react'
import type { Company, LayerId, RegionId } from './types'
import { useGraphData } from './context/DataContext'
import { Header, type ViewMode } from './components/Header'
import { FilterBar } from './components/FilterBar'
import { StackMatrixView } from './components/StackMatrixView'
import { GraphView } from './components/GraphView'
import { DirectoryView } from './components/DirectoryView'
import { CompanyDrawer } from './components/CompanyDrawer'
import { AddCompanyModal } from './components/AddCompanyModal'

const STORAGE_KEY = 'ai-company-graph:custom-companies:v1'

function loadCustomCompanies(): Company[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export default function App() {
  const {
    loading,
    error,
    reload,
    companies: baseCompanies,
    relations,
  } = useGraphData()

  const [view, setView] = useState<ViewMode>('stack')
  const [isDark, setIsDark] = useState(true)
  const [customCompanies, setCustomCompanies] = useState<Company[]>(loadCustomCompanies)
  const [search, setSearch] = useState('')
  const [selectedLayers, setSelectedLayers] = useState<LayerId[]>([])
  const [selectedRegions, setSelectedRegions] = useState<RegionId[]>([])
  const [openSourceOnly, setOpenSourceOnly] = useState(false)
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null)
  const [addOpen, setAddOpen] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    if (isDark) root.classList.add('dark')
    else root.classList.remove('dark')
  }, [isDark])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customCompanies))
    } catch {
      // Ignore storage quota errors
    }
  }, [customCompanies])

  const allCompanies = useMemo(() => {
    const baseIds = new Set(baseCompanies.map((c) => c.id))
    const uniqueCustom = customCompanies.filter((c) => !baseIds.has(c.id))
    return [...baseCompanies, ...uniqueCustom]
  }, [baseCompanies, customCompanies])

  const customIds = useMemo(
    () => new Set(customCompanies.map((c) => c.id)),
    [customCompanies]
  )

  const filteredCompanies = useMemo(() => {
    const q = search.trim().toLowerCase()
    return allCompanies.filter((company) => {
      if (selectedLayers.length > 0 && !selectedLayers.includes(company.layer)) {
        return false
      }
      if (selectedRegions.length > 0 && !selectedRegions.includes(company.region)) {
        return false
      }
      if (openSourceOnly && !company.isOpenSource) {
        return false
      }
      if (q) {
        const haystack = [
          company.name,
          company.nameZh ?? '',
          company.ticker ?? '',
          company.subNiche,
          company.country,
          company.positioning,
          company.moat,
          ...company.products,
          ...company.tags,
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [allCompanies, search, selectedLayers, selectedRegions, openSourceOnly])

  const selectedCompany = useMemo(
    () => allCompanies.find((c) => c.id === selectedCompanyId) ?? null,
    [allCompanies, selectedCompanyId]
  )

  const toggleLayer = (id: LayerId) => {
    setSelectedLayers((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const toggleRegion = (id: RegionId) => {
    setSelectedRegions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const resetFilters = () => {
    setSearch('')
    setSelectedLayers([])
    setSelectedRegions([])
    setOpenSourceOnly(false)
  }

  const handleAddCompany = (company: Company) => {
    setCustomCompanies((prev) => [...prev, company])
    setSelectedCompanyId(company.id)
  }

  const handleDeleteCustom = (id: string) => {
    setCustomCompanies((prev) => prev.filter((c) => c.id !== id))
    if (selectedCompanyId === id) setSelectedCompanyId(null)
  }

  const handleExportJson = () => {
    // Export directly in public/data/companies.json format so users can drop it back into the repo
    const blob = new Blob([JSON.stringify(allCompanies, null, 2) + '\n'], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'companies.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-600 dark:bg-[#090b10] dark:text-slate-300">
        <div className="flex items-center gap-2.5 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-violet-500" />
          <span>正在加载 public/data/*.json 生态数据…</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-[#090b10]">
        <div className="max-w-md rounded-2xl border border-rose-500/30 bg-white p-6 text-center shadow-lg dark:bg-[#10141d]">
          <AlertTriangle className="mx-auto h-8 w-8 text-rose-500" />
          <h2 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
            生态数据加载失败
          </h2>
          <p className="mt-2 break-words text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {error}
          </p>
          <p className="mt-2 text-[11px] text-slate-400">
            请检查 <code>public/data/</code> 下的 JSON 文件格式，或运行{' '}
            <code>npm run validate-data</code> 排查。
          </p>
          <button
            onClick={reload}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-violet-500 dark:hover:bg-violet-400"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>重试加载</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090b10] dark:text-slate-100">
      <Header
        view={view}
        onViewChange={setView}
        isDark={isDark}
        onToggleTheme={() => setIsDark((v) => !v)}
        onOpenAdd={() => setAddOpen(true)}
        onExportJson={handleExportJson}
        totalCompanies={allCompanies.length}
        totalRelations={relations.length}
      />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        selectedLayers={selectedLayers}
        onToggleLayer={toggleLayer}
        selectedRegions={selectedRegions}
        onToggleRegion={toggleRegion}
        openSourceOnly={openSourceOnly}
        onToggleOpenSource={() => setOpenSourceOnly((v) => !v)}
        onReset={resetFilters}
        filteredCount={filteredCompanies.length}
        totalCount={allCompanies.length}
      />

      <main className="pb-12">
        {view === 'stack' && (
          <StackMatrixView
            companies={filteredCompanies}
            relations={relations}
            selectedCompanyId={selectedCompanyId}
            onSelectCompany={(c) => setSelectedCompanyId(c.id)}
          />
        )}
        {view === 'graph' && (
          <GraphView
            companies={filteredCompanies}
            relations={relations}
            selectedCompanyId={selectedCompanyId}
            onSelectCompany={(c) => setSelectedCompanyId(c.id)}
          />
        )}
        {view === 'directory' && (
          <DirectoryView
            companies={filteredCompanies}
            selectedCompanyId={selectedCompanyId}
            onSelectCompany={(c) => setSelectedCompanyId(c.id)}
          />
        )}
      </main>

      <CompanyDrawer
        company={selectedCompany}
        allCompanies={allCompanies}
        relations={relations}
        onClose={() => setSelectedCompanyId(null)}
        onSelectCompany={(c) => setSelectedCompanyId(c.id)}
        isCustom={selectedCompany ? customIds.has(selectedCompany.id) : false}
        onDeleteCustom={handleDeleteCustom}
      />

      <AddCompanyModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={handleAddCompany}
      />
    </div>
  )
}
