import type { Company } from '../types'
import { useGraphData } from '../context/DataContext'

interface CompanyAvatarProps {
  company: Company
  size?: 'sm' | 'md' | 'lg'
}

export function CompanyAvatar({ company, size = 'md' }: CompanyAvatarProps) {
  const { layerMap } = useGraphData()
  const layer = layerMap[company.layer]
  const bg = company.brandColor || layer?.accent || '#6366f1'
  const text = company.monogram || company.name.slice(0, 2).toUpperCase()

  const sizeClasses = {
    sm: 'h-7 w-7 text-[11px] rounded-lg',
    md: 'h-9 w-9 text-xs rounded-xl',
    lg: 'h-12 w-12 text-base rounded-2xl',
  }[size]

  return (
    <div
      className={`flex shrink-0 items-center justify-center font-bold tracking-tight text-white shadow-sm ring-1 ring-white/15 ${sizeClasses}`}
      style={{
        background: `linear-gradient(135deg, ${bg} 0%, ${bg}cc 100%)`,
      }}
      aria-hidden="true"
    >
      {text}
    </div>
  )
}
