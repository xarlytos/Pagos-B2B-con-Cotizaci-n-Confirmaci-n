import React, { useEffect, useState } from 'react';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { Clock, Route, TrendingUp, Zap, DollarSign } from 'lucide-react';
import { Quote } from '@/types/payment';
import { formatCurrency } from '@/lib/currency';
import { formatETA, formatCountdown, getSecondsUntilExpiry, isExpired } from '@/lib/time';

interface QuoteCardProps {
  quote: Quote;
  className?: string;
}

export function QuoteCard({ quote, className }: QuoteCardProps) {
  const { t } = useTranslation();
  const [secondsLeft, setSecondsLeft] = useState(getSecondsUntilExpiry(quote.expiresAt));
  const expired = isExpired(quote.expiresAt);

  useEffect(() => {
    if (expired) return;

    const interval = setInterval(() => {
      const remaining = getSecondsUntilExpiry(quote.expiresAt);
      setSecondsLeft(remaining);
      
      if (remaining <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    // Pause countdown when tab is not visible
    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearInterval(interval);
      } else {
        const remaining = getSecondsUntilExpiry(quote.expiresAt);
        setSecondsLeft(remaining);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [quote.expiresAt, expired]);

  return (
    <div
      className={clsx(
        'relative bg-gradient-to-br from-white via-white to-neutral-50/50 dark:from-neutral-800 dark:via-neutral-800 dark:to-neutral-900/50 rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 p-6 space-y-6 shadow-medium hover:shadow-strong transition-all duration-300 hover:scale-[1.02] overflow-hidden',
        expired && 'opacity-60 grayscale',
        className
      )}
    >
      {/* Fondo decorativo */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary-100/30 to-transparent dark:from-primary-900/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-success-100/30 to-transparent dark:from-success-900/20 rounded-full blur-2xl"></div>
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/50 dark:to-primary-800/50 rounded-xl">
              <TrendingUp className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
                Cotización
              </h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                Detalles del pago
              </p>
            </div>
          </div>
          <div
            className={clsx(
              'flex items-center px-3 py-1.5 rounded-full text-sm font-medium border',
              expired 
                ? 'bg-error-50 border-error-200 text-error-700 dark:bg-error-900/20 dark:border-error-800 dark:text-error-400' 
                : 'bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-900/20 dark:border-warning-800 dark:text-warning-400'
            )}
            aria-live="polite"
            aria-label={t('accessibility.countdown', { time: formatCountdown(secondsLeft) })}
          >
            <Clock className={clsx(
              'w-4 h-4 mr-2',
              !expired && 'animate-pulse'
            )} />
            {expired ? t('quote.expired') : `${formatCountdown(secondsLeft)}`}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-neutral-50 to-neutral-100/50 dark:from-neutral-800/50 dark:to-neutral-900/50 rounded-xl p-4 border border-neutral-200/50 dark:border-neutral-700/50">
            <div className="flex items-center space-x-2 mb-2">
              <DollarSign className="w-4 h-4 text-primary-600 dark:text-primary-400" />
              <dt className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
                {t('payment.amount')}
              </dt>
            </div>
            <dd className="text-xl font-bold text-neutral-900 dark:text-white">
              {formatCurrency(quote.amount, quote.currency)}
            </dd>
          </div>
          <div className="bg-gradient-to-br from-warning-50 to-warning-100/50 dark:from-warning-900/20 dark:to-warning-800/20 rounded-xl p-4 border border-warning-200/50 dark:border-warning-700/50">
            <div className="flex items-center space-x-2 mb-2">
              <Zap className="w-4 h-4 text-warning-600 dark:text-warning-400" />
              <dt className="text-sm font-medium text-warning-700 dark:text-warning-400">
                {t('quote.fee')}
              </dt>
            </div>
            <dd className="text-xl font-bold text-warning-800 dark:text-warning-300">
              {formatCurrency(quote.fee, quote.currency)}
            </dd>
          </div>
        </div>

        <div className="bg-gradient-to-r from-success-50 via-success-100/50 to-success-50 dark:from-success-900/20 dark:via-success-800/20 dark:to-success-900/20 rounded-xl p-4 border-2 border-success-200 dark:border-success-700/50 shadow-soft">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="flex items-center justify-center w-8 h-8 bg-success-200 dark:bg-success-800/50 rounded-full">
                <TrendingUp className="w-4 h-4 text-success-700 dark:text-success-400" />
              </div>
              <dt className="text-base font-bold text-success-800 dark:text-success-300">
                {t('quote.total')}
              </dt>
            </div>
            <dd className="text-2xl font-black text-success-900 dark:text-success-200">
              {formatCurrency(quote.total, quote.currency)}
            </dd>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center space-x-3 p-3 bg-neutral-50/50 dark:bg-neutral-800/30 rounded-lg border border-neutral-200/30 dark:border-neutral-700/30">
            <Clock className="w-5 h-5 text-primary-600 dark:text-primary-400 flex-shrink-0" />
            <div>
              <dt className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">
                {t('quote.eta')}
              </dt>
              <dd className="text-sm font-semibold text-neutral-900 dark:text-white">
                {formatETA(quote.etaSec)}
              </dd>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-3 bg-neutral-50/50 dark:bg-neutral-800/30 rounded-lg border border-neutral-200/30 dark:border-neutral-700/30">
            <Route className="w-5 h-5 text-primary-600 dark:text-primary-400 flex-shrink-0" />
            <div>
              <dt className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">
                {t('quote.route')}
              </dt>
              <dd className="text-sm font-semibold text-neutral-900 dark:text-white">
                {quote.route}
              </dd>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}