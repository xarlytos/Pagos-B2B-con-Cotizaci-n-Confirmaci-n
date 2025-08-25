import React, { forwardRef, useState } from 'react';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { DollarSign } from 'lucide-react';
import { Currency } from '@/types/payment';
import { CURRENCY_SYMBOLS, sanitizeAmount } from '@/lib/currency';

interface AmountInputProps {
  value: string;
  onChange: (value: string) => void;
  currency: Currency;
  error?: string;
  className?: string;
  placeholder?: string;
}

export const AmountInput = forwardRef<HTMLInputElement, AmountInputProps>(
  ({ value, onChange, currency, error, className, placeholder }, ref) => {
    const { t } = useTranslation();
    const [isFocused, setIsFocused] = useState(false);
    const [isValid, setIsValid] = useState(true);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      const sanitized = sanitizeAmount(newValue, currency);
      onChange(sanitized);
      
      // Validación en tiempo real
      const numValue = parseFloat(sanitized);
      setIsValid(!sanitized || (numValue > 0 && numValue <= 1000000));
    };

    const handleFocus = () => setIsFocused(true);
    const handleBlur = () => setIsFocused(false);

    const symbol = CURRENCY_SYMBOLS[currency];
    const hasValue = value && parseFloat(value) > 0;

    return (
      <div className="relative group">
        {/* Fondo animado */}
        <div className={clsx(
          'absolute inset-0 rounded-xl transition-all duration-300',
          isFocused ? 'bg-gradient-to-r from-primary-50/50 to-primary-100/30 dark:from-primary-900/20 dark:to-primary-800/10' : 'bg-transparent'
        )}></div>
        
        {/* Icono de moneda animado */}
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
          <div className={clsx(
            'flex items-center justify-center w-6 h-6 rounded-full transition-all duration-300',
            isFocused || hasValue 
              ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 scale-110' 
              : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400'
          )}>
            <DollarSign className="w-3 h-3" />
          </div>
          <span className={clsx(
            'ml-2 text-sm font-medium transition-all duration-300',
            isFocused || hasValue 
              ? 'text-primary-600 dark:text-primary-400' 
              : 'text-neutral-500 dark:text-neutral-400'
          )}>
            {symbol}
          </span>
        </div>
        
        {/* Input principal */}
        <input
          ref={ref}
          type="text"
          inputMode="decimal"
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder || '0.00'}
          className={clsx(
            'relative block w-full pl-16 pr-4 py-3.5 border-2 rounded-xl shadow-soft placeholder-neutral-400 dark:placeholder-neutral-500 transition-all duration-300 text-lg font-semibold bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm',
            'focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 focus:shadow-glow focus:scale-[1.02]',
            error 
              ? 'border-error-300 focus:border-error-500 focus:ring-error-500/20 text-error-700 dark:text-error-400' 
              : isFocused
                ? 'border-primary-300 dark:border-primary-600 text-neutral-900 dark:text-white'
                : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600 text-neutral-900 dark:text-white',
            !isValid && !error && 'border-warning-300 focus:border-warning-500 focus:ring-warning-500/20',
            className
          )}
          aria-describedby={error ? 'amount-error' : undefined}
        />
        
        {/* Indicador de validación */}
        {hasValue && (
          <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
            <div className={clsx(
              'w-2 h-2 rounded-full transition-all duration-300',
              error 
                ? 'bg-error-500 animate-pulse' 
                : isValid 
                  ? 'bg-success-500 animate-bounce-subtle' 
                  : 'bg-warning-500 animate-pulse'
            )}></div>
          </div>
        )}
        
        {/* Mensaje de error mejorado */}
        {error && (
          <div className="mt-2 animate-slide-up">
            <p id="amount-error" className="flex items-center text-sm text-error-600 dark:text-error-400 font-medium">
              <div className="w-1 h-1 bg-error-500 rounded-full mr-2 animate-pulse"></div>
              {error}
            </p>
          </div>
        )}
        
        {/* Ayuda contextual */}
        {isFocused && !error && (
          <div className="mt-2 animate-fade-in">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {hasValue 
                ? `${t('payment.amount')}: ${symbol}${value}` 
                : 'Ingresa el monto que deseas enviar'
              }
            </p>
          </div>
        )}
      </div>
    );
  }
);

AmountInput.displayName = 'AmountInput';