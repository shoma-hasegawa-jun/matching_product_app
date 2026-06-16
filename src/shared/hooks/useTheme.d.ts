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

export declare function useTheme(): UseThemeReturn; 