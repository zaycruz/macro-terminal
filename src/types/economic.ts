export type Trend = 'up' | 'down' | 'neutral';

export type Frequency = 'monthly' | 'quarterly' | 'daily';

export type IndicatorCategory = 'growth' | 'inflation' | 'employment' | 'monetary';

export interface EconomicData {
  id: string;
  name: string;
  value: number;
  unit: string;
  timestamp: string;
  trend: Trend;
}

export interface Indicator {
  series_id: string;
  description: string;
  frequency: Frequency;
  units: string;
  category: IndicatorCategory;
}

export interface HistoricalDataPoint {
  date: string;
  value: number;
}

export interface FREDResponse {
  realtime_start: string;
  realtime_end: string;
  observation_start: string;
  observation_end: string;
  units: string;
  output_type: number;
  file_type: string;
  order_by: string;
  sort_order: string;
  count: number;
  offset: number;
  limit: number;
  observations: FREDObservation[];
}

export interface FREDObservation {
  realtime_start: string;
  realtime_end: string;
  date: string;
  value: string;
}
