import React from 'react';
import { motion } from 'framer-motion';
import { useResponsive } from '../hooks/useResponsive';

interface ResponsiveContainerProps {
  children: React.ReactNode;
  mobileLayout?: React.ReactNode;
  tabletLayout?: React.ReactNode;
  desktopLayout?: React.ReactNode;
  className?: string;
  adaptive?: boolean;
}

export function ResponsiveContainer({
  children,
  mobileLayout,
  tabletLayout,
  desktopLayout,
  className = '',
  adaptive = false
}: ResponsiveContainerProps) {
  const { isMobile, isTablet, isDesktop, orientation, width } = useResponsive();

  // Si se proporcionan layouts específicos, úsalos
  if (adaptive) {
    let content = children;
    
    if (isMobile && mobileLayout) {
      content = mobileLayout;
    } else if (isTablet && tabletLayout) {
      content = tabletLayout;
    } else if (isDesktop && desktopLayout) {
      content = desktopLayout;
    }

    return (
      <motion.div
        layout
        className={`responsive-container ${className}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        data-device={isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop'}
        data-orientation={orientation}
        style={{
          '--viewport-width': `${width}px`,
          '--device-type': isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop'
        } as React.CSSProperties}
      >
        {content}
      </motion.div>
    );
  }

  // Container responsive básico
  return (
    <div
      className={`
        responsive-container 
        ${isMobile ? 'mobile' : ''} 
        ${isTablet ? 'tablet' : ''} 
        ${isDesktop ? 'desktop' : ''} 
        ${orientation === 'portrait' ? 'portrait' : 'landscape'}
        ${className}
      `}
      data-device={isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop'}
      data-orientation={orientation}
    >
      {children}
    </div>
  );
}

// Componente para mostrar contenido solo en ciertos dispositivos
interface DeviceOnlyProps {
  children: React.ReactNode;
  mobile?: boolean;
  tablet?: boolean;
  desktop?: boolean;
  largeDesktop?: boolean;
}

export function DeviceOnly({ 
  children, 
  mobile, 
  tablet, 
  desktop, 
  largeDesktop 
}: DeviceOnlyProps) {
  const { isMobile, isTablet, isDesktop, isLargeDesktop } = useResponsive();

  const shouldShow = 
    (mobile && isMobile) ||
    (tablet && isTablet) ||
    (desktop && isDesktop) ||
    (largeDesktop && isLargeDesktop);

  if (!shouldShow) return null;

  return <>{children}</>;
}

// Grid responsivo avanzado
interface ResponsiveGridProps {
  children: React.ReactNode;
  cols?: {
    mobile?: number;
    tablet?: number;
    desktop?: number;
    largeDesktop?: number;
  };
  gap?: {
    mobile?: string;
    tablet?: string;
    desktop?: string;
    largeDesktop?: string;
  };
  className?: string;
}

export function ResponsiveGrid({ 
  children, 
  cols = { mobile: 1, tablet: 2, desktop: 3, largeDesktop: 4 },
  gap = { mobile: '1rem', tablet: '1.5rem', desktop: '2rem', largeDesktop: '2rem' },
  className = ''
}: ResponsiveGridProps) {
  const { isMobile, isTablet, isDesktop, isLargeDesktop } = useResponsive();

  const currentCols = isMobile ? cols.mobile : 
                     isTablet ? cols.tablet : 
                     isDesktop ? cols.desktop : 
                     cols.largeDesktop;

  const currentGap = isMobile ? gap.mobile : 
                    isTablet ? gap.tablet : 
                    isDesktop ? gap.desktop : 
                    gap.largeDesktop;

  return (
    <motion.div
      layout
      className={`responsive-grid ${className}`}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${currentCols}, 1fr)`,
        gap: currentGap,
      }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}