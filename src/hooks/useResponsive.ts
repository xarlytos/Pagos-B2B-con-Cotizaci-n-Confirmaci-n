import { useState, useEffect } from 'react';

export interface DeviceType {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isLargeDesktop: boolean;
  width: number;
  height: number;
  orientation: 'portrait' | 'landscape';
  pixelRatio: number;
}

const getDeviceType = (width: number): Pick<DeviceType, 'isMobile' | 'isTablet' | 'isDesktop' | 'isLargeDesktop'> => {
  return {
    isMobile: width < 768,
    isTablet: width >= 768 && width < 1024,
    isDesktop: width >= 1024 && width < 1536,
    isLargeDesktop: width >= 1536
  };
};

const getOrientation = (width: number, height: number): 'portrait' | 'landscape' => {
  return height > width ? 'portrait' : 'landscape';
};

export function useResponsive(): DeviceType {
  const [device, setDevice] = useState<DeviceType>(() => {
    if (typeof window === 'undefined') {
      return {
        isMobile: false,
        isTablet: false,
        isDesktop: true,
        isLargeDesktop: false,
        width: 1024,
        height: 768,
        orientation: 'landscape',
        pixelRatio: 1
      };
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    
    return {
      ...getDeviceType(width),
      width,
      height,
      orientation: getOrientation(width, height),
      pixelRatio: window.devicePixelRatio || 1
    };
  });

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      setDevice({
        ...getDeviceType(width),
        width,
        height,
        orientation: getOrientation(width, height),
        pixelRatio: window.devicePixelRatio || 1
      });
    };

    const handleOrientationChange = () => {
      // Delay para esperar a que los valores de viewport se actualicen
      setTimeout(handleResize, 100);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientationChange);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientationChange);
    };
  }, []);

  return device;
}

// Hook adicional para detectar capacidades del dispositivo
export function useDeviceCapabilities() {
  const [capabilities, setCapabilities] = useState(() => ({
    touchEnabled: false,
    hasCamera: false,
    hasGeolocation: false,
    hasDeviceMotion: false,
    hasVibration: false,
    hasFileSystem: false,
    hasClipboard: false,
    hasShare: false,
    supportsWebGL: false,
    supportsOfflineStorage: false
  }));

  useEffect(() => {
    const detectCapabilities = async () => {
      const newCapabilities = {
        touchEnabled: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
        hasCamera: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
        hasGeolocation: 'geolocation' in navigator,
        hasDeviceMotion: 'DeviceMotionEvent' in window,
        hasVibration: 'vibrate' in navigator,
        hasFileSystem: 'showOpenFilePicker' in window,
        hasClipboard: !!(navigator.clipboard && navigator.clipboard.writeText),
        hasShare: 'share' in navigator,
        supportsWebGL: (() => {
          try {
            const canvas = document.createElement('canvas');
            return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
          } catch {
            return false;
          }
        })(),
        supportsOfflineStorage: 'serviceWorker' in navigator && 'indexedDB' in window
      };

      setCapabilities(newCapabilities);
    };

    detectCapabilities();
  }, []);

  return capabilities;
}