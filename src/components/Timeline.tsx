import React from 'react';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { CheckCircle, Clock, XCircle, AlertCircle, Circle, Zap, Send, Eye, Loader2 } from 'lucide-react';
import { PaymentState } from '@/types/payment';
import { formatDateTime } from '@/lib/time';

interface TimelineProps {
  steps: TimelineStep[];
  currentState: PaymentState;
  className?: string;
}

const stateIcons = {
  draft: Circle,
  quoted: Eye,
  confirmed: CheckCircle,
  broadcasting: Send,
  completed: Zap,
  failed: XCircle,
} as const;

const stateColors = {
  draft: 'text-neutral-400 dark:text-neutral-500',
  quoted: 'text-primary-500 dark:text-primary-400',
  confirmed: 'text-success-500 dark:text-success-400',
  broadcasting: 'text-warning-500 dark:text-warning-400',
  completed: 'text-success-600 dark:text-success-500',
  failed: 'text-error-500 dark:text-error-400',
} as const;

const stateBgColors = {
  draft: 'bg-neutral-100 dark:bg-neutral-800',
  quoted: 'bg-primary-100 dark:bg-primary-900/30',
  confirmed: 'bg-success-100 dark:bg-success-900/30',
  broadcasting: 'bg-warning-100 dark:bg-warning-900/30',
  completed: 'bg-success-100 dark:bg-success-900/30',
  failed: 'bg-error-100 dark:bg-error-900/30',
} as const;

const stateBorderColors = {
  draft: 'border-neutral-200 dark:border-neutral-700',
  quoted: 'border-primary-200 dark:border-primary-700',
  confirmed: 'border-success-200 dark:border-success-700',
  broadcasting: 'border-warning-200 dark:border-warning-700',
  completed: 'border-success-200 dark:border-success-700',
  failed: 'border-error-200 dark:border-error-700',
} as const;

export function Timeline({ steps, currentState, className }: TimelineProps) {
  const { t } = useTranslation();

  return (
    <div className={clsx('space-y-6', className)}>
      {steps.map((step, index) => {
        const Icon = stateIcons[step.state];
        const isLast = index === steps.length - 1;
        const isActive = step.state === 'broadcasting';
        
        return (
          <div key={step.id} className="flex items-start space-x-4">
            <div className="flex flex-col items-center">
              <div
                className={clsx(
                  'relative flex items-center justify-center w-12 h-12 rounded-2xl border-2 transition-all duration-300',
                  stateBgColors[step.state],
                  stateBorderColors[step.state],
                  isActive && 'animate-pulse shadow-glow'
                )}
              >
                {isActive ? (
                  <Loader2 className={clsx('w-5 h-5 animate-spin', stateColors[step.state])} />
                ) : (
                  <Icon className={clsx('w-5 h-5', stateColors[step.state])} />
                )}
                
                {/* Efecto de brillo para estados completados */}
                {(step.state === 'completed' || step.state === 'confirmed') && (
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
                )}
              </div>
              {!isLast && (
                <div className={clsx(
                  'w-1 h-12 mt-3 rounded-full transition-colors duration-300',
                  step.state === 'completed' || step.state === 'confirmed'
                    ? 'bg-gradient-to-b from-success-300 to-success-200 dark:from-success-600 dark:to-success-700'
                    : 'bg-neutral-200 dark:bg-neutral-700'
                )} />
              )}
            </div>
            <div className="flex-1 min-w-0 pb-8">
              <div className={clsx(
                'bg-gradient-to-r p-4 rounded-xl border transition-all duration-300 hover:shadow-medium',
                stateBgColors[step.state],
                stateBorderColors[step.state]
              )}>
                <div className="flex items-center justify-between mb-2">
                  <h4 className={clsx(
                    'text-base font-bold',
                    step.state === 'completed' || step.state === 'confirmed'
                      ? 'text-success-800 dark:text-success-200'
                      : step.state === 'failed'
                      ? 'text-error-800 dark:text-error-200'
                      : step.state === 'broadcasting'
                      ? 'text-warning-800 dark:text-warning-200'
                      : step.state === 'quoted'
                      ? 'text-primary-800 dark:text-primary-200'
                      : 'text-neutral-700 dark:text-neutral-300'
                  )}>
                    {t(`timeline.${step.state}`)}
                  </h4>
                  {step.timestamp && (
                    <time className="text-xs font-medium text-neutral-500 dark:text-neutral-400 bg-white/50 dark:bg-neutral-800/50 px-2 py-1 rounded-full">
                      {formatDateTime(step.timestamp)}
                    </time>
                  )}
                </div>
                {step.description && (
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {step.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}