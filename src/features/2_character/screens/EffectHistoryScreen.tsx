"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { effectHistoryService } from '../services/effectHistoryService';
import { LoadingSpinner } from '@/shared/components/loading-spinner';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/input';
import { Select } from '@/shared/components/select';
import { toast } from 'react-hot-toast';
import { EffectHistory, EffectHistoryStats, EffectHistoryFilter } from '@/shared/models/EffectHistory';
import { EFFECT_TYPES } from '@/shared/models/ItemEffect';

interface EffectHistoryScreenProps {
  characterId: string;
}

export default function EffectHistoryScreen({ characterId }: EffectHistoryScreenProps) {
  const router = useRouter();
  const { userId } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<EffectHistoryStats | null>(null);
  const [history, setHistory] = useState<EffectHistory[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<EffectHistoryFilter>({});

  useEffect(() => {
    if (!userId) return;
    fetchData();
  }, [userId, characterId, page, filter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsData, historyData] = await Promise.all([
        effectHistoryService.getStats(userId!, characterId),
        effectHistoryService.getHistory(userId!, characterId, filter, page),
      ]);
      setStats(statsData);
      setHistory(historyData.history);
      setTotal(historyData.total);
    } catch (err) {
      setError('データの取得に失敗しました');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field: keyof EffectHistoryFilter, value: any) => {
    setFilter(prev => ({ ...prev, [field]: value }));
    setPage(1);
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">効果組み合わせ履歴</h1>

      {/* 統計情報 */}
      {stats && (
        <Card className="mb-6">
          <h2 className="text-xl font-semibold mb-4">統計情報</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600">総組み合わせ数</p>
              <p className="text-2xl font-bold">{stats.totalCombinations}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">成功率</p>
              <p className="text-2xl font-bold">{(stats.successRate * 100).toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">平均正確度</p>
              <p className="text-2xl font-bold">{(stats.averageAccuracy * 100).toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">特殊効果発生率</p>
              <p className="text-2xl font-bold">{(stats.specialEffectRate * 100).toFixed(1)}%</p>
            </div>
          </div>
        </Card>
      )}

      {/* フィルター */}
      <Card className="mb-6">
        <h2 className="text-xl font-semibold mb-4">フィルター</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">開始日</label>
            <Input
              type="date"
              value={filter.startDate?.toISOString().split('T')[0] || ''}
              onChange={(e) => handleFilterChange('startDate', e.target.value ? new Date(e.target.value) : undefined)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">終了日</label>
            <Input
              type="date"
              value={filter.endDate?.toISOString().split('T')[0] || ''}
              onChange={(e) => handleFilterChange('endDate', e.target.value ? new Date(e.target.value) : undefined)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">最小正確度</label>
            <Input
              type="number"
              value={filter.minAccuracy || ''}
              onChange={(e) => handleFilterChange('minAccuracy', e.target.value ? parseFloat(e.target.value) : undefined)}
              min="0"
              max="1"
              step="0.1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">特殊効果</label>
            <Select
              value={filter.hasSpecialEffects ? 'true' : 'false'}
              onChange={(e) => handleFilterChange('hasSpecialEffects', e.target.value === 'true')}
            >
              <option value="">すべて</option>
              <option value="true">あり</option>
              <option value="false">なし</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* 履歴一覧 */}
      <Card>
        <h2 className="text-xl font-semibold mb-4">履歴一覧</h2>
        <div className="space-y-4">
          {history.map((item) => (
            <div key={item.id} className="border-b pb-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium">組み合わせ</p>
                  <ul className="list-disc list-inside">
                    {item.combination.effects.map((effect, index) => (
                      <li key={index}>{EFFECT_TYPES[effect.type as keyof typeof EFFECT_TYPES].name}</li>
                    ))}
                  </ul>
                </div>
                <div className="text-right">
                  <p>正確度: {(item.result.accuracy * 100).toFixed(1)}%</p>
                  <p>成功: {item.result.success ? '○' : '×'}</p>
                </div>
              </div>
              {item.result.specialEffects.length > 0 && (
                <div className="mt-2">
                  <p className="font-medium">特殊効果</p>
                  <ul className="list-disc list-inside">
                    {item.result.specialEffects.map((effect, index) => (
                      <li key={index}>{effect}</li>
                    ))}
                  </ul>
                </div>
              )}
              {item.result.notes && (
                <p className="mt-2 text-sm text-gray-600">{item.result.notes}</p>
              )}
              <p className="mt-2 text-sm text-gray-500">
                {new Date(item.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>

        {/* ページネーション */}
        {total > 0 && (
          <div className="mt-4 flex justify-center space-x-2">
            <Button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              前へ
            </Button>
            <span className="py-2">
              {page} / {Math.ceil(total / 20)}
            </span>
            <Button
              onClick={() => setPage(p => Math.min(Math.ceil(total / 20), p + 1))}
              disabled={page >= Math.ceil(total / 20)}
            >
              次へ
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
} 