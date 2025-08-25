import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { usePayment } from '../hooks/usePayment';
import { CopyButton } from '@/components/CopyButton';
import { PrintButton } from '@/components/PrintButton';
import { StatusPill } from '@/components/StatusPill';
import { Skeleton, SkeletonText } from '@/components/Skeleton';
import { formatCurrency } from '@/lib/currency';

export function ReceiptPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();

  const {
    data: payment,
    isLoading,
    error,
  } = usePayment(id!);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="print:hidden mb-8">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>

        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="px-6 py-8">
            <div className="space-y-6">
              <Skeleton className="h-8 w-48" />
              <div className="grid grid-cols-2 gap-6">
                <SkeletonText lines={4} />
                <SkeletonText lines={4} />
              </div>
              <SkeletonText lines={6} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !payment) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-4">
          <p className="text-sm text-red-800 dark:text-red-200">
            Failed to load payment receipt. Please try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Navigation - Hidden when printing */}
      <div className="print:hidden mb-8">
        <Link
          to={`/payments/${id}/track`}
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Tracking
        </Link>
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {t('receipt.title')}
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Payment receipt for transaction {id}
            </p>
          </div>
          
          <div className="flex gap-4 print:hidden">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-3 px-6 py-3 border-2 border-neutral-300 dark:border-neutral-600 text-neutral-700 dark:text-neutral-300 font-semibold rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-neutral-900 shadow-soft hover:shadow-medium transition-all duration-200"
              aria-describedby="print-help"
            >
              <ArrowLeft className="w-5 h-5" />
              {t('receipt.print')}
            </button>
            <div id="print-help" className="sr-only">
              Print this receipt for your records
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Content */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden print:shadow-none print:rounded-none">
        <div className="px-6 py-8 print:px-0 print:py-0">
          {/* Header */}
          <div className="border-b border-gray-200 pb-6 mb-6 print:border-black">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Payment Receipt</h2>
                <p className="text-gray-600">
                  {format(new Date(payment.createdAt), 'MMMM d, yyyy')}
                </p>
              </div>
              <StatusPill state={payment.state} />
            </div>
          </div>

          {/* Payment Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Information</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    {t('receipt.paymentId')}
                  </dt>
                  <dd className="mt-1 flex items-center space-x-2">
                    <span className="text-sm font-mono text-gray-900">{payment.id}</span>
                    <CopyButton text={payment.id} size="sm" className="print:hidden" />
                  </dd>
                </div>
                
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    {t('receipt.date')}
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {format(new Date(payment.createdAt), 'MMM d, yyyy HH:mm:ss')}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Network
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {t(`networks.${payment.network}`)}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Priority
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {t(`priorities.${payment.priority}`)}
                  </dd>
                </div>
              </dl>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Recipient Details</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    {t('receipt.recipient')}
                  </dt>
                  <dd className="mt-1 flex items-center space-x-2">
                    <span className="text-sm font-mono text-gray-900 break-all">{payment.to}</span>
                    <CopyButton text={payment.to} size="sm" className="print:hidden flex-shrink-0" />
                  </dd>
                </div>

                {payment.memo && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Memo
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payment.memo}
                    </dd>
                  </div>
                )}

                {payment.txHash && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      {t('receipt.transactionHash')}
                    </dt>
                    <dd className="mt-1 flex items-center space-x-2">
                      <span className="text-sm font-mono text-gray-900 break-all">{payment.txHash}</span>
                      <CopyButton text={payment.txHash} size="sm" className="print:hidden flex-shrink-0" />
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>

          {/* Amount Breakdown */}
          <div className="border-t border-gray-200 pt-6 print:border-black">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {t('receipt.breakdown')}
            </h3>
            
            <div className="bg-gray-50 rounded-lg p-4 print:bg-gray-100">
              <dl className="space-y-3">
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-600">Amount</dt>
                  <dd className="text-sm font-medium text-gray-900">
                    {formatCurrency(payment.amount, payment.currency)}
                  </dd>
                </div>
                
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-600">Network Fee</dt>
                  <dd className="text-sm font-medium text-gray-900">
                    {formatCurrency(payment.fee, payment.currency)}
                  </dd>
                </div>
                
                <div className="flex justify-between border-t border-gray-200 pt-3 print:border-black">
                  <dt className="text-base font-medium text-gray-900">Total</dt>
                  <dd className="text-base font-bold text-gray-900">
                    {formatCurrency(payment.total, payment.currency)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-center print:border-black">
            <p className="text-sm text-gray-500">
              This receipt was generated on {format(new Date(), 'MMMM d, yyyy')} at {format(new Date(), 'HH:mm:ss')}
            </p>
            <p className="text-xs text-gray-400 mt-2">
              For questions about this payment, please contact support with the payment ID.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}