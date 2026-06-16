import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { shopUpdateService } from '../services/shopUpdateService';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { toast } from 'react-hot-toast';
import { ShopUpdate, ShopUpdateConfig, UPDATE_STRATEGIES, UPDATE_INTERVALS, PRICE_RANGES, RARITY_DISTRIBUTIONS, UpdateStrategy } from '@/shared/models/ShopUpdate';

interface ShopUpdateScreenProps {
  shopId: string;
}

export default function ShopUpdateScreen({ shopId }: ShopUpdateScreenProps) {
  const router = useRouter();
  const { userId } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState<ShopUpdateConfig>({
    strategy: UPDATE_STRATEGIES.BALANCED,
    updateInterval: UPDATE_INTERVALS.NORMAL,
    itemCount: 5,
    priceRange: PRICE_RANGES.STANDARD,
    rarityDistribution: RARITY_DISTRIBUTIONS.BALANCED,
    specialEventChance: 0.1,
  });
  const [lastUpdate, setLastUpdate] = useState<ShopUpdate | null>(null);
  const [updateHistory, setUpdateHistory] = useState<ShopUpdate[]>([]);

  useEffect(() => {
    fetchUpdateConfig();
    fetchUpdateHistory();
  }, [shopId]);

  const fetchUpdateConfig = async () => {
    try {
      setLoading(true);
      const updateConfig = await shopUpdateService.getConfig(shopId);
      if (updateConfig) {
        setConfig(updateConfig.config as ShopUpdateConfig);
        setLastUpdate(updateConfig);
      }
    } catch (err) {
      setError('更新設定の取得に失敗しました');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUpdateHistory = async () => {
    try {
      const history = await shopUpdateService.getUpdateHistory(shopId);
      setUpdateHistory(history);
    } catch (err) {
      console.error('更新履歴の取得に失敗しました:', err);
    }
  };

  const handleSaveConfig = async () => {
    try {
      setLoading(true);
      await shopUpdateService.saveConfig(shopId, config);
      toast.success('更新設定を保存しました');
      await fetchUpdateConfig();
    } catch (err) {
      toast.error('更新設定の保存に失敗しました');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteUpdate = async () => {
    try {
      setLoading(true);
      const result = await shopUpdateService.executeUpdate(shopId);
      toast.success('ショップを更新しました');
      await fetchUpdateConfig();
      await fetchUpdateHistory();
    } catch (err) {
      toast.error('ショップの更新に失敗しました');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">ショップ更新設定</h1>

      {/* 更新設定 */}
      <Card className="mb-6">
        <h2 className="text-xl font-semibold mb-4">更新設定</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">更新戦略</label>
            <Select
              value={config.strategy}
              onValueChange={(value: UpdateStrategy) => setConfig({ ...config, strategy: value })}
            >
              {Object.entries(UPDATE_STRATEGIES).map(([key, value]) => (
                <option key={key} value={value}>
                  {key}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">更新間隔（分）</label>
            <Select
              value={String(config.updateInterval)}
              onValueChange={(value) => setConfig({ ...config, updateInterval: parseInt(value) })}
            >
              {Object.entries(UPDATE_INTERVALS).map(([key, value]) => (
                <option key={key} value={value}>
                  {key} ({value}分)
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">更新アイテム数</label>
            <Input
              type="number"
              value={config.itemCount}
              onChange={(e) => setConfig({ ...config, itemCount: parseInt(e.target.value) })}
              min="1"
              max="20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">価格範囲</label>
            <Select
              value={JSON.stringify(config.priceRange)}
              onValueChange={(value) => setConfig({ ...config, priceRange: JSON.parse(value) })}
            >
              {Object.entries(PRICE_RANGES).map(([key, value]) => (
                <option key={key} value={JSON.stringify(value)}>
                  {key} ({value.min} - {value.max})
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">レアリティ分布</label>
            <Select
              value={JSON.stringify(config.rarityDistribution)}
              onValueChange={(value) => setConfig({ ...config, rarityDistribution: JSON.parse(value) })}
            >
              {Object.entries(RARITY_DISTRIBUTIONS).map(([key, value]) => (
                <option key={key} value={JSON.stringify(value)}>
                  {key}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">特殊イベント確率</label>
            <Input
              type="number"
              value={config.specialEventChance}
              onChange={(e) => setConfig({ ...config, specialEventChance: parseFloat(e.target.value) })}
              min="0"
              max="1"
              step="0.1"
            />
          </div>
        </div>
        <div className="mt-4 flex space-x-2">
          <Button onClick={handleSaveConfig}>設定を保存</Button>
          <Button onClick={handleExecuteUpdate}>今すぐ更新</Button>
        </div>
      </Card>

      {/* 最終更新情報 */}
      {lastUpdate && (
        <Card className="mb-6">
          <h2 className="text-xl font-semibold mb-4">最終更新情報</h2>
          <div className="space-y-2">
            <p>最終更新: {new Date(lastUpdate.lastUpdate).toLocaleString()}</p>
            <p>次回更新: {new Date(lastUpdate.nextUpdate).toLocaleString()}</p>
            <p>更新アイテム数: {lastUpdate.updatedItems.length}</p>
          </div>
        </Card>
      )}

      {/* 更新履歴 */}
      {updateHistory.length > 0 && (
        <Card>
          <h2 className="text-xl font-semibold mb-4">更新履歴</h2>
          <div className="space-y-4">
            {updateHistory.map((update) => (
              <div key={update.id} className="border-b pb-4">
                <p>更新日時: {new Date(update.lastUpdate).toLocaleString()}</p>
                <p>更新アイテム数: {update.updatedItems.length}</p>
                <div className="mt-2">
                  <h3 className="font-medium">更新されたアイテム:</h3>
                  <ul className="list-disc list-inside">
                    {update.updatedItems.map((item, index) => (
                      <li key={index}>
                        ID: {item.itemId} - 価格: {item.oldPrice} → {item.newPrice} - 在庫: {item.oldStock} → {item.newStock}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
} 