import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { Proficiency } from '@/shared/models/Proficiency';
import { proficiencyService } from '../services/proficiencyService';

type ProficiencyWithProgress = Proficiency & {
  currentLevel: number;
  currentExperience: number;
};

export default function ProficiencyScreen({ characterId }: { characterId: string }) {
  const router = useRouter();
  const { userId } = useAuth();
  const [proficiencies, setProficiencies] = useState<ProficiencyWithProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId || !characterId) return;

    const fetchProficiencies = async () => {
      try {
        const data = await proficiencyService.getCharacterProficiencies(characterId);
        const transformedData = data.map(item => ({
          ...item,
          bonuses: JSON.parse(item.bonusData)
        }));
        setProficiencies(transformedData);
      } catch (err) {
        setError('熟練度の取得に失敗しました。');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProficiencies();
  }, [userId, characterId]);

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
          <h1 className="text-3xl font-bold">熟練度</h1>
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {proficiencies.map(proficiency => (
            <div
              key={proficiency.id}
              className="p-6 border rounded-lg"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-bold">{proficiency.name}</h2>
                  <p className="text-gray-600">{proficiency.description}</p>
                </div>
                <span className="px-3 py-1 bg-gray-100 rounded-full text-sm">
                  Lv.{proficiency.currentLevel} / {proficiency.maxLevel}
                </span>
              </div>

              <div className="mb-4">
                <div className="h-2 bg-gray-200 rounded-full">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{
                      width: `${(proficiency.currentExperience / proficiency.experiencePerLevel) * 100}%`
                    }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  経験値: {proficiency.currentExperience} / {proficiency.experiencePerLevel}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-2">ボーナス効果</h3>
                <ul className="text-sm space-y-1">
                  {proficiency.bonuses.matchingAccuracy && (
                    <li>
                      マッチング精度: +{((proficiency.bonuses.matchingAccuracy * proficiency.currentLevel) * 100).toFixed(0)}%
                    </li>
                  )}
                  {proficiency.bonuses.questRewards && (
                    <li>
                      クエスト報酬: +{((proficiency.bonuses.questRewards * proficiency.currentLevel) * 100).toFixed(0)}%
                    </li>
                  )}
                  {proficiency.bonuses.experienceGain && (
                    <li>
                      経験値獲得: +{((proficiency.bonuses.experienceGain * proficiency.currentLevel) * 100).toFixed(0)}%
                    </li>
                  )}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
} 