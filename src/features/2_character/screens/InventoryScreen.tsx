import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { itemService } from '../services/itemService';
import { Item, ITEM_TYPES, ITEM_RARITIES } from '@/shared/models/Item';
import { LoadingSpinner } from '@/shared/components/loading-spinner';

interface InventoryScreenProps {
  characterId: string;
}

export default function InventoryScreen({ characterId }: InventoryScreenProps) {
  const { userId } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inventory, setInventory] = useState<{
    item: Item;
    quantity: number;
  }[]>([]);
  const [equipment, setEquipment] = useState<{
    item: Item;
    slot: string;
  }[]>([]);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [selectedQuantity, setSelectedQuantity] = useState(1);

  useEffect(() => {
    const fetchInventory = async () => {
      if (!userId) return;

      try {
        setIsLoading(true);
        const [inventoryData, equipmentData] = await Promise.all([
          itemService.getCharacterInventory(characterId),
          itemService.getCharacterEquipment(characterId)
        ]);
        setInventory(inventoryData);
        setEquipment(equipmentData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'インベントリの取得に失敗しました');
      } finally {
        setIsLoading(false);
      }
    };

    fetchInventory();
  }, [userId, characterId]);

  const handleUseItem = async (itemId: string) => {
    try {
      await itemService.useItem(characterId, itemId);
      // インベントリを更新
      const [inventoryData, equipmentData] = await Promise.all([
        itemService.getCharacterInventory(characterId),
        itemService.getCharacterEquipment(characterId)
      ]);
      setInventory(inventoryData);
      setEquipment(equipmentData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'アイテムの使用に失敗しました');
    }
  };

  const handleEquipItem = async (itemId: string, slot: string) => {
    try {
      await itemService.equipItem(characterId, itemId, slot);
      // 装備を更新
      const equipmentData = await itemService.getCharacterEquipment(characterId);
      setEquipment(equipmentData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'アイテムの装備に失敗しました');
    }
  };

  const handleSellItem = async (itemId: string, quantity: number) => {
    try {
      const sellPrice = await itemService.sellItem(characterId, itemId, quantity);
      // インベントリを更新
      const inventoryData = await itemService.getCharacterInventory(characterId);
      setInventory(inventoryData);
      alert(`${sellPrice}コインを獲得しました！`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'アイテムの売却に失敗しました');
    }
  };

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

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">インベントリ</h1>

      {/* 装備品 */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">装備品</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {equipment.map((eq) => (
            <div
              key={eq.slot}
              className="border rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center space-x-2">
                <img
                  src={eq.item.iconUrl}
                  alt={eq.item.name}
                  className="w-12 h-12 object-cover rounded"
                />
                <div>
                  <p className="font-medium">{eq.item.name}</p>
                  <p className="text-sm text-gray-500">{eq.slot}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* インベントリ */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">所持アイテム</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {inventory.map((inv) => (
            <div
              key={inv.item.id}
              className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedItem(inv.item)}
            >
              <div className="flex items-center space-x-2">
                <img
                  src={inv.item.iconUrl}
                  alt={inv.item.name}
                  className="w-12 h-12 object-cover rounded"
                />
                <div>
                  <p className="font-medium">{inv.item.name}</p>
                  <p className="text-sm text-gray-500">
                    {ITEM_TYPES[inv.item.type].name}
                  </p>
                  <p className="text-sm text-gray-500">
                    所持数: {inv.quantity}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* アイテム詳細モーダル */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center space-x-4 mb-4">
              <img
                src={selectedItem.iconUrl}
                alt={selectedItem.name}
                className="w-16 h-16 object-cover rounded"
              />
              <div>
                <h3 className="text-xl font-bold">{selectedItem.name}</h3>
                <p className="text-sm text-gray-500">
                  {ITEM_TYPES[selectedItem.type].name}
                </p>
                <p className="text-sm text-gray-500">
                  レアリティ: {ITEM_RARITIES[selectedItem.rarity].name}
                </p>
              </div>
            </div>

            <p className="text-gray-600 mb-4">{selectedItem.description}</p>

            {selectedItem.effects.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium mb-2">効果</h4>
                <ul className="list-disc list-inside">
                  {selectedItem.effects.map((effect, index) => (
                    <li key={index} className="text-gray-600">
                      {effect.type === 'buff' && `+${effect.value}%`}
                      {effect.type === 'debuff' && `-${effect.value}%`}
                      {effect.type === 'heal' && `${effect.value}回復`}
                      {effect.type === 'exp' && `経験値+${effect.value}`}
                      {effect.type === 'currency' && `${effect.value}コイン`}
                      {effect.duration && `（${effect.duration}秒）`}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex justify-end space-x-2">
              {selectedItem.type === 'consumable' && (
                <button
                  onClick={() => handleUseItem(selectedItem.id)}
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                >
                  使用する
                </button>
              )}

              {selectedItem.type === 'equipment' && (
                <button
                  onClick={() => handleEquipItem(selectedItem.id, 'main')}
                  className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                >
                  装備する
                </button>
              )}

              <button
                onClick={() => {
                  setSelectedQuantity(1);
                  setSelectedItem(null);
                }}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                閉じる
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 