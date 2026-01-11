'use client';

import { useEffect, useState } from 'react';
import { Clock, RefreshCw } from 'lucide-react';

interface TerminalHeaderProps {
  lastUpdated?: Date;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);

  if (diffSec < 10) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  if (diffMin < 60) return `${diffMin} min ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  return date.toLocaleDateString();
}

export function TerminalHeader({ lastUpdated }: TerminalHeaderProps) {
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header
      className="h-12 px-4 flex items-center justify-between"
      style={{ backgroundColor: '#ff6600' }}
    >
      <div className="flex items-center gap-3">
        <h1 className="text-white font-bold text-lg tracking-wide">
          MACRO TERMINAL
        </h1>
      </div>

      <div className="flex items-center gap-6 text-white">
        {lastUpdated && (
          <div className="flex items-center gap-2 text-sm opacity-90">
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="font-mono text-xs">
              {formatRelativeTime(lastUpdated)}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span className="font-mono text-sm font-medium">
            {formatTime(currentTime)}
          </span>
        </div>
      </div>
    </header>
  );
}
