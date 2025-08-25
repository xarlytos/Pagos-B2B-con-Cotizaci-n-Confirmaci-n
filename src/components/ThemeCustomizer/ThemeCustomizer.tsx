import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Palette, Type, Download, Upload, RotateCcw, Check } from 'lucide-react';
import { useThemeCustomizer } from './useThemeCustomizer';
import { ColorPicker } from './ColorPicker';
import { FontSelector } from './FontSelector';

interface ThemeCustomizerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ThemeCustomizer({ isOpen, onClose }: ThemeCustomizerProps) {
  const {
    customTheme,
    updateCustomTheme,
    applyCustomTheme,
    resetToDefaults,
    exportTheme,
    importTheme
  } = useThemeCustomizer();

  const [activeTab, setActiveTab] = useState<'colors' | 'typography'>('colors');
  const [isApplying, setIsApplying] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleColorChange = useCallback((colorKey: string, value: string) => {
    updateCustomTheme({ colors: { ...customTheme.colors, [colorKey]: value } });
  }, [customTheme.colors, updateCustomTheme]);

  const handleFontChange = useCallback((fontKey: string, value: string) => {
    updateCustomTheme({ fonts: { ...customTheme.fonts, [fontKey]: value } });
  }, [customTheme.fonts, updateCustomTheme]);

  const handleApplyTheme = async () => {
    setIsApplying(true);
    try {
      await applyCustomTheme();
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error applying theme:', error);
    } finally {
      setIsApplying(false);
    }
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const theme = JSON.parse(e.target?.result as string);
          importTheme(theme);
        } catch (error) {
          console.error('Error importing theme:', error);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-96 bg-white dark:bg-neutral-900 shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-neutral-200 dark:border-neutral-700">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                  <Palette className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
                    Personalizador
                  </h2>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    Personaliza colores y tipografía
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <X className="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-neutral-200 dark:border-neutral-700">
              <button
                onClick={() => setActiveTab('colors')}
                className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 text-sm font-medium transition-colors relative ${
                  activeTab === 'colors'
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                <Palette className="w-4 h-4" />
                Colores
                {activeTab === 'colors' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500"
                  />
                )}
              </button>
              <button
                onClick={() => setActiveTab('typography')}
                className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 text-sm font-medium transition-colors relative ${
                  activeTab === 'typography'
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                <Type className="w-4 h-4" />
                Tipografía
                {activeTab === 'typography' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500"
                  />
                )}
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <AnimatePresence mode="wait">
                {activeTab === 'colors' && (
                  <motion.div
                    key="colors"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div>
                      <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
                        Colores Principales
                      </h3>
                      <div className="space-y-4">
                        <ColorPicker
                          label="Color Primario"
                          value={customTheme.colors.primary}
                          onChange={(color) => handleColorChange('primary', color)}
                        />
                        <ColorPicker
                          label="Color Secundario"
                          value={customTheme.colors.secondary}
                          onChange={(color) => handleColorChange('secondary', color)}
                        />
                        <ColorPicker
                          label="Color de Éxito"
                          value={customTheme.colors.success}
                          onChange={(color) => handleColorChange('success', color)}
                        />
                        <ColorPicker
                          label="Color de Error"
                          value={customTheme.colors.error}
                          onChange={(color) => handleColorChange('error', color)}
                        />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
                        Colores de Fondo
                      </h3>
                      <div className="space-y-4">
                        <ColorPicker
                          label="Fondo Principal"
                          value={customTheme.colors.background}
                          onChange={(color) => handleColorChange('background', color)}
                        />
                        <ColorPicker
                          label="Fondo Secundario"
                          value={customTheme.colors.surface}
                          onChange={(color) => handleColorChange('surface', color)}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'typography' && (
                  <motion.div
                    key="typography"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div>
                      <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
                        Fuentes
                      </h3>
                      <div className="space-y-4">
                        <FontSelector
                          label="Fuente Principal"
                          value={customTheme.fonts.primary}
                          onChange={(font) => handleFontChange('primary', font)}
                        />
                        <FontSelector
                          label="Fuente Secundaria"
                          value={customTheme.fonts.secondary}
                          onChange={(font) => handleFontChange('secondary', font)}
                        />
                        <FontSelector
                          label="Fuente Monoespaciada"
                          value={customTheme.fonts.mono}
                          onChange={(font) => handleFontChange('mono', font)}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Actions */}
            <div className="border-t border-neutral-200 dark:border-neutral-700 p-6 space-y-4">
              {/* Success message */}
              <AnimatePresence>
                {showSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex items-center gap-2 px-4 py-2 bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-400 rounded-lg border border-success-200 dark:border-success-700"
                  >
                    <Check className="w-4 h-4" />
                    <span className="text-sm font-medium">¡Tema aplicado correctamente!</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex gap-3">
                <motion.button
                  onClick={handleApplyTheme}
                  disabled={isApplying}
                  whileHover={{ scale: isApplying ? 1 : 1.02 }}
                  whileTap={{ scale: isApplying ? 1 : 0.98 }}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    isApplying
                      ? 'bg-primary-400 cursor-not-allowed'
                      : 'bg-primary-500 hover:bg-primary-600'
                  } text-white`}
                >
                  {isApplying ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Aplicando...
                    </>
                  ) : (
                    'Aplicar Tema'
                  )}
                </motion.button>
                <motion.button
                  onClick={resetToDefaults}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-4 py-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </motion.button>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={exportTheme}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Exportar
                </button>
                <label className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded-lg transition-colors cursor-pointer">
                  <Upload className="w-4 h-4" />
                  Importar
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileImport}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}