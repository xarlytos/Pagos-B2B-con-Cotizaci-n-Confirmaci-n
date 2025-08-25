import React from 'react';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { Priority } from '@/types/payment';
import { Clock, DollarSign } from 'lucide-react';

interface PriorityToggleProps {
  value: Priority;
  onChange: (priority: Priority) => void;
  error?: string;
  className?: string;
}

export function PriorityToggle({ value, onChange, error, className }: PriorityToggleProps) {
  const { t } = useTranslation();

  const options: { value: Priority; icon: React.ReactNode; label: string; description: string }[] = [
    {
      value: 'COST',
      icon: <DollarSign className="w-4 h-4" />,
      label: t('priorities.COST'),
      description: 'Optimize for lowest fees',
    },
    {
      value: 'TIME',
      icon: <Clock className="w-4 h-4" />,
      label: t('priorities.TIME'),
      description: 'Optimize for fastest delivery',
    },
  ];

  const handleKeyDown = (event: React.KeyboardEvent, optionValue: Priority) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onChange(optionValue);
    }
  };

  return (
    <div className={className}>
      <fieldset>
        <legend className="sr-only">Choose payment priority</legend>
        <div 
          className="flex rounded-xl shadow-soft border border-neutral-200 dark:border-neutral-700 overflow-hidden" 
          role="radiogroup" 
          aria-label="Priority selection"
          aria-describedby={error ? 'priority-error' : undefined}
        >
          {options.map((option, index) => (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={value === option.value}
              aria-describedby={`priority-${option.value}-desc`}
              onClick={() => onChange(option.value)}
              onKeyDown={(e) => handleKeyDown(e, option.value)}
              className={clsx(
                'relative flex-1 inline-flex items-center justify-center px-4 py-3 text-sm font-semibold transition-all duration-200',
                'focus:z-20 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-neutral-800',
                'hover:scale-[1.02] active:scale-[0.98]',
                value === option.value
                  ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-medium border-primary-600'
                  : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700/50 hover:text-neutral-900 dark:hover:text-neutral-100'
              )}
              tabIndex={0}
            >
              <span className={clsx(
                'transition-colors duration-200',
                value === option.value ? 'text-white' : 'text-neutral-500 dark:text-neutral-400'
              )}>
                {option.icon}
              </span>
              <span className="ml-2">{option.label}</span>
              
              {/* Screen reader description */}
              <span id={`priority-${option.value}-desc`} className="sr-only">
                {option.description}
              </span>
              
              {/* Visual indicator for selected state */}
              {value === option.value && (
                <div className="absolute inset-0 bg-primary-500/10 rounded-lg animate-pulse" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      </fieldset>
      
      {error && (
        <div className="flex items-center space-x-2 mt-3" role="alert">
          <div className="w-2 h-2 bg-error-500 rounded-full animate-pulse" aria-hidden="true"></div>
          <p id="priority-error" className="text-sm text-error-600 dark:text-error-400 font-medium">
            {error}
          </p>
        </div>
      )}
    </div>
  );
}