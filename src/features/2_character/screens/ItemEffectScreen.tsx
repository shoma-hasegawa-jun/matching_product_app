import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { prisma } from '@/lib/prisma';
import { itemEffectService } from '../services/itemEffectService';
import { ItemEffect } from '@/shared/models/ItemEffect';
import { LoadingSpinner } from '@/shared/components/loading-spinner';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/components/ui/card';

interface ItemEffectScreenProps {
  characterId: string;
}

export const ItemEffectScreen: React.FC<ItemEffectScreenProps> = ({ characterId }) => {
  const { userId } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeEffects, setActiveEffects] = useState<{
    matchingBonus: number;
    questBonus: number;
    statBonus: number;
    matchingBonusExpiresAt: Date | null;
    questBonusExpiresAt: Date | null;
    statBonusExpiresAt: Date | null;
  } | null>(null);

  useEffect(() => {
    const fetchActiveEffects = async () => {
      if (!userId || !characterId) return;

      try {
        setIsLoading(true);
        setError(null);

        // 期限切れの効果をチェック
        await itemEffectService.checkExpiredEffects(characterId);

        // キャラクターの現在の効果を取得
        const effects = await itemEffectService.getActiveEffects(characterId);
        setActiveEffects(effects);
      } catch (err) {
        setError('効果の取得に失敗しました');
        console.error('Error fetching effects:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchActiveEffects();
  }, [userId, characterId]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="text-red-500 text-center p-4">
        {error}
      </div>
    );
  }

  const formatExpirationTime = (date: Date | null) => {
    if (!date) return 'なし';
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    return `${minutes}分${seconds}秒`;
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">アクティブな効果</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* マッチングボーナス */}
        <Card>
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-2">マッチングボーナス</h2>
            <p className="text-2xl font-bold text-blue-600">
              {activeEffects?.matchingBonus || 0}%
            </p>
            <p className="text-sm text-gray-600 mt-2">
              残り時間: {formatExpirationTime(activeEffects?.matchingBonusExpiresAt || null)}
            </p>
          </div>
        </Card>

        {/* クエストボーナス */}
        <Card>
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-2">クエストボーナス</h2>
            <p className="text-2xl font-bold text-green-600">
              {activeEffects?.questBonus || 0}%
            </p>
            <p className="text-sm text-gray-600 mt-2">
              残り時間: {formatExpirationTime(activeEffects?.questBonusExpiresAt || null)}
            </p>
          </div>
        </Card>

        {/* ステータスボーナス */}
        <Card>
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-2">ステータスボーナス</h2>
            <p className="text-2xl font-bold text-purple-600">
              {activeEffects?.statBonus || 0}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              残り時間: {formatExpirationTime(activeEffects?.statBonusExpiresAt || null)}
            </p>
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <Button
          onClick={() => router.push(`/character/${characterId}/inventory`)}
          variant="default"
        >
          インベントリに戻る
        </Button>
      </div>
    </div>
  );
}; 