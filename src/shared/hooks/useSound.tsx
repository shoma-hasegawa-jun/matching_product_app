'use client';

import { useCallback } from 'react';

export interface UseSoundReturn {
  playSound: (soundId: string) => void;
}

export function useSound(): UseSoundReturn {
  const playSound = useCallback((soundId: string) => {
    // TODO: 実際のサウンド再生ロジックを実装
    console.log('Playing sound:', soundId);
  }, []);

  return { playSound };
} 