'use client';

export interface Theme {
  colors: {
    primary: string;
    success: string;
    error: string;
    warning: string;
    info: string;
    background: string;
  };
}

export interface UseThemeReturn {
  theme: Theme;
}

export function useTheme(): UseThemeReturn {
  const theme: Theme = {
    colors: {
      primary: '#3B82F6',
      success: '#10B981',
      error: '#EF4444',
      warning: '#F59E0B',
      info: '#3B82F6',
      background: '#FFFFFF'
    }
  };

  return { theme };
} 