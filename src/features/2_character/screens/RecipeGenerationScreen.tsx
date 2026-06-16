import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { recipeGenerationService } from '../services/recipeGenerationService';
import { RecipeGenerationConfig, GeneratedRecipe } from '@/shared/models/RecipeGeneration';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { toast } from 'react-hot-toast';

interface RecipeGenerationScreenProps {
  characterId: string;
}

export default function RecipeGenerationScreen({ characterId }: RecipeGenerationScreenProps) {
  const router = useRouter();
  const { userId } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState<RecipeGenerationConfig>({
    strategy: 'random',
    minLevel: 1,
    maxLevel: 10,
    minProficiency: 1,
    maxProficiency: 10
  });
  const [generatedRecipe, setGeneratedRecipe] = useState<GeneratedRecipe | null>(null);
  const [history, setHistory] = useState<GeneratedRecipe[]>([]);

  useEffect(() => {
    if (!userId) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const savedConfig = await recipeGenerationService.getGenerationConfig(userId);
        if (savedConfig) {
          setConfig(savedConfig.config as unknown as RecipeGenerationConfig);
        }
        const recipeHistory = await recipeGenerationService.getRecipeHistory(userId);
        setHistory(recipeHistory as unknown as GeneratedRecipe[]);
      } catch (err) {
        setError('データの取得に失敗しました');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  const handleConfigChange = (field: keyof RecipeGenerationConfig, value: any) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleGenerateRecipe = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      await recipeGenerationService.saveGenerationConfig(userId, config);
      const recipe = await recipeGenerationService.generateRecipe(userId, config);
      setGeneratedRecipe(recipe);
      setHistory(prev => [recipe, ...prev].slice(0, 10));
      toast.success('レシピを生成しました');
    } catch (err) {
      setError('レシピの生成に失敗しました');
      console.error(err);
      toast.error('レシピの生成に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="text-center text-red-500">
        <p>{error}</p>
        <Button onClick={() => router.back()}>戻る</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">レシピ生成</h1>

      <Card className="mb-8">
        <h2 className="text-xl font-semibold mb-4">生成設定</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">戦略</label>
            <Select
              value={config.strategy}
              onValueChange={(value) => handleConfigChange('strategy', value)}
            >
              <option value="random">ランダム</option>
              <option value="balanced">バランス重視</option>
              <option value="specialized">特化型</option>
              <option value="experimental">実験的</option>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">最小レベル</label>
            <Input
              type="number"
              value={config.minLevel}
              onChange={(e) => handleConfigChange('minLevel', parseInt(e.target.value))}
              min={1}
              max={config.maxLevel}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">最大レベル</label>
            <Input
              type="number"
              value={config.maxLevel}
              onChange={(e) => handleConfigChange('maxLevel', parseInt(e.target.value))}
              min={config.minLevel}
              max={100}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">最小熟練度</label>
            <Input
              type="number"
              value={config.minProficiency}
              onChange={(e) => handleConfigChange('minProficiency', parseInt(e.target.value))}
              min={1}
              max={config.maxProficiency}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">最大熟練度</label>
            <Input
              type="number"
              value={config.maxProficiency}
              onChange={(e) => handleConfigChange('maxProficiency', parseInt(e.target.value))}
              min={config.minProficiency}
              max={100}
            />
          </div>
        </div>

        <div className="mt-4">
          <Button onClick={handleGenerateRecipe}>レシピを生成</Button>
        </div>
      </Card>

      {generatedRecipe && (
        <Card className="mb-8">
          <h2 className="text-xl font-semibold mb-4">生成されたレシピ</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p><span className="font-medium">名前:</span> {generatedRecipe.name}</p>
              <p><span className="font-medium">説明:</span> {generatedRecipe.description}</p>
              <p><span className="font-medium">成功率:</span> {(generatedRecipe.baseSuccessRate * 100).toFixed(1)}%</p>
              <p><span className="font-medium">コスト:</span> {generatedRecipe.cost}</p>
            </div>
            <div>
              <p><span className="font-medium">必要レベル:</span> {generatedRecipe.requiredLevel}</p>
              <p><span className="font-medium">必要熟練度:</span> {generatedRecipe.requiredProficiency}</p>
              <p><span className="font-medium">複雑さ:</span> {generatedRecipe.complexity}</p>
              <p><span className="font-medium">一意性:</span> {generatedRecipe.uniqueness}</p>
              <p><span className="font-medium">バランス:</span> {generatedRecipe.balance}</p>
            </div>
          </div>
        </Card>
      )}

      {history.length > 0 && (
        <Card>
          <h2 className="text-xl font-semibold mb-4">生成履歴</h2>
          <div className="space-y-4">
            {history.map((recipe) => (
              <div key={recipe.id} className="border-b pb-4">
                <p><span className="font-medium">名前:</span> {recipe.name}</p>
                <p><span className="font-medium">成功率:</span> {(recipe.baseSuccessRate * 100).toFixed(1)}%</p>
                <p><span className="font-medium">コスト:</span> {recipe.cost}</p>
                <p><span className="font-medium">複雑さ:</span> {recipe.complexity}</p>
                <p><span className="font-medium">一意性:</span> {recipe.uniqueness}</p>
                <p><span className="font-medium">バランス:</span> {recipe.balance}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="mt-4">
        <Button onClick={() => router.back()}>戻る</Button>
      </div>
    </div>
  );
} 