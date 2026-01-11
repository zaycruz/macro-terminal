'use client'

import { useState } from 'react'
import { Search, X } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const REGIONS = [
  'Global',
  'US',
  'Europe',
  'Asia',
  'Middle East',
  'Africa',
  'Americas',
] as const

const CATEGORIES = [
  'All',
  'Politics',
  'Business',
  'Geopolitics',
  'Sanctions',
] as const

interface NewsFiltersProps {
  filters: {
    search?: string
    region?: string
    category?: string
  }
  onFilterChange: (filters: { search?: string; region?: string; category?: string }) => void
  onClearFilters: () => void
}

export function NewsFilters({ filters, onFilterChange, onClearFilters }: NewsFiltersProps) {
  const [searchValue, setSearchValue] = useState(filters.search || '')

  const handleSearchChange = (value: string) => {
    setSearchValue(value)
    onFilterChange({ ...filters, search: value || undefined })
  }

  const handleRemoveFilter = (filterKey: keyof typeof filters) => {
    if (filterKey === 'search') {
      setSearchValue('')
    }
    onFilterChange({ ...filters, [filterKey]: undefined })
  }

  const activeFilters = Object.entries(filters).filter(([_, value]) => value !== undefined)

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border/50 bg-[#0d0d0d] p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-start">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search articles..."
            value={searchValue}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full rounded-md border border-input bg-transparent px-9 py-2 text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-visible:outline-none"
          />
        </div>

        <div className="flex flex-1 gap-3 md:flex-row">
          <Select
            value={filters.region || 'Global'}
            onValueChange={(value) =>
              onFilterChange({
                ...filters,
                region: value === 'Global' ? undefined : value,
              })
            }
          >
            <SelectTrigger className="w-full md:w-[140px]">
              <SelectValue placeholder="Region" />
            </SelectTrigger>
            <SelectContent>
              {REGIONS.map((region) => (
                <SelectItem key={region} value={region}>
                  {region}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.category || 'All'}
            onValueChange={(value) =>
              onFilterChange({
                ...filters,
                category: value === 'All' ? undefined : value,
              })
            }
          >
            <SelectTrigger className="w-full md:w-[140px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {activeFilters.length > 0 && (
          <button
            onClick={onClearFilters}
            className="flex shrink-0 items-center gap-2 rounded-md border border-border/50 px-3 py-2 text-sm hover:bg-accent focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-visible:outline-none"
          >
            Clear All
          </button>
        )}
      </div>

      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {filters.search && (
            <Badge
              variant="secondary"
              className="gap-1"
              onClick={() => handleRemoveFilter('search')}
            >
              Search: "{filters.search}"
              <button
                onClick={() => handleRemoveFilter('search')}
                className="hover:text-destructive"
              >
                <X className="size-3" />
              </button>
            </Badge>
          )}

          {filters.region && (
            <Badge
              variant="secondary"
              className="gap-1"
              onClick={() => handleRemoveFilter('region')}
            >
              {filters.region}
              <button
                onClick={() => handleRemoveFilter('region')}
                className="hover:text-destructive"
              >
                <X className="size-3" />
              </button>
            </Badge>
          )}

          {filters.category && (
            <Badge
              variant="secondary"
              className="gap-1"
              onClick={() => handleRemoveFilter('category')}
            >
              {filters.category}
              <button
                onClick={() => handleRemoveFilter('category')}
                className="hover:text-destructive"
              >
                <X className="size-3" />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  )
}
