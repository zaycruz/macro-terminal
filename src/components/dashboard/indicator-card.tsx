import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, Tooltip, TooltipProps } from 'recharts';
import { Indicator, EconomicData, HistoricalDataPoint, Trend } from '../../types/economic';

interface IndicatorCardProps {
  indicator: Indicator;
  data: EconomicData;
  historical: HistoricalDataPoint[];
}

function getTrendColor(trend: Trend): string {
  switch (trend) {
    case 'up':
      return '#00ff00';
    case 'down':
      return '#ff4444';
    case 'neutral':
      return '#888888';
  }
}

function getTrendIcon(trend: Trend) {
  switch (trend) {
    case 'up':
      return <TrendingUp className="w-4 h-4" />;
    case 'down':
      return <TrendingDown className="w-4 h-4" />;
    case 'neutral':
      return <Minus className="w-4 h-4" />;
  }
}

function formatValue(value: number): string {
  if (Math.abs(value) >= 1000000) {
    return (value / 1000000).toFixed(2) + 'M';
  }
  if (Math.abs(value) >= 1000) {
    return (value / 1000).toFixed(2) + 'K';
  }
  return value.toFixed(2);
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#2a2a2a] border border-[#444] rounded px-3 py-2 text-xs">
        <p className="text-gray-400 mb-1">{label}</p>
        <p className="text-white font-mono">{payload[0].value?.toFixed(2)}</p>
      </div>
    );
  }
  return null;
};

export function IndicatorCard({ indicator, data, historical }: IndicatorCardProps) {
  const trendColor = getTrendColor(data.trend);
  const trendIcon = getTrendIcon(data.trend);
  const sparklineData = historical.slice(-5).map(point => ({
    date: new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    value: point.value
  }));

  return (
    <div className="relative group bg-[#1a1a1a] rounded-lg p-4 border border-[#333] hover:border-[#00ff00] transition-all duration-200 cursor-pointer">
      <div className="absolute inset-0 bg-gradient-to-r from-[#00ff00]/0 via-[#00ff00]/5 to-[#00ff00]/0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg pointer-events-none" />
      
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-2">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">
            {indicator.description}
          </p>
          <div className="flex items-center gap-1" style={{ color: trendColor }}>
            {trendIcon}
          </div>
        </div>

        <div className="mb-3">
          <p className="text-3xl font-mono text-white font-bold mb-1">
            {formatValue(data.value)}
          </p>
          <p className="text-xs text-gray-500 uppercase tracking-wide">
            {data.unit}
          </p>
        </div>

        <div className="h-16 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparklineData}>
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ stroke: '#00ff00', strokeWidth: 1, strokeDasharray: '4 4' }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke={trendColor}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: trendColor }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="flex justify-between items-center mt-2 pt-2 border-t border-[#333]">
          <span className="text-[10px] text-gray-600">
            {indicator.frequency}
          </span>
          <span className="text-[10px] text-gray-600">
            {new Date(data.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>
    </div>
  );
}
