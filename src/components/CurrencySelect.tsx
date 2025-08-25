import React, { forwardRef } from 'react';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { Currency } from '@/types/payment';
import { CURRENCY_SYMBOLS } from '@/lib/currency';

interface CurrencySelectProps {
  value: Currency;
  onChange: (currency: Currency) => void;
  error?: string;
  className?: string;
}

const currencies: Currency[] = ['EUR', 'USD', 'USDC'];

export const CurrencySelect = forwardRef<HTMLSelectElement, CurrencySelectProps>(
  ({ value, onChange, error, className }, ref) => {
    const { t } = useTranslation();

    return (
      <div>
        <select
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value as Currency)}
          className={clsx(
            'block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white',
            error && 'border-red-300 focus:border-red-500 focus:ring-red-500',
            className
          )}
          aria-describedby={error ? 'currency-error' : undefined}
        >
          {currencies.map((currency) => (
            <option key={currency} value={currency}>
              {currency} ({CURRENCY_SYMBOLS[currency]})
            </option>
          ))}
        </select>
        {error && (
          <p id="currency-error" className="mt-1 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>
    );
  }
);

CurrencySelect.displayName = 'CurrencySelect';