import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { PrestigeClass } from '@/shared/models/PrestigeClass';
import { prestigeClassService } from '../services/prestigeClassService';

export default function PrestigeClassSelectionScreen({ characterId }: { characterId: string }) {
  const router = useRouter();
  const { userId } = useAuth();
  const [availableClasses, setAvailableClasses] = useState<PrestigeClass[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);

  useEffect(() => {
    if (!userId || !characterId) return;

    const fetchAvailableClasses = async () => {
      try {
        const classes = await prestigeClassService.getAvailablePrestigeClasses(characterId);
        setAvailableClasses(classes);
      } catch (err) {
        setError('プレステージクラスの取得に失敗しました。');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAvailableClasses();
  }, [userId, characterId]);

  const handleUnlock = async () => {
    if (!selectedClass) return;

    try {
      await prestigeClassService.unlockPrestigeClass(characterId, selectedClass);
      router.push(`/character/${characterId}`);
    } catch (err) {
      setError('プレステージクラスの解放に失敗しました。');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">プレステージクラス選択</h1>
          <button
            onClick={() => router.push(`/character/${characterId}`)}
            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            キャラクター詳細に戻る
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {availableClasses.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">
              解放可能なプレステージクラスはありません。
              <br />
              レベルやマッチング精度を上げて、条件を満たしてください。
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {availableClasses.map(prestigeClass => (
              <div
                key={prestigeClass.id}
                className={`p-6 border rounded-lg cursor-pointer transition-colors ${
                  selectedClass === prestigeClass.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'hover:bg-gray-50'
                }`}
                onClick={() => setSelectedClass(prestigeClass.id)}
              >
                <h2 className="text-xl font-bold mb-2">{prestigeClass.name}</h2>
                <p className="text-gray-600 mb-4">{prestigeClass.description}</p>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-600 mb-2">解放条件</h3>
                    <ul className="text-sm space-y-1">
                      <li>レベル: {prestigeClass.requirements.level}</li>
                      <li>メインクラス: {prestigeClass.requirements.mainClass}</li>
                      <li>サブクラス: {prestigeClass.requirements.subClasses.join(', ')}</li>
                      <li>マッチング精度: {prestigeClass.requirements.matchingAccuracy * 100}%</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-600 mb-2">ボーナス効果</h3>
                    <ul className="text-sm space-y-1">
                      <li>マッチング精度: +{((prestigeClass.bonuses.matchingAccuracy - 1) * 100).toFixed(0)}%</li>
                      <li>クエスト報酬: +{((prestigeClass.bonuses.questRewards - 1) * 100).toFixed(0)}%</li>
                      <li>経験値獲得: +{((prestigeClass.bonuses.experienceGain - 1) * 100).toFixed(0)}%</li>
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedClass && (
          <div className="mt-8 text-center">
            <button
              onClick={handleUnlock}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              このプレステージクラスを解放する
            </button>
          </div>
        )}
      </div>
    </div>
  );
} 