'use client';

import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { HistoricalDataPoint } from '../../types/economic';

interface LineChartProps {
  data: HistoricalDataPoint[];
  lineColor?: string;
  showGrid?: boolean;
  height?: number;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();
  return `${month}/${day}/${year}`;
}

function formatValue(value: number): string {
  return value.toFixed(2);
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; payload: HistoricalDataPoint }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const dataPoint = payload[0].payload;

  return (
    <div className="bg-gray-900 border border-gray-700 px-3 py-2 rounded shadow-lg">
      <p className="text-gray-400 text-xs font-mono">
        {formatDate(dataPoint.date)}
      </p>
      <p className="text-white font-mono font-medium">
        {formatValue(dataPoint.value)}
      </p>
    </div>
  );
}

export function LineChart({
  data,
  lineColor = '#ff6600',
  showGrid = true,
  height = 300,
}: LineChartProps) {
  const sortedData = [...data].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const ticks =
    sortedData.length > 1
      ? [sortedData[0].date, sortedData[sortedData.length - 1].date]
      : sortedData.map((d) => d.date);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsLineChart
        data={sortedData}
        margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
      >
        {showGrid && (
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255, 255, 255, 0.2)"
            vertical={false}
          />
        )}
        <XAxis
          dataKey="date"
          tickFormatter={formatDate}
          ticks={ticks}
          tick={{ fill: '#9ca3af', fontSize: 11, fontFamily: 'monospace' }}
          axisLine={{ stroke: 'rgba(255, 255, 255, 0.2)' }}
          tickLine={false}
        />
        <YAxis
          tickFormatter={formatValue}
          tick={{ fill: '#9ca3af', fontSize: 11, fontFamily: 'monospace' }}
          axisLine={false}
          tickLine={false}
          width={60}
        />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="value"
          stroke={lineColor}
          strokeWidth={2}
          dot={false}
          activeDot={{
            r: 5,
            fill: lineColor,
            stroke: '#fff',
            strokeWidth: 2,
          }}
          animationDuration={750}
          animationEasing="ease-in-out"
        />
      </RechartsLineChart>
    </ResponsiveContainer>
  );
}
