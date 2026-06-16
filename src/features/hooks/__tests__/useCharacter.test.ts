import '@testing-library/jest-dom';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useCharacter } from '@/features/2_character/hooks/useCharacter';
import { characterService } from '@/features/2_character/services/characterService';
import { expect } from '@jest/globals';

jest.mock('@/features/2_character/services/characterService');

describe('useCharacter', () => {
  const mockCharacter = {
    id: '1',
    name: 'テストキャラクター',
    level: 1,
    experience: 0,
    wallet: {
      balance: 1000
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('キャラクター情報を正しく取得できること', async () => {
    (characterService.getCharacter as jest.Mock).mockResolvedValue(mockCharacter);

    const { result } = renderHook(() => useCharacter('1'));

    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBe(null);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe(null);
    expect(result.current.character).toEqual(mockCharacter);
  });

  it('エラー時に適切に処理されること', async () => {
    const error = new Error('テストエラー');
    (characterService.getCharacter as jest.Mock).mockRejectedValue(error);

    const { result } = renderHook(() => useCharacter('1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe(error);
    expect(result.current.character).toBe(null);
  });

  it('所持金の更新が正しく行われること', async () => {
    (characterService.getCharacter as jest.Mock).mockResolvedValue(mockCharacter);
    (characterService.updateBalance as jest.Mock).mockResolvedValue(2000);

    const { result } = renderHook(() => useCharacter('1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.updateBalance(1000);
    });

    expect(characterService.updateBalance).toHaveBeenCalledWith('1', 1000);
    expect(result.current.character?.wallet?.balance).toBe(2000);
  });
}); 