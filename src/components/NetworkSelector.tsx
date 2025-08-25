import React, { forwardRef } from 'react';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { Network } from '@/types/payment';

interface NetworkSelectorProps {
  value: Network;
  onChange: (network: Network) => void;
  error?: string;
  className?: string;
}

const networks: Network[] = ['EVM_L2', 'SUI'];

export const NetworkSelector = forwardRef<HTMLSelectElement, NetworkSelectorProps>(
  ({ value, onChange, error, className }, ref) => {
    const { t } = useTranslation();

    return (
      <div>
        <select
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value as Network)}
          className={clsx(
            'block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white',
            error && 'border-red-300 focus:border-red-500 focus:ring-red-500',
            className
          )}
          aria-describedby={error ? 'network-error' : undefined}
        >
          {networks.map((network) => (
            <option key={network} value={network}>
              {t(`networks.${network}`)}
            </option>
          ))}
        </select>
        {error && (
          <p id="network-error" className="mt-1 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>
    );
  }
);

NetworkSelector.displayName = 'NetworkSelector';