import axios, { AxiosError } from 'axios';
import type {
  EconomicData,
  FREDResponse,
  HistoricalDataPoint,
  Indicator,
  IndicatorCategory,
  Frequency,
  Trend,
} from '../../types/economic';

const FRED_BASE_URL = 'https://api.stlouisfed.org/fred/series/observations';
const CACHE_TTL_MS = 15 * 60 * 1000;

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const cache = new Map<string, CacheEntry<unknown>>();

const KEY_INDICATORS: Record<string, Indicator> = {
  GDPC1: {
    series_id: 'GDPC1',
    description: 'Real Gross Domestic Product',
    frequency: 'quarterly',
    units: 'Billions of Chained 2017 Dollars',
    category: 'growth',
  },
  CPIAUCSL: {
    series_id: 'CPIAUCSL',
    description: 'Consumer Price Index for All Urban Consumers',
    frequency: 'monthly',
    units: 'Index 1982-1984=100',
    category: 'inflation',
  },
  UNRATE: {
    series_id: 'UNRATE',
    description: 'Unemployment Rate',
    frequency: 'monthly',
    units: 'Percent',
    category: 'employment',
  },
  FEDFUNDS: {
    series_id: 'FEDFUNDS',
    description: 'Effective Federal Funds Rate',
    frequency: 'monthly',
    units: 'Percent',
    category: 'monetary',
  },
};

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;

  const isExpired = Date.now() - entry.timestamp > CACHE_TTL_MS;
  if (isExpired) {
    cache.delete(key);
    return null;
  }

  return entry.data as T;
}

function setCache<T>(key: string, data: T): void {
  cache.set(key, { data, timestamp: Date.now() });
}

function getApiKey(): string {
  const key = process.env.FRED_API_KEY;
  if (!key) {
    throw new Error('FRED_API_KEY environment variable is not set');
  }
  return key;
}

function handleApiError(error: unknown, seriesId: string): never {
  if (error instanceof AxiosError) {
    const status = error.response?.status;

    if (status === 404) {
      throw new Error(`FRED series '${seriesId}' not found`);
    }

    if (status === 429) {
      throw new Error('FRED API rate limit exceeded. Please try again later.');
    }

    if (status && status >= 500) {
      throw new Error(`FRED API server error (${status}). Please try again later.`);
    }

    throw new Error(`FRED API error: ${error.message}`);
  }

  throw error;
}

function calculateTrend(current: number, previous: number): Trend {
  const delta = current - previous;
  const threshold = Math.abs(previous) * 0.001;

  if (delta > threshold) return 'up';
  if (delta < -threshold) return 'down';
  return 'neutral';
}

export async function fetchSeries(seriesId: string): Promise<HistoricalDataPoint[]> {
  const cacheKey = `series:${seriesId}`;
  const cached = getCached<HistoricalDataPoint[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get<FREDResponse>(FRED_BASE_URL, {
      params: {
        series_id: seriesId,
        api_key: getApiKey(),
        file_type: 'json',
        sort_order: 'desc',
        limit: 100,
      },
    });

    const dataPoints: HistoricalDataPoint[] = response.data.observations
      .filter((obs) => obs.value !== '.')
      .map((obs) => ({
        date: obs.date,
        value: parseFloat(obs.value),
      }));

    setCache(cacheKey, dataPoints);
    return dataPoints;
  } catch (error) {
    handleApiError(error, seriesId);
  }
}

export async function fetchIndicators(): Promise<Indicator[]> {
  return Object.values(KEY_INDICATORS);
}

export async function getLatest(seriesId: string): Promise<EconomicData> {
  const cacheKey = `latest:${seriesId}`;
  const cached = getCached<EconomicData>(cacheKey);
  if (cached) return cached;

  const series = await fetchSeries(seriesId);

  if (series.length === 0) {
    throw new Error(`No data available for series '${seriesId}'`);
  }

  const latest = series[0];
  const previous = series[1];

  const indicator = KEY_INDICATORS[seriesId];
  const trend = previous ? calculateTrend(latest.value, previous.value) : 'neutral';

  const result: EconomicData = {
    id: seriesId,
    name: indicator?.description || seriesId,
    value: latest.value,
    unit: indicator?.units || '',
    timestamp: latest.date,
    trend,
  };

  setCache(cacheKey, result);
  return result;
}
