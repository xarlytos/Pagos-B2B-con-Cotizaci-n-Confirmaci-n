import React from 'react';
import { clsx } from 'clsx';
import { CheckCircle, Clock, AlertCircle, FileText, Radio } from 'lucide-react';
import { PaymentState } from '@/types/payment';

interface StatusPillProps {
  state: PaymentState;
  className?: string;
}

const stateStyles: Record<PaymentState, string> = {
  draft: 'bg-gradient-to-r from-neutral-100 to-neutral-200 text-neutral-800 border-neutral-300 dark:from-neutral-800 dark:to-neutral-700 dark:text-neutral-200 dark:border-neutral-600',
  quoted: 'bg-gradient-to-r from-primary-100 to-primary-200 text-primary-800 border-primary-300 dark:from-primary-900/50 dark:to-primary-800/50 dark:text-primary-200 dark:border-primary-600',
  broadcasting: 'bg-gradient-to-r from-warning-100 to-warning-200 text-warning-800 border-warning-300 dark:from-warning-900/50 dark:to-warning-800/50 dark:text-warning-200 dark:border-warning-600',
  confirmed: 'bg-gradient-to-r from-success-100 to-success-200 text-success-800 border-success-300 dark:from-success-900/50 dark:to-success-800/50 dark:text-success-200 dark:border-success-600',
  failed: 'bg-gradient-to-r from-error-100 to-error-200 text-error-800 border-error-300 dark:from-error-900/50 dark:to-error-800/50 dark:text-error-200 dark:border-error-600',
};

const stateIcons: Record<PaymentState, React.ReactNode> = {
  draft: <FileText className="w-3 h-3" />,
  quoted: <Clock className="w-3 h-3" />,
  broadcasting: <Radio className="w-3 h-3 animate-pulse" />,
  confirmed: <CheckCircle className="w-3 h-3" />,
  failed: <AlertCircle className="w-3 h-3" />,
};

const stateLabels: Record<PaymentState, string> = {
  draft: 'Borrador',
  quoted: 'Cotizado',
  broadcasting: 'Enviando',
  confirmed: 'Confirmado',
  failed: 'Fallido',
};

export function StatusPill({ state, className }: StatusPillProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border shadow-soft transition-all duration-200 hover:scale-105 hover:shadow-medium',
        stateStyles[state],
        state === 'broadcasting' && 'animate-pulse',
        className
      )}
    >
      <span className="flex-shrink-0">
        {stateIcons[state]}
      </span>
      <span className="tracking-wide">
        {stateLabels[state]}
      </span>
      {state === 'confirmed' && (
        <div className="w-1 h-1 bg-success-500 rounded-full animate-bounce-subtle ml-1"></div>
      )}
    </span>
  );
}