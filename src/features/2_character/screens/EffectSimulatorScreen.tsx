"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { effectSimulatorService } from '../services/effectSimulatorService';
import { LoadingSpinner } from '@/shared/components/loading-spinner';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/shared/components/input';
import { Select } from '@/shared/components/select';
import { toast } from 'react-hot-toast';
import { Effect } from '@/shared/models/Effect';
import { EffectCombination, SimulatorResult } from '@/shared/models/EffectSimulator';

export default function EffectSimulatorScreen() {
  const router = useRouter();
  const { userId } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [effects, setEffects] = useState<Effect[]>([]);
  const [selectedEffect1, setSelectedEffect1] = useState<Effect | null>(null);
  const [selectedEffect2, setSelectedEffect2] = useState<Effect | null>(null);
  const [characterLevel, setCharacterLevel] = useState('1');
  const [itemLevel, setItemLevel] = useState('1');
  const [simulationResult, setSimulationResult] = useState<SimulatorResult | null>(null);
  const [combinationResult, setCombinationResult] = useState<EffectCombination | null>(null);
  const [simulationCount, setSimulationCount] = useState('1000');

  useEffect(() => {
    fetchEffects();
  }, []);

  const fetchEffects = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/effects');
      if (!response.ok) {
        throw new Error('効果の取得に失敗しました');
      }
      const effectsData: Effect[] = await response.json();
      setEffects(effectsData);
    } catch (err) {
      setError('効果の取得に失敗しました');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulate = async () => {
    if (!selectedEffect1 || !selectedEffect2) {
      toast.error('効果を2つ選択してください');
      return;
    }

    try {
      setLoading(true);
      const result = await effectSimulatorService.simulateCombination(
        selectedEffect1,
        selectedEffect2,
        parseInt(characterLevel),
        parseInt(itemLevel)
      );
      setCombinationResult(result);
    } catch (err) {
      toast.error('シミュレーションに失敗しました');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunMultipleSimulations = async () => {
    if (!selectedEffect1 || !selectedEffect2) {
      toast.error('効果を2つ選択してください');
      return;
    }

    try {
      setLoading(true);
      const result = await effectSimulatorService.runMultipleSimulations(
        selectedEffect1,
        selectedEffect2,
        parseInt(characterLevel),
        parseInt(itemLevel),
        parseInt(simulationCount)
      );
      setSimulationResult(result as any);
    } catch (err) {
      toast.error('シミュレーションに失敗しました');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">効果組み合わせシミュレーター</h1>

      {/* シミュレーター設定 */}
      <Card className="mb-6">
        <h2 className="text-xl font-semibold mb-4">シミュレーター設定</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">効果1</label>
            <Select
              value={selectedEffect1?.id || ''}
              onChange={(e) => {
                const effect = effects.find(ef => ef.id === e.target.value);
                setSelectedEffect1(effect || null);
              }}
            >
              <option value="">選択してください</option>
              {effects.map(effect => (
                <option key={effect.id} value={effect.id}>
                  {effect.type} (値: {effect.value}, 持続時間: {effect.duration}秒)
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">効果2</label>
            <Select
              value={selectedEffect2?.id || ''}
              onChange={(e) => {
                const effect = effects.find(ef => ef.id === e.target.value);
                setSelectedEffect2(effect || null);
              }}
            >
              <option value="">選択してください</option>
              {effects.map(effect => (
                <option key={effect.id} value={effect.id}>
                  {effect.type} (値: {effect.value}, 持続時間: {effect.duration}秒)
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">キャラクターレベル</label>
            <Input
              type="number"
              value={characterLevel}
              onChange={(e) => setCharacterLevel(e.target.value)}
              min="1"
              max="100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">アイテムレベル</label>
            <Input
              type="number"
              value={itemLevel}
              onChange={(e) => setItemLevel(e.target.value)}
              min="1"
              max="100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">シミュレーション回数</label>
            <Input
              type="number"
              value={simulationCount}
              onChange={(e) => setSimulationCount(e.target.value)}
              min="100"
              max="10000"
              step="100"
            />
          </div>
        </div>
        <div className="mt-4 flex space-x-2">
          <Button onClick={handleSimulate}>シミュレート</Button>
          <Button onClick={handleRunMultipleSimulations}>複数回シミュレート</Button>
        </div>
      </Card>

      {/* シミュレーション結果 */}
      {combinationResult && (
        <Card className="mb-6">
          <h2 className="text-xl font-semibold mb-4">シミュレーション結果</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium mb-2">組み合わせ結果</h3>
              <p>効果値: {combinationResult.result.value}</p>
              <p>持続時間: {combinationResult.result.duration}秒</p>
              <p>クールタイム: {combinationResult.result.cooldown}秒</p>
            </div>
            <div>
              <h3 className="font-medium mb-2">正確度と成功率</h3>
              <p>正確度: {(combinationResult.accuracy * 100).toFixed(1)}%</p>
              <p>成功率: {(combinationResult.successRate * 100).toFixed(1)}%</p>
            </div>
            {combinationResult.specialEffects.length > 0 && (
              <div>
                <h3 className="font-medium mb-2">特殊効果</h3>
                <ul className="list-disc list-inside">
                  {combinationResult.specialEffects.map((effect, index) => (
                    <li key={index}>{effect}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* 複数回シミュレーション結果 */}
      {simulationResult && (
        <Card>
          <h2 className="text-xl font-semibold mb-4">複数回シミュレーション結果</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium mb-2">統計情報</h3>
              <p>平均正確度: {(simulationResult.averageAccuracy * 100).toFixed(1)}%</p>
              <p>平均成功率: {(simulationResult.averageSuccessRate * 100).toFixed(1)}%</p>
              <p>特殊効果発生率: {(simulationResult.specialEffectRate * 100).toFixed(1)}%</p>
            </div>
            <div>
              <h3 className="font-medium mb-2">最良の結果</h3>
              <p>効果値: {simulationResult.bestResult.value}</p>
              <p>持続時間: {simulationResult.bestResult.duration}秒</p>
              <p>クールタイム: {simulationResult.bestResult.cooldown}秒</p>
            </div>
            <div>
              <h3 className="font-medium mb-2">最悪の結果</h3>
              <p>効果値: {simulationResult.worstResult.value}</p>
              <p>持続時間: {simulationResult.worstResult.duration}秒</p>
              <p>クールタイム: {simulationResult.worstResult.cooldown}秒</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
} 