import { Indicator, IndicatorCategory, EconomicData, HistoricalDataPoint } from '@/types/economic'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface IndicatorsGridProps {
  indicators?: Indicator[]
  dataMap?: Record<string, EconomicData>
  historicalMap?: Record<string, HistoricalDataPoint[]>
  loading?: boolean
}

const CATEGORY_TITLES: Record<IndicatorCategory, string> = {
  growth: 'Growth',
  inflation: 'Inflation',
  employment: 'Employment',
  monetary: 'Monetary',
}

const CATEGORY_DESCRIPTIONS: Record<IndicatorCategory, string> = {
  growth: 'GDP, Industrial Production',
  inflation: 'CPI, PPI',
  employment: 'Unemployment, Job Openings',
  monetary: 'Fed Funds Rate, M2 Money Supply',
}

function SkeletonCard() {
  return (
    <div className="h-32 animate-pulse rounded-xl border bg-card/50" />
  )
}

export function IndicatorsGrid({
  indicators = [],
  dataMap = {},
  historicalMap = {},
  loading = false,
}: IndicatorsGridProps) {
  const groupedIndicators = indicators.reduce((acc, indicator) => {
    const category = indicator.category
    if (!acc[category]) {
      acc[category] = []
    }
    acc[category].push(indicator)
    return acc
  }, {} as Record<IndicatorCategory, Indicator[]>)

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  if (indicators.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground">
        No indicators available
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {(Object.keys(CATEGORY_TITLES) as IndicatorCategory[]).map(
        (category) => {
          const categoryIndicators = groupedIndicators[category]

          if (!categoryIndicators || categoryIndicators.length === 0) {
            return null
          }

          return (
            <div key={category} className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{CATEGORY_TITLES[category]}</Badge>
                <span className="text-sm text-muted-foreground">
                  {CATEGORY_DESCRIPTIONS[category]}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {categoryIndicators.map((indicator) => {
                  const data = dataMap[indicator.series_id]
                  const historical = historicalMap[indicator.series_id]

                  return (
                    <Card
                      key={indicator.series_id}
                      className="hover:bg-card/80 transition-colors"
                    >
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">
                          {indicator.description}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {data ? (
                          <>
                            <div className="flex items-baseline justify-between">
                              <span className="text-2xl font-semibold">
                                {data.value}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {data.unit}
                              </span>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {data.timestamp}
                            </div>
                          </>
                        ) : (
                          <div className="text-sm text-muted-foreground">
                            No data available
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          )
        }
      )}
    </div>
  )
}
