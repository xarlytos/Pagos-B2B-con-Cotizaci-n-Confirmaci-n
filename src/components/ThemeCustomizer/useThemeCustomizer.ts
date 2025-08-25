import { useState, useCallback, useEffect } from 'react';

interface CustomTheme {
  colors: {
    primary: string;
    secondary: string;
    success: string;
    error: string;
    background: string;
    surface: string;
  };
  fonts: {
    primary: string;
    secondary: string;
    mono: string;
  };
}

const defaultTheme: CustomTheme = {
  colors: {
    primary: '#3b82f6',
    secondary: '#6366f1',
    success: '#22c55e',
    error: '#ef4444',
    background: '#ffffff',
    surface: '#f8fafc'
  },
  fonts: {
    primary: 'Inter, system-ui, sans-serif',
    secondary: 'Inter, system-ui, sans-serif',
    mono: 'JetBrains Mono, Consolas, monospace'
  }
};

export function useThemeCustomizer() {
  const [customTheme, setCustomTheme] = useState<CustomTheme>(() => {
    const saved = localStorage.getItem('custom-theme');
    return saved ? JSON.parse(saved) : defaultTheme;
  });

  const updateCustomTheme = useCallback((updates: Partial<CustomTheme>) => {
    setCustomTheme(prev => {
      const newTheme = { ...prev, ...updates };
      localStorage.setItem('custom-theme', JSON.stringify(newTheme));
      return newTheme;
    });
  }, []);

  const applyCustomTheme = useCallback(() => {
    const root = document.documentElement;
    
    // Convertir hex a RGB para Tailwind CSS variables
    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result 
        ? `${parseInt(result[1], 16)} ${parseInt(result[2], 16)} ${parseInt(result[3], 16)}`
        : '59 130 246'; // fallback to blue-500
    };

    // Aplicar colores personalizados usando las variables CSS de Tailwind
    const colorMapping = {
      // Primary color variables
      '--color-primary-50': customTheme.colors.primary + '0d',
      '--color-primary-100': customTheme.colors.primary + '1a',
      '--color-primary-200': customTheme.colors.primary + '33',
      '--color-primary-300': customTheme.colors.primary + '4d',
      '--color-primary-400': customTheme.colors.primary + '66',
      '--color-primary-500': customTheme.colors.primary,
      '--color-primary-600': customTheme.colors.primary + 'cc',
      '--color-primary-700': customTheme.colors.primary + 'b3',
      '--color-primary-800': customTheme.colors.primary + '99',
      '--color-primary-900': customTheme.colors.primary + '80',
      
      // Tailwind compatible RGB values
      '--color-primary': hexToRgb(customTheme.colors.primary),
      '--color-success': hexToRgb(customTheme.colors.success),
      '--color-error': hexToRgb(customTheme.colors.error),
      '--color-secondary': hexToRgb(customTheme.colors.secondary),
    };

    Object.entries(colorMapping).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });

    // Aplicar fuentes personalizadas
    const fontMapping = {
      '--font-primary': customTheme.fonts.primary,
      '--font-secondary': customTheme.fonts.secondary,  
      '--font-mono': customTheme.fonts.mono,
    };

    Object.entries(fontMapping).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });

    // Crear estilos dinámicos para sobreescribir las clases de Tailwind
    const styleId = 'custom-theme-styles';
    let existingStyle = document.getElementById(styleId);
    
    if (!existingStyle) {
      existingStyle = document.createElement('style');
      existingStyle.id = styleId;
      document.head.appendChild(existingStyle);
    }

    const dynamicCSS = `
      :root {
        --color-primary-rgb: ${hexToRgb(customTheme.colors.primary)};
        --color-success-rgb: ${hexToRgb(customTheme.colors.success)};
        --color-error-rgb: ${hexToRgb(customTheme.colors.error)};
      }

      .bg-primary-50 { background-color: ${customTheme.colors.primary}0D !important; }
      .bg-primary-100 { background-color: ${customTheme.colors.primary}1A !important; }
      .bg-primary-500 { background-color: ${customTheme.colors.primary} !important; }
      .bg-primary-600 { background-color: ${customTheme.colors.primary}E6 !important; }
      .bg-primary-900 { background-color: ${customTheme.colors.primary}CC !important; }
      
      .text-primary-400 { color: ${customTheme.colors.primary}CC !important; }
      .text-primary-500 { color: ${customTheme.colors.primary} !important; }
      .text-primary-600 { color: ${customTheme.colors.primary}E6 !important; }
      .text-primary-700 { color: ${customTheme.colors.primary}CC !important; }
      .text-primary-900 { color: ${customTheme.colors.primary}B3 !important; }
      
      .border-primary-200 { border-color: ${customTheme.colors.primary}4D !important; }
      .border-primary-500 { border-color: ${customTheme.colors.primary} !important; }
      .border-primary-700 { border-color: ${customTheme.colors.primary}CC !important; }
      
      .hover\\:bg-primary-600:hover { background-color: ${customTheme.colors.primary}E6 !important; }
      .hover\\:text-primary-600:hover { color: ${customTheme.colors.primary}E6 !important; }
      .hover\\:border-primary-600:hover { border-color: ${customTheme.colors.primary}E6 !important; }

      /* Success colors */
      .bg-success-50 { background-color: ${customTheme.colors.success}0D !important; }
      .bg-success-500 { background-color: ${customTheme.colors.success} !important; }
      .bg-success-600 { background-color: ${customTheme.colors.success}E6 !important; }
      .text-success-600 { color: ${customTheme.colors.success}E6 !important; }

      /* Error colors */
      .bg-error-50 { background-color: ${customTheme.colors.error}0D !important; }
      .bg-error-500 { background-color: ${customTheme.colors.error} !important; }
      .bg-error-600 { background-color: ${customTheme.colors.error}E6 !important; }
      .text-error-600 { color: ${customTheme.colors.error}E6 !important; }

      /* Fonts */
      body { font-family: ${customTheme.fonts.primary} !important; }
      .font-mono { font-family: ${customTheme.fonts.mono} !important; }
    `;

    existingStyle.textContent = dynamicCSS;

    // Guardar configuración aplicada
    localStorage.setItem('applied-theme', JSON.stringify(customTheme));
    
    // Mensaje de confirmación
    console.log('✅ Tema personalizado aplicado:', customTheme);
  }, [customTheme]);

  const resetToDefaults = useCallback(() => {
    setCustomTheme(defaultTheme);
    localStorage.removeItem('custom-theme');
    localStorage.removeItem('applied-theme');
    
    // Limpiar variables CSS personalizadas
    const root = document.documentElement;
    const customProperties = [
      '--color-primary', '--color-secondary', '--color-success', '--color-error',
      '--color-background', '--color-surface', '--font-primary', '--font-secondary', '--font-mono',
      '--color-primary-50', '--color-primary-100', '--color-primary-200', '--color-primary-300',
      '--color-primary-400', '--color-primary-500', '--color-primary-600', '--color-primary-700',
      '--color-primary-800', '--color-primary-900', '--color-primary-rgb', '--color-success-rgb',
      '--color-error-rgb'
    ];
    
    customProperties.forEach(property => {
      root.style.removeProperty(property);
    });

    // Eliminar estilos dinámicos
    const existingStyle = document.getElementById('custom-theme-styles');
    if (existingStyle) {
      existingStyle.remove();
    }
  }, []);

  const exportTheme = useCallback(() => {
    const themeData = {
      ...customTheme,
      metadata: {
        version: '1.0',
        createdAt: new Date().toISOString(),
        name: 'Custom Theme'
      }
    };

    const blob = new Blob([JSON.stringify(themeData, null, 2)], {
      type: 'application/json',
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `custom-theme-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [customTheme]);

  const importTheme = useCallback((themeData: any) => {
    try {
      const importedTheme = {
        colors: {
          primary: themeData.colors?.primary || defaultTheme.colors.primary,
          secondary: themeData.colors?.secondary || defaultTheme.colors.secondary,
          success: themeData.colors?.success || defaultTheme.colors.success,
          error: themeData.colors?.error || defaultTheme.colors.error,
          background: themeData.colors?.background || defaultTheme.colors.background,
          surface: themeData.colors?.surface || defaultTheme.colors.surface,
        },
        fonts: {
          primary: themeData.fonts?.primary || defaultTheme.fonts.primary,
          secondary: themeData.fonts?.secondary || defaultTheme.fonts.secondary,
          mono: themeData.fonts?.mono || defaultTheme.fonts.mono,
        }
      };

      setCustomTheme(importedTheme);
      localStorage.setItem('custom-theme', JSON.stringify(importedTheme));
    } catch (error) {
      console.error('Error importing theme:', error);
    }
  }, []);

  // Aplicar tema guardado al cargar
  useEffect(() => {
    const appliedTheme = localStorage.getItem('applied-theme');
    if (appliedTheme) {
      const theme = JSON.parse(appliedTheme);
      setCustomTheme(theme);
      
      // Aplicar inmediatamente
      setTimeout(() => {
        applyCustomTheme();
      }, 100);
    }
  }, []);

  return {
    customTheme,
    updateCustomTheme,
    applyCustomTheme,
    resetToDefaults,
    exportTheme,
    importTheme,
  };
}