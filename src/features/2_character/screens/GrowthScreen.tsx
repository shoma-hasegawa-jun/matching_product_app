import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { growthService } from '../services/growthService';
import { GrowthStage } from '@/shared/models/Growth';
import { LoadingSpinner } from '@/shared/components/loading-spinner';

interface GrowthScreenProps {
  characterId: string;
}

export default function GrowthScreen({ characterId }: GrowthScreenProps) {
  const { userId } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [growthData, setGrowthData] = useState<{
    currentStage: GrowthStage;
    nextStage: GrowthStage | null;
    progress: {
      level: number;
      experience: number;
      proficiencies: {
        type: string;
        current: number;
        required: number;
      }[];
    };
  } | null>(null);

  useEffect(() => {
    const fetchGrowthData = async () => {
      if (!userId) return;

      try {
        setIsLoading(true);
        const data = await growthService.getGrowthProgress(characterId);
        setGrowthData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : '成長データの取得に失敗しました');
      } finally {
        setIsLoading(false);
      }
    };

    fetchGrowthData();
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

  if (!growthData) {
    return (
      <div className="text-gray-500 text-center p-4">
        成長データが見つかりません
      </div>
    );
  }

  const { currentStage, nextStage, progress } = growthData;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">キャラクター成長</h1>

      {/* 現在の成長段階 */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">現在の成長段階</h2>
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium">{currentStage.name}</h3>
            <p className="text-gray-600">{currentStage.description}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">レベル</p>
              <p className="text-lg font-medium">{progress.level}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">経験値</p>
              <p className="text-lg font-medium">{progress.experience}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 次の成長段階 */}
      {nextStage && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">次の成長段階</h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium">{nextStage.name}</h3>
              <p className="text-gray-600">{nextStage.description}</p>
            </div>

            {/* 必要要件 */}
            <div>
              <h4 className="font-medium mb-2">必要要件</h4>
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-gray-500">必要レベル</p>
                  <div className="flex items-center">
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div
                        className="bg-blue-600 h-2.5 rounded-full"
                        style={{
                          width: `${Math.min(
                            (progress.level / nextStage.requirements.level) * 100,
                            100
                          )}%`
                        }}
                      ></div>
                    </div>
                    <span className="ml-2 text-sm">
                      {progress.level}/{nextStage.requirements.level}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500">必要経験値</p>
                  <div className="flex items-center">
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div
                        className="bg-blue-600 h-2.5 rounded-full"
                        style={{
                          width: `${Math.min(
                            (progress.experience / nextStage.requirements.experience) * 100,
                            100
                          )}%`
                        }}
                      ></div>
                    </div>
                    <span className="ml-2 text-sm">
                      {progress.experience}/{nextStage.requirements.experience}
                    </span>
                  </div>
                </div>

                {/* 熟練度要件 */}
                <div>
                  <p className="text-sm text-gray-500 mb-2">必要熟練度</p>
                  <div className="space-y-2">
                    {progress.proficiencies.map((prof) => (
                      <div key={prof.type}>
                        <p className="text-sm font-medium capitalize">
                          {prof.type.replace('_', ' ')}
                        </p>
                        <div className="flex items-center">
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div
                              className="bg-blue-600 h-2.5 rounded-full"
                              style={{
                                width: `${Math.min(
                                  (prof.current / prof.required) * 100,
                                  100
                                )}%`
                              }}
                            ></div>
                          </div>
                          <span className="ml-2 text-sm">
                            {prof.current}/{prof.required}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 報酬 */}
            <div>
              <h4 className="font-medium mb-2">報酬</h4>
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-gray-500">経験値</p>
                  <p className="text-lg font-medium">{nextStage.rewards.experience}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">熟練度経験値</p>
                  <ul className="list-disc list-inside">
                    {nextStage.rewards.proficiencyExperience.map((exp) => (
                      <li key={exp.type} className="capitalize">
                        {exp.type.replace('_', ' ')}: {exp.amount}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* アンロック内容 */}
            <div>
              <h4 className="font-medium mb-2">アンロック内容</h4>
              <div className="space-y-2">
                {nextStage.unlocks.subClassSlots && (
                  <p>サブクラススロット: {nextStage.unlocks.subClassSlots}</p>
                )}
                {nextStage.unlocks.prestigeClasses && (
                  <div>
                    <p className="text-sm text-gray-500">プレステージクラス</p>
                    <ul className="list-disc list-inside">
                      {nextStage.unlocks.prestigeClasses.map((className) => (
                        <li key={className} className="capitalize">
                          {className.replace('_', ' ')}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {nextStage.unlocks.specialAbilities && (
                  <div>
                    <p className="text-sm text-gray-500">特殊能力</p>
                    <ul className="list-disc list-inside">
                      {nextStage.unlocks.specialAbilities.map((ability) => (
                        <li key={ability} className="capitalize">
                          {ability.replace('_', ' ')}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 