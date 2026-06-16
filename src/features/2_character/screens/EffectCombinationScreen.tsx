"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { effectCombinationService } from '../services/effectCombinationService';
import { ItemEffect } from '@/shared/models/ItemEffect';
import { EffectCombination, EffectCombinationResult } from '@/shared/models/ItemEffectCombination';
import { LoadingSpinner } from '@/shared/components/loading-spinner';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select } from '@/shared/components/select';
import { Input } from '@/shared/components/input';
import { toast } from 'react-hot-toast';

interface EffectCombinationScreenProps {
  characterId: string;
}

export default function EffectCombinationScreen({ characterId }: EffectCombinationScreenProps) {
  const router = useRouter();
  const { userId } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<EffectCombination[]>([]);
  const [effect1, setEffect1] = useState<ItemEffect>({
    type: 'buff',
    value: 0,
    duration: 0,
    target: 'self',
    description: ''
  });
  const [effect2, setEffect2] = useState<ItemEffect>({
    type: 'buff',
    value: 0,
    duration: 0,
    target: 'self',
    description: ''
  });
  const [result, setResult] = useState<EffectCombinationResult | null>(null);
  const [combining, setCombining] = useState(false);

  useEffect(() => {
    if (!userId) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const combinationHistory = await effectCombinationService.getCombinationHistory(userId);
        setHistory(combinationHistory);
      } catch (err) {
        setError(err instanceof Error ? err.message : '組み合わせ履歴の取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  const handleEffect1Change = (field: keyof ItemEffect, value: string | number) => {
    setEffect1(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleEffect2Change = (field: keyof ItemEffect, value: string | number) => {
    setEffect2(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCombine = async () => {
    if (!userId) return;

    try {
      setCombining(true);
      const combinationResult = await effectCombinationService.combineEffects(effect1, effect2, userId);
      setResult(combinationResult);
      toast.success('効果の組み合わせに成功しました');
      
      // 履歴を更新
      const updatedHistory = await effectCombinationService.getCombinationHistory(userId);
      setHistory(updatedHistory);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '効果の組み合わせに失敗しました');
    } finally {
      setCombining(false);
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
      <h1 className="text-2xl font-bold mb-4">効果の組み合わせ</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 効果1の設定 */}
        <Card className="p-4">
          <h2 className="text-xl font-semibold mb-2">効果1</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">効果の種類</label>
              <Select
                value={effect1.type}
                onChange={(e) => handleEffect1Change('type', e.target.value)}
              >
                <option value="buff">バフ</option>
                <option value="debuff">デバフ</option>
                <option value="heal">回復</option>
                <option value="exp">経験値</option>
                <option value="currency">通貨</option>
                <option value="proficiency">熟練度</option>
                <option value="matching">マッチング</option>
                <option value="quest">クエスト</option>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">効果量</label>
              <Input
                type="number"
                value={effect1.value}
                onChange={(e) => handleEffect1Change('value', parseFloat(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">持続時間（秒）</label>
              <Input
                type="number"
                value={effect1.duration}
                onChange={(e) => handleEffect1Change('duration', parseInt(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">対象</label>
              <Select
                value={effect1.target}
                onChange={(e) => handleEffect1Change('target', e.target.value)}
              >
                <option value="self">自身</option>
                <option value="party">パーティー</option>
                <option value="enemy">敵</option>
                <option value="matching">マッチング</option>
                <option value="quest">クエスト</option>
              </Select>
            </div>
          </div>
        </Card>

        {/* 効果2の設定 */}
        <Card className="p-4">
          <h2 className="text-xl font-semibold mb-2">効果2</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">効果の種類</label>
              <Select
                value={effect2.type}
                onChange={(e) => handleEffect2Change('type', e.target.value)}
              >
                <option value="buff">バフ</option>
                <option value="debuff">デバフ</option>
                <option value="heal">回復</option>
                <option value="exp">経験値</option>
                <option value="currency">通貨</option>
                <option value="proficiency">熟練度</option>
                <option value="matching">マッチング</option>
                <option value="quest">クエスト</option>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">効果量</label>
              <Input
                type="number"
                value={effect2.value}
                onChange={(e) => handleEffect2Change('value', parseFloat(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">持続時間（秒）</label>
              <Input
                type="number"
                value={effect2.duration}
                onChange={(e) => handleEffect2Change('duration', parseInt(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">対象</label>
              <Select
                value={effect2.target}
                onChange={(e) => handleEffect2Change('target', e.target.value)}
              >
                <option value="self">自身</option>
                <option value="party">パーティー</option>
                <option value="enemy">敵</option>
                <option value="matching">マッチング</option>
                <option value="quest">クエスト</option>
              </Select>
            </div>
          </div>
        </Card>
      </div>

      {/* 組み合わせボタン */}
      <div className="mt-4 text-center">
        <Button
          onClick={handleCombine}
          disabled={combining}
          className="w-full md:w-auto"
        >
          {combining ? '組み合わせ中...' : '効果を組み合わせる'}
        </Button>
      </div>

      {/* 組み合わせ結果 */}
      {result && (
        <Card className="mt-4 p-4">
          <h2 className="text-xl font-semibold mb-2">組み合わせ結果</h2>
          <div className="space-y-2">
            <p>
              <span className="font-medium">相性:</span>{' '}
              {result.compatibility === 'synergy' ? '相乗効果' :
               result.compatibility === 'neutral' ? '中立' : '競合'}
            </p>
            <p>
              <span className="font-medium">効果倍率:</span>{' '}
              {result.multiplier}x
            </p>
            <p>
              <span className="font-medium">持続時間調整:</span>{' '}
              {result.durationModifier}x
            </p>
            {result.specialEffect && (
              <div className="mt-2 p-2 bg-primary/10 rounded">
                <p className="font-medium">特殊効果</p>
                <p>{result.specialEffect.description}</p>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* 組み合わせ履歴 */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-2">組み合わせ履歴</h2>
        <div className="space-y-2">
          {history.map((combo, index) => (
            <Card key={index} className="p-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium">
                    {combo.effect1.type} + {combo.effect2.type}
                  </p>
                  <p className="text-sm text-gray-600">
                    相性: {combo.compatibility} | 
                    倍率: {combo.multiplier}x | 
                    持続時間: {combo.durationModifier}x
                  </p>
                </div>
                {combo.specialEffect && (
                  <div className="text-right">
                    <p className="font-medium">特殊効果</p>
                    <p className="text-sm text-gray-600">
                      {combo.specialEffect.description}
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