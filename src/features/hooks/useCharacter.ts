import { useState, useEffect } from 'react';
import { characterService } from '@/features/2_character/services/characterService';
import { Character } from '@/shared/models/Character';

export const useCharacter = (characterId: string) => {
  const [character, setCharacter] = useState<Character | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchCharacter = async () => {
      try {
        const data = await characterService.getCharacter(characterId);
        setCharacter(data);
        setError(null);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchCharacter();
  }, [characterId]);

  const updateBalance = async (amount: number) => {
    const newBalance = await characterService.updateBalance(characterId, amount);
    setCharacter(prev => prev ? { ...prev, coins: newBalance } : null);
    return newBalance;
  };

  return { character, loading, error, updateBalance };
}; 