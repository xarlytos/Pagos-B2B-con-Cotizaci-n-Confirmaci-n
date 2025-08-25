import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, FileText } from 'lucide-react';
import { usePaymentStatus } from '../hooks/usePayment';
import { Timeline } from '@/components/Timeline';
import { StatusPill } from '@/components/StatusPill';
import { CopyButton } from '@/components/CopyButton';
import { PrintButton } from '@/components/PrintButton';
import { Skeleton, SkeletonText } from '@/components/Skeleton';
import { formatCurrency } from '@/lib/currency';
import { format } from 'date-fns';

export function TrackPaymentPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();

  const {
    data: statusData,
    isLoading,
    error,
  } = usePaymentStatus(id!, !!id);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
              <Skeleton className="h-6 w-32 mb-4" />
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-start space-x-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-24 mb-2" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
              <Skeleton className="h-6 w-40 mb-4" />
              <div className="space-y-3">
                <SkeletonText lines={4} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !statusData) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-4">
          <p className="text-sm text-red-800 dark:text-red-200">
            Failed to load payment status. Please try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          to="/payments/history"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to History
        </Link>
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Payment Tracking
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Payment ID: {id}
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <StatusPill state={statusData.state} />
            <Link
              to={`/payments/${id}/receipt`}
              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600"
            >
              <FileText className="w-4 h-4 mr-2" />
              {t('payment.viewReceipt')}
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Timeline */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
              Payment Timeline
            </h2>
            <Timeline
              steps={statusData.timeline}
              currentState={statusData.state}
            />
          </div>
        </div>

        {/* Payment Details */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
              Payment Details
            </h2>
            
            <dl className="space-y-4">
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Status
                </dt>
                <dd className="mt-1">
                  <StatusPill state={statusData.state} />
                </dd>
              </div>

              {statusData.txHash && (
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Transaction Hash
                  </dt>
                  <dd className="mt-1 flex items-center space-x-2">
                    <code className="text-sm font-mono text-gray-900 dark:text-white break-all">
                      {statusData.txHash}
                    </code>
                    <CopyButton text={statusData.txHash} size="sm" />
                  </dd>
                </div>
              )}

              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Last Updated
                </dt>
                <dd className="mt-1 text-sm text-gray-900 dark:text-white">
                  {format(new Date(statusData.updatedAt), 'MMM d, yyyy HH:mm:ss')}
                </dd>
              </div>
            </dl>
          </div>

          {/* Actions */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Actions
            </h2>
            
            <div className="space-y-3">
              <Link
                to={`/payments/${id}/receipt`}
                className="w-full inline-flex items-center justify-center gap-3 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white font-semibold rounded-xl hover:from-primary-700 hover:to-primary-800 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-neutral-900 shadow-medium hover:shadow-large transition-all duration-200 transform hover:scale-105"
                aria-describedby="view-receipt-help"
              >
                <FileText className="w-5 h-5" />
                View Receipt
              </Link>
              <div id="view-receipt-help" className="sr-only">
                Navigate to detailed receipt page for this payment
              </div>
              
              <PrintButton className="w-full justify-center gap-3 px-6 py-3 border-2 border-neutral-300 dark:border-neutral-600 text-neutral-700 dark:text-neutral-300 font-semibold rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-neutral-900 shadow-soft hover:shadow-medium transition-all duration-200" aria-describedby="print-help" />
              <div id="print-help" className="sr-only">
                Print the current payment tracking information
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}