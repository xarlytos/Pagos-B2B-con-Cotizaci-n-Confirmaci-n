import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Type } from 'lucide-react';

interface FontSelectorProps {
  label: string;
  value: string;
  onChange: (font: string) => void;
}

const fontOptions = [
  {
    name: 'Inter',
    value: 'Inter, system-ui, sans-serif',
    preview: 'Abc 123'
  },
  {
    name: 'Poppins',
    value: 'Poppins, system-ui, sans-serif',
    preview: 'Abc 123'
  },
  {
    name: 'Roboto',
    value: 'Roboto, system-ui, sans-serif',
    preview: 'Abc 123'
  },
  {
    name: 'Open Sans',
    value: 'Open Sans, system-ui, sans-serif',
    preview: 'Abc 123'
  },
  {
    name: 'Lato',
    value: 'Lato, system-ui, sans-serif',
    preview: 'Abc 123'
  },
  {
    name: 'Montserrat',
    value: 'Montserrat, system-ui, sans-serif',
    preview: 'Abc 123'
  },
  {
    name: 'Source Sans Pro',
    value: 'Source Sans Pro, system-ui, sans-serif',
    preview: 'Abc 123'
  },
  {
    name: 'JetBrains Mono',
    value: 'JetBrains Mono, Consolas, monospace',
    preview: 'Code 123'
  },
  {
    name: 'Fira Code',
    value: 'Fira Code, Consolas, monospace',
    preview: 'Code 123'
  }
];

export function FontSelector({ label, value, onChange }: FontSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedFont = fontOptions.find(font => font.value === value) || fontOptions[0];

  const handleFontSelect = (fontValue: string) => {
    onChange(fontValue);
    setIsOpen(false);
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
        {label}
      </label>
      
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-neutral-100 dark:bg-neutral-800 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Type className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
            <div className="text-left">
              <div className="font-medium text-neutral-900 dark:text-neutral-100">
                {selectedFont.name}
              </div>
              <div 
                className="text-sm text-neutral-600 dark:text-neutral-400"
                style={{ fontFamily: selectedFont.value }}
              >
                {selectedFont.preview}
              </div>
            </div>
          </div>
          <ChevronDown 
            className={`w-4 h-4 text-neutral-600 dark:text-neutral-400 transition-transform ${
              isOpen ? 'rotate-180' : ''
            }`} 
          />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg shadow-xl z-10 max-h-64 overflow-y-auto"
            >
              {fontOptions.map((font, index) => (
                <motion.button
                  key={font.value}
                  onClick={() => handleFontSelect(font.value)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.02 }}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors ${
                    font.value === value ? 'bg-primary-50 dark:bg-primary-900/20' : ''
                  }`}
                >
                  <Type className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                  <div>
                    <div className={`font-medium ${
                      font.value === value 
                        ? 'text-primary-600 dark:text-primary-400' 
                        : 'text-neutral-900 dark:text-neutral-100'
                    }`}>
                      {font.name}
                    </div>
                    <div 
                      className="text-sm text-neutral-600 dark:text-neutral-400"
                      style={{ fontFamily: font.value }}
                    >
                      {font.preview}
                    </div>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}