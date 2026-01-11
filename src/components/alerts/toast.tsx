'use client'

import { CheckCircle, AlertCircle, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ToastType = 'success' | 'error' | 'info'

interface ToastProps {
  message: string
  type: ToastType
  onDismiss: () => void
}

const TOAST_STYLES = {
  success: 'border-green-500/50 bg-green-500/10 text-green-50',
  error: 'border-red-500/50 bg-red-500/10 text-red-50',
  info: 'border-blue-500/50 bg-blue-500/10 text-blue-50',
}

const TOAST_ICONS = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
}

export function Toast({ message, type, onDismiss }: ToastProps) {
  const Icon = TOAST_ICONS[type]

  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-lg border p-4 shadow-lg',
        'animate-slide-in',
        TOAST_STYLES[type]
      )}
      role="alert"
    >
      <Icon className="mt-0.5 size-5 shrink-0" />
      <div className="flex-1 text-sm">{message}</div>
      <button
        onClick={onDismiss}
        className="shrink-0 rounded hover:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
        aria-label="Dismiss"
      >
        <X className="size-4" />
      </button>
    </div>
  )
}

interface ToastContainerProps {
  toasts: Array<{ id: string; message: string; type: ToastType }>
  onDismiss: (id: string) => void
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onDismiss={() => onDismiss(toast.id)}
        />
      ))}
    </div>
  )
}
