'use client';

import { useEffect, useState, useCallback } from 'react';
import { TerminalHeader } from '@/components/dashboard/terminal-header';
import { IndicatorsGrid } from '@/components/dashboard/indicators-grid';
import { AlertBanner, Alert } from '@/components/alerts/alert-banner';
import { NewsFeed } from '@/components/news/news-feed';
import { ToastProvider, useToast } from '@/components/alerts';
import { fetchIndicators, getLatest, fetchSeries } from '@/lib/api/fred';
import { fetchNews } from '@/lib/api/news';
import { useRefresh } from '@/lib/hooks/use-refresh';
import type { Indicator, EconomicData, HistoricalDataPoint } from '@/types/economic';
import type { NewsArticle, NewsCategory, NewsRegion } from '@/types/news';

interface NewsFilters {
  search?: string;
  region?: NewsRegion;
  category?: NewsCategory;
}

function DashboardContent() {
  const { toast } = useToast();
  const { refresh, lastUpdated } = useRefresh({ refreshInterval: 5 * 60 * 1000 });

  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [dataMap, setDataMap] = useState<Record<string, EconomicData>>({});
  const [historicalMap, setHistoricalMap] = useState<Record<string, HistoricalDataPoint[]>>({});
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [newsFilters, setNewsFilters] = useState<NewsFilters>({});
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const [indicatorsLoading, setIndicatorsLoading] = useState(true);
  const [newsLoading, setNewsLoading] = useState(true);

  const checkForAlerts = useCallback((newDataMap: Record<string, EconomicData>, prevDataMap: Record<string, EconomicData>) => {
    const newAlerts: Alert[] = [];

    for (const [seriesId, data] of Object.entries(newDataMap)) {
      const prev = prevDataMap[seriesId];
      if (!prev || !data.value || !prev.value) continue;

      const changePercent = Math.abs((data.value - prev.value) / prev.value) * 100;

      if (changePercent > 5) {
        newAlerts.push({
          id: `${seriesId}-${Date.now()}`,
          message: `${data.name}: ${data.trend === 'up' ? '↑' : '↓'} ${changePercent.toFixed(1)}% change detected`,
          severity: changePercent > 10 ? 'critical' : 'warning',
        });
      }
    }

    if (newAlerts.length > 0) {
      setAlerts((prev) => [...newAlerts, ...prev].slice(0, 10));
    }
  }, []);

  const loadIndicators = useCallback(async () => {
    setIndicatorsLoading(true);
    try {
      const indicatorList = await fetchIndicators();
      setIndicators(indicatorList);

      const prevDataMap = { ...dataMap };
      const newDataMap: Record<string, EconomicData> = {};
      const newHistoricalMap: Record<string, HistoricalDataPoint[]> = {};

      await Promise.all(
        indicatorList.map(async (indicator) => {
          try {
            const [latest, historical] = await Promise.all([
              getLatest(indicator.series_id),
              fetchSeries(indicator.series_id),
            ]);
            newDataMap[indicator.series_id] = latest;
            newHistoricalMap[indicator.series_id] = historical;
          } catch (err) {
            console.error(`Failed to fetch ${indicator.series_id}:`, err);
          }
        })
      );

      setDataMap(newDataMap);
      setHistoricalMap(newHistoricalMap);
      checkForAlerts(newDataMap, prevDataMap);
    } catch (err) {
      console.error('Failed to load indicators:', err);
      toast('Failed to load economic indicators', 'error');
    } finally {
      setIndicatorsLoading(false);
    }
  }, [checkForAlerts, toast]);

  const loadNews = useCallback(async () => {
    setNewsLoading(true);
    try {
      const newsArticles = await fetchNews({
        category: newsFilters.category,
        keywords: newsFilters.search,
        region: newsFilters.region,
      });
      setArticles(newsArticles);
    } catch (err) {
      console.error('Failed to load news:', err);
      toast('Failed to load news articles', 'error');
    } finally {
      setNewsLoading(false);
    }
  }, [newsFilters, toast]);

  const handleRefreshNews = useCallback(() => {
    loadNews();
  }, [loadNews]);

  const handleDismissAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== id));
  }, []);

  const handleClearAllAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  useEffect(() => {
    loadIndicators();
  }, [refresh]);

  useEffect(() => {
    loadNews();
  }, [newsFilters, refresh]);

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0a0a' }}>
      <AlertBanner
        alerts={alerts}
        onDismiss={handleDismissAlert}
        onClearAll={handleClearAllAlerts}
      />

      <TerminalHeader lastUpdated={lastUpdated ? new Date(lastUpdated) : undefined} />

      <main className="p-4 lg:p-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="w-full lg:w-[65%]">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-white">Economic Indicators</h2>
              <p className="text-xs text-gray-500 font-mono">FRED Data • Auto-refresh 5m</p>
            </div>
            <IndicatorsGrid
              indicators={indicators}
              dataMap={dataMap}
              historicalMap={historicalMap}
              loading={indicatorsLoading}
            />
          </div>

          <div className="w-full lg:w-[35%]">
            <NewsFeed
              articles={articles}
              loading={newsLoading}
              onRefresh={handleRefreshNews}
            />
          </div>
        </div>
      </main>

      <footer className="px-6 py-4 border-t border-gray-800">
        <div className="flex items-center justify-between text-xs text-gray-600">
          <span className="font-mono">MACRO TERMINAL v1.0</span>
          <span className="font-mono">
            Data: FRED, NewsAPI • Refresh: 5min
          </span>
        </div>
      </footer>
    </div>
  );
}

export default function Home() {
  return (
    <ToastProvider>
      <DashboardContent />
    </ToastProvider>
  );
}
