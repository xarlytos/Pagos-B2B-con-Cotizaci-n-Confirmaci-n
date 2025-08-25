import React, { forwardRef } from 'react';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { Network } from '@/types/payment';
import { getAddressExample } from '@/lib/address';

interface AddressInputProps {
  value: string;
  onChange: (value: string) => void;
  network: Network;
  error?: string;
  className?: string;
}

export const AddressInput = forwardRef<HTMLInputElement, AddressInputProps>(
  ({ value, onChange, network, error, className }, ref) => {
    const { t } = useTranslation();
    const example = getAddressExample(network);

    return (
      <div>
        <input
          ref={ref}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={example}
          className={clsx(
            'block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white dark:placeholder-gray-500',
            error && 'border-red-300 focus:border-red-500 focus:ring-red-500',
            className
          )}
          aria-describedby={error ? 'address-error' : undefined}
        />
        {error && (
          <p id="address-error" className="mt-1 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>
    );
  }
);

AddressInput.displayName = 'AddressInput';