import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { inventoryService } from '../services/inventoryService';
import { LoadingSpinner } from '@/shared/components/loading-spinner';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/shared/components/input';
import { Textarea } from '@/shared/components/textarea';
import { toast } from 'react-hot-toast';
import { InventoryItem, InventoryAlert, InventoryTransaction, InventoryStats } from '@/shared/models/Inventory';

export default function InventoryManagementScreen() {
  const { userId } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [alerts, setAlerts] = useState<InventoryAlert[]>([]);
  const [stats, setStats] = useState<InventoryStats | null>(null);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [items, alertsData, statsData] = await Promise.all([
        inventoryService.getInventoryItems(),
        inventoryService.getAlerts(false),
        inventoryService.getInventoryStats()
      ]);
      setInventoryItems(items);
      setAlerts(alertsData);
      setStats(statsData);
    } catch (err) {
      setError('データの取得に失敗しました');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateInventory = async (type: 'restock' | 'sale' | 'adjustment' | 'return') => {
    if (!selectedItem || !userId) return;

    try {
      const quantityNum = parseInt(quantity);
      if (isNaN(quantityNum) || quantityNum <= 0) {
        toast.error('有効な数量を入力してください');
        return;
      }

      await inventoryService.updateInventory(
        selectedItem.itemId,
        quantityNum,
        type,
        reason,
        userId
      );

      toast.success('在庫を更新しました');
      setQuantity('');
      setReason('');
      setSelectedItem(null);
      fetchData();
    } catch (err) {
      toast.error('在庫の更新に失敗しました');
      console.error(err);
    }
  };

  const handleMarkAlertAsRead = async (alertId: string) => {
    try {
      await inventoryService.markAlertAsRead(alertId);
      setAlerts(alerts.filter(alert => alert.id !== alertId));
      toast.success('アラートを既読にしました');
    } catch (err) {
      toast.error('アラートの更新に失敗しました');
      console.error(err);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">在庫管理</h1>

      {/* 在庫統計 */}
      {stats && (
        <Card className="mb-6">
          <h2 className="text-xl font-semibold mb-4">在庫統計</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-gray-600">総アイテム数</p>
              <p className="text-2xl font-bold">{stats.totalItems}</p>
            </div>
            <div>
              <p className="text-gray-600">総在庫価値</p>
              <p className="text-2xl font-bold">{stats.totalValue.toLocaleString()}円</p>
            </div>
            <div>
              <p className="text-gray-600">在庫不足アイテム</p>
              <p className="text-2xl font-bold text-red-500">{stats.lowStockItems}</p>
            </div>
            <div>
              <p className="text-gray-600">在庫切れアイテム</p>
              <p className="text-2xl font-bold text-red-500">{stats.outOfStockItems}</p>
            </div>
          </div>
        </Card>
      )}

      {/* アラート */}
      {alerts.length > 0 && (
        <Card className="mb-6">
          <h2 className="text-xl font-semibold mb-4">アラート</h2>
          <div className="space-y-2">
            {alerts.map(alert => (
              <div key={alert.id} className="flex items-center justify-between p-2 bg-red-50 rounded">
                <p className="text-red-700">{alert.message}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleMarkAlertAsRead(alert.id)}
                >
                  既読にする
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 在庫一覧 */}
      <Card className="mb-6">
        <h2 className="text-xl font-semibold mb-4">在庫一覧</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="p-2 text-left">アイテム名</th>
                <th className="p-2 text-left">在庫数</th>
                <th className="p-2 text-left">ステータス</th>
                <th className="p-2 text-left">最終更新</th>
                <th className="p-2 text-left">操作</th>
              </tr>
            </thead>
            <tbody>
              {inventoryItems.map(item => (
                <tr key={item.id} className="border-t">
                  <td className="p-2">{item.item.name}</td>
                  <td className="p-2">{item.quantity}</td>
                  <td className="p-2">
                    <span className={`px-2 py-1 rounded text-sm ${
                      item.status === 'out_of_stock' ? 'bg-red-100 text-red-700' :
                      item.status === 'low_stock' ? 'bg-yellow-100 text-yellow-700' :
                      item.status === 'overstocked' ? 'bg-blue-100 text-blue-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {item.status === 'out_of_stock' ? '在庫切れ' :
                       item.status === 'low_stock' ? '在庫不足' :
                       item.status === 'overstocked' ? '過剰在庫' :
                       '在庫あり'}
                    </span>
                  </td>
                  <td className="p-2">{new Date(item.lastUpdatedAt).toLocaleDateString()}</td>
                  <td className="p-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedItem(item)}
                    >
                      在庫更新
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 在庫更新モーダル */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <Card className="w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-4">
              {selectedItem.item.name}の在庫更新
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">数量</label>
                <Input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="数量を入力"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">理由</label>
                <Textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="理由を入力（任意）"
                />
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  onClick={() => handleUpdateInventory('restock')}
                >
                  入庫
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleUpdateInventory('sale')}
                >
                  出庫
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleUpdateInventory('adjustment')}
                >
                  調整
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleUpdateInventory('return')}
                >
                  返品
                </Button>
              </div>
              <Button
                variant="ghost"
                onClick={() => setSelectedItem(null)}
              >
                キャンセル
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
} 