import React from 'react';
import { Printer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { clsx } from 'clsx';

interface PrintButtonProps {
  className?: string;
  variant?: 'primary' | 'secondary';
}

export function PrintButton({ className, variant = 'secondary' }: PrintButtonProps) {
  const { t } = useTranslation();

  const handlePrint = () => {
    window.print();
  };

  const baseStyles = 'inline-flex items-center px-4 py-2 rounded-md text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2';
  const variantStyles = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
    secondary: 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700',
  };

  return (
    <button
      onClick={handlePrint}
      className={clsx(baseStyles, variantStyles[variant], className)}
    >
      <Printer className="w-4 h-4 mr-2" />
      {t('payment.print')}
    </button>
  );
}