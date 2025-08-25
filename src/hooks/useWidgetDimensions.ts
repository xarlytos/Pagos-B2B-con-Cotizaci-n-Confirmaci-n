import { useState, useEffect, useRef } from 'react';
import { WidgetData } from '../components/Dashboard/DashboardWidget';

interface WidgetDimensions {
  width: number;
  height: number;
  contentHeight: number;
}

export function useWidgetDimensions(widget: WidgetData) {
  const [dimensions, setDimensions] = useState<WidgetDimensions>({
    width: 0,
    height: 0,
    contentHeight: 0
  });
  const elementRef = useRef<HTMLDivElement>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const updateDimensions = () => {
      const rect = element.getBoundingClientRect();
      const contentElement = element.querySelector('.widget-content');
      const contentRect = contentElement?.getBoundingClientRect();
      
      setDimensions({
        width: rect.width,
        height: rect.height,
        contentHeight: contentRect?.height || 0
      });
    };

    // Initial measurement
    updateDimensions();

    // Set up ResizeObserver for dynamic updates
    if (window.ResizeObserver) {
      resizeObserverRef.current = new ResizeObserver(() => {
        updateDimensions();
      });
      resizeObserverRef.current.observe(element);
    }

    // Fallback for older browsers
    const handleResize = () => updateDimensions();
    window.addEventListener('resize', handleResize);

    return () => {
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [widget.id, widget.size, widget.type]);

  const getOptimalHeight = () => {
    const baseHeights = {
      small: 200,
      medium: 280,
      large: 400,
      xl: 500
    };

    const typeMultipliers = {
      'financial-overview': 1.2,
      'trending-chart': 1.1,
      'payment-calendar': 1.3,
      'currency-distribution': 1.1,
      'system-alerts': 0.9,
      'active-users': 1.0,
      'recent-transactions': 1.1,
      'metrics': 0.8,
      'chart': 1.0,
      'table': 1.2
    };

    const baseHeight = baseHeights[widget.size];
    const multiplier = typeMultipliers[widget.type as keyof typeof typeMultipliers] || 1.0;
    
    return Math.round(baseHeight * multiplier);
  };

  const shouldExpand = () => {
    if (!dimensions.contentHeight) return false;
    
    const optimalHeight = getOptimalHeight();
    const headerHeight = 80; // Approximate header height
    const padding = 40; // Total padding
    const availableSpace = optimalHeight - headerHeight - padding;
    
    return dimensions.contentHeight > availableSpace;
  };

  return {
    elementRef,
    dimensions,
    optimalHeight: getOptimalHeight(),
    shouldExpand: shouldExpand(),
    aspectRatio: dimensions.width / dimensions.height || 1
  };
}