import React, { useState } from 'react';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { X, AlertTriangle } from 'lucide-react';
import { Quote } from '@/types/payment';
import { formatCurrency } from '@/lib/currency';
import { isExpired } from '@/lib/time';

interface ConfirmSheetProps {
  quote: Quote;
  to: string;
  memo?: string;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

export function ConfirmSheet({
  quote,
  to,
  memo,
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}: ConfirmSheetProps) {
  const { t } = useTranslation();
  const [accepted, setAccepted] = useState(false);
  const expired = isExpired(quote.expiresAt);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!expired && accepted) {
      onConfirm();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-end justify-center px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} />

        <div className="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div className="absolute top-0 right-0 pt-4 pr-4">
            <button
              type="button"
              className="bg-white dark:bg-gray-800 rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              onClick={onClose}
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="sm:flex sm:items-start">
            <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
              <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">
                {t('payment.confirmPayment')}
              </h3>

              {expired && (
                <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                  <div className="flex">
                    <AlertTriangle className="h-5 w-5 text-red-400" />
                    <div className="ml-3">
                      <p className="text-sm text-red-800 dark:text-red-200">
                        {t('errors.quoteExpired')}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-4 space-y-4">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <dl className="space-y-2">
                    <div className="flex justify-between">
                      <dt className="text-sm text-gray-600 dark:text-gray-400">
                        {t('payment.amount')}
                      </dt>
                      <dd className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatCurrency(quote.amount, quote.currency)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-sm text-gray-600 dark:text-gray-400">
                        {t('quote.fee')}
                      </dt>
                      <dd className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatCurrency(quote.fee, quote.currency)}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-gray-200 dark:border-gray-600 pt-2">
                      <dt className="text-base font-medium text-gray-900 dark:text-white">
                        {t('quote.total')}
                      </dt>
                      <dd className="text-base font-bold text-gray-900 dark:text-white">
                        {formatCurrency(quote.total, quote.currency)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <dt className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t('payment.address')}
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white font-mono break-all">
                    {to}
                  </dd>
                </div>

                {memo && (
                  <div>
                    <dt className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {t('payment.memo')}
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 dark:text-white">
                      {memo}
                    </dd>
                  </div>
                )}

                <div className="flex items-start">
                  <input
                    id="accept-terms"
                    type="checkbox"
                    checked={accepted}
                    onChange={(e) => setAccepted(e.target.checked)}
                    className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    disabled={expired}
                  />
                  <label htmlFor="accept-terms" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                    I accept the terms and conditions and confirm this payment
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!accepted || expired || isLoading}
              className={clsx(
                'w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm',
                (!accepted || expired || isLoading)
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
              )}
            >
              {isLoading ? 'Processing...' : t('payment.confirm')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:w-auto sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300"
            >
              {t('payment.cancel')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}