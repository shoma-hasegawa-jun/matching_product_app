import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { synthesisService } from '../services/synthesisService';
import { SynthesisRecipe, SynthesisAttempt } from '@/shared/models/Synthesis';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'react-hot-toast';

interface SynthesisScreenProps {
  characterId: string;
}

export default function SynthesisScreen({ characterId }: SynthesisScreenProps) {
  const router = useRouter();
  const { userId } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recipes, setRecipes] = useState<SynthesisRecipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<SynthesisRecipe | null>(null);
  const [history, setHistory] = useState<SynthesisAttempt[]>([]);
  const [synthesizing, setSynthesizing] = useState(false);

  useEffect(() => {
    if (!userId) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const [availableRecipes, synthesisHistory] = await Promise.all([
          synthesisService.getAvailableRecipes(characterId),
          synthesisService.getSynthesisHistory(characterId)
        ]);
        setRecipes(availableRecipes);
        setHistory(synthesisHistory);
      } catch (err) {
        setError(err instanceof Error ? err.message : '合成データの取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [characterId, userId]);

  const handleSynthesis = async (recipeId: string) => {
    if (!userId) return;

    try {
      setSynthesizing(true);
      const { attempt, message } = await synthesisService.attemptSynthesis(characterId, recipeId);
      toast.success(message);
      setHistory(prev => [attempt, ...prev]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '合成に失敗しました');
    } finally {
      setSynthesizing(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="text-center">
        <p className="text-red-500">{error}</p>
        <Button onClick={() => router.back()}>戻る</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">アイテム合成</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* レシピ一覧 */}
        <div>
          <h2 className="text-xl font-semibold mb-2">利用可能なレシピ</h2>
          <div className="space-y-2">
            {recipes.map(recipe => (
              <Card
                key={recipe.id}
                className={`p-4 cursor-pointer ${
                  selectedRecipe?.id === recipe.id ? 'border-primary' : ''
                }`}
                onClick={() => setSelectedRecipe(recipe)}
              >
                <h3 className="font-semibold">{recipe.name}</h3>
                <p className="text-sm text-gray-600">{recipe.description}</p>
                <div className="mt-2">
                  <p className="text-sm">
                    必要レベル: {recipe.requiredLevel} | 
                    必要熟練度: {recipe.requiredProficiency} | 
                    コスト: {recipe.cost}コイン
                  </p>
                  <p className="text-sm">
                    成功率: {recipe.baseSuccessRate * 100}% | 
                    ランクアップ率: {recipe.rankUpRate * 100}% | 
                    変化率: {recipe.transformRate * 100}%
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* 合成詳細 */}
        <div>
          <h2 className="text-xl font-semibold mb-2">合成詳細</h2>
          {selectedRecipe ? (
            <Card className="p-4">
              <h3 className="font-semibold">{selectedRecipe.name}</h3>
              <p className="text-sm text-gray-600">{selectedRecipe.description}</p>
              
              <div className="mt-4">
                <h4 className="font-medium">必要アイテム</h4>
                <ul className="list-disc list-inside">
                  {selectedRecipe.requiredItems.map((item, index) => (
                    <li key={index} className="text-sm">
                      {item.quantity}個
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4">
                <h4 className="font-medium">合成結果</h4>
                <p className="text-sm">
                  基本成功率: {selectedRecipe.baseSuccessRate * 100}%
                </p>
                <p className="text-sm">
                  ランクアップ率: {selectedRecipe.rankUpRate * 100}%
                </p>
                <p className="text-sm">
                  ランクダウン率: {selectedRecipe.rankDownRate * 100}%
                </p>
                <p className="text-sm">
                  変化率: {selectedRecipe.transformRate * 100}%
                </p>
              </div>

              <Button
                className="mt-4 w-full"
                onClick={() => handleSynthesis(selectedRecipe.id)}
                disabled={synthesizing}
              >
                {synthesizing ? '合成中...' : '合成する'}
              </Button>
            </Card>
          ) : (
            <Card className="p-4">
              <p className="text-gray-600">レシピを選択してください</p>
            </Card>
          )}
        </div>
      </div>

      {/* 合成履歴 */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-2">合成履歴</h2>
        <div className="space-y-2">
          {history.map(attempt => (
            <Card key={attempt.id} className="p-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold">{attempt.recipe.name}</h3>
                  <p className="text-sm text-gray-600">
                    結果: {attempt.result} | 
                    日時: {new Date(attempt.timestamp).toLocaleString()}
                  </p>
                </div>
                {attempt.resultItem && (
                  <div className="text-right">
                    <p className="font-medium">{attempt.resultItem.name}</p>
                    <p className="text-sm text-gray-600">
                      レアリティ: {attempt.resultItem.rarity}
                    </p>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <Button onClick={() => router.back()}>戻る</Button>
      </div>
    </div>
  );
} 