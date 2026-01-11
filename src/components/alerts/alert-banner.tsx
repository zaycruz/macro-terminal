import React, { useEffect, useRef } from 'react';
import { AlertCircle, AlertTriangle, X } from 'lucide-react';

export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface Alert {
  id: string;
  message: string;
  severity: AlertSeverity;
}

interface AlertBannerProps {
  alerts: Alert[];
  onDismiss: (id: string) => void;
  onClearAll: () => void;
}

function getSeverityColor(severity: AlertSeverity): string {
  switch (severity) {
    case 'info':
      return '#ffcc00';
    case 'warning':
      return '#ff9900';
    case 'critical':
      return '#ff4444';
  }
}

function getSeverityIcon(severity: AlertSeverity) {
  switch (severity) {
    case 'info':
      return <AlertCircle className="w-4 h-4" />;
    case 'warning':
      return <AlertTriangle className="w-4 h-4" />;
    case 'critical':
      return <AlertCircle className="w-4 h-4" />;
  }
}

function AlertItem({ alert, onDismiss, autoDismiss }: { alert: Alert; onDismiss: (id: string) => void; autoDismiss?: boolean }) {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (autoDismiss && alert.severity === 'critical') {
      timeoutRef.current = setTimeout(() => {
        onDismiss(alert.id);
      }, 30000);

      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }
  }, [alert.id, alert.severity, autoDismiss, onDismiss]);

  const severityColor = getSeverityColor(alert.severity);

  return (
    <div
      className="relative flex items-start gap-3 bg-[#1a1a1a] border-l-4 animate-slide-in"
      style={{ borderColor: severityColor }}
    >
      <div className="flex-shrink-0 mt-0.5" style={{ color: severityColor }}>
        {getSeverityIcon(alert.severity)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-white">{alert.message}</p>
      </div>
      <button
        onClick={() => onDismiss(alert.id)}
        className="flex-shrink-0 p-1 hover:bg-[#333] rounded transition-colors"
        aria-label="Dismiss alert"
      >
        <X className="w-4 h-4 text-gray-500 hover:text-white" />
      </button>
    </div>
  );
}

export function AlertBanner({ alerts, onDismiss, onClearAll }: AlertBannerProps) {
  if (alerts.length === 0) {
    return null;
  }

  const visibleAlerts = alerts.slice(0, 5);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 p-4 bg-black/80 backdrop-blur-sm border-b border-[#333]">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            Alerts ({alerts.length})
          </h2>
          {alerts.length > 1 && (
            <button
              onClick={onClearAll}
              className="text-xs text-gray-500 hover:text-white transition-colors"
            >
              Clear All
            </button>
          )}
        </div>

        <div className="space-y-2">
          {visibleAlerts.map((alert) => (
            <AlertItem
              key={alert.id}
              alert={alert}
              onDismiss={onDismiss}
              autoDismiss
            />
          ))}
        </div>

        {alerts.length > 5 && (
          <div className="mt-2 text-xs text-gray-600 text-center">
            +{alerts.length - 5} more alerts
          </div>
        )}
      </div>
    </div>
  );
}
