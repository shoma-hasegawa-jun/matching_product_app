import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { shopService } from '../services/shopService';
import { Shop, ShopType } from '@/shared/models/Shop';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { toast } from 'react-hot-toast';

interface ShopScreenProps {
  characterId: string;
}

export const ShopScreen: React.FC<ShopScreenProps> = ({ characterId }) => {
  const { userId } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shops, setShops] = useState<Shop[]>([]);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [selectedTab, setSelectedTab] = useState<ShopType>('normal');
  const [bidAmount, setBidAmount] = useState<string>('');
  const [exchangeQuantity, setExchangeQuantity] = useState<string>('');

  useEffect(() => {
    const fetchShops = async () => {
      if (!userId || !characterId) return;

      try {
        setIsLoading(true);
        setError(null);

        const activeShops = await shopService.getActiveShops();
        setShops(activeShops);

        if (activeShops.length > 0) {
          setSelectedShop(activeShops[0]);
        }
      } catch (err) {
        setError('ショップの取得に失敗しました');
        console.error('Error fetching shops:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchShops();
  }, [userId, characterId]);

  const handleBuyItem = async (shopId: string, itemId: string, quantity: number) => {
    if (!userId) return;

    try {
      await shopService.buyItem(shopId, itemId, quantity, userId, characterId);
      toast.success('アイテムを購入しました');
      // ショップ情報を再取得
      const updatedShop = await shopService.getShop(shopId);
      if (updatedShop) {
        setSelectedShop(updatedShop);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '購入に失敗しました');
    }
  };

  const handleListItem = async (shopId: string, itemId: string, price: number, quantity: number) => {
    if (!userId) return;

    try {
      await shopService.listItem(shopId, itemId, price, quantity, userId);
      toast.success('アイテムを出品しました');
      // ショップ情報を再取得
      const updatedShop = await shopService.getShop(shopId);
      if (updatedShop) {
        setSelectedShop(updatedShop);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '出品に失敗しました');
    }
  };

  const handleBid = async (auctionId: string) => {
    if (!userId || !bidAmount) return;

    try {
      await shopService.bidOnAuction(auctionId, userId, parseInt(bidAmount));
      toast.success('入札しました');
      setBidAmount('');
      // ショップ情報を再取得
      if (selectedShop) {
        const updatedShop = await shopService.getShop(selectedShop.id);
        if (updatedShop) {
          setSelectedShop(updatedShop);
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '入札に失敗しました');
    }
  };

  const handleExchange = async (
    shopId: string,
    offeredItemId: string,
    requestedItemId: string,
    offeredQuantity: number,
    requestedQuantity: number
  ) => {
    if (!userId) return;

    try {
      await shopService.createExchangeOffer(
        shopId,
        offeredItemId,
        requestedItemId,
        offeredQuantity,
        requestedQuantity,
        userId
      );
      toast.success('交換オファーを作成しました');
      // ショップ情報を再取得
      const updatedShop = await shopService.getShop(shopId);
      if (updatedShop) {
        setSelectedShop(updatedShop);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '交換オファーの作成に失敗しました');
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
      <h1 className="text-2xl font-bold mb-6">ショップ</h1>

      <Tabs value={selectedTab} onValueChange={(value: string) => setSelectedTab(value as ShopType)}>
        <TabsList>
          <TabsTrigger value="normal">通常ショップ</TabsTrigger>
          <TabsTrigger value="rare">レアショップ</TabsTrigger>
          <TabsTrigger value="exchange">交換所</TabsTrigger>
          <TabsTrigger value="auction">オークション</TabsTrigger>
        </TabsList>

        <TabsContent value="normal">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {selectedShop?.items.map((item) => (
              <Card key={item.id}>
                <div className="p-4">
                  <h3 className="text-lg font-semibold">{item.item.name}</h3>
                  <p className="text-gray-600">{item.item.description}</p>
                  <p className="text-xl font-bold text-blue-600 mt-2">
                    {item.price} コイン
                  </p>
                  <p className="text-sm text-gray-500">
                    在庫: {item.quantity}
                  </p>
                  <Button
                    onClick={() => handleBuyItem(selectedShop.id, item.id, 1)}
                    className="mt-4"
                  >
                    購入
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="rare">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {selectedShop?.items.map((item) => (
              <Card key={item.id}>
                <div className="p-4">
                  <h3 className="text-lg font-semibold">{item.item.name}</h3>
                  <p className="text-gray-600">{item.item.description}</p>
                  <p className="text-xl font-bold text-purple-600 mt-2">
                    {item.price} コイン
                  </p>
                  <p className="text-sm text-gray-500">
                    在庫: {item.quantity}
                  </p>
                  <Button
                    onClick={() => handleBuyItem(selectedShop.id, item.id, 1)}
                    className="mt-4"
                  >
                    購入
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="exchange">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {selectedShop?.offers.map((offer) => (
              <Card key={offer.id}>
                <div className="p-4">
                  <h3 className="text-lg font-semibold">交換オファー</h3>
                  <div className="mt-2">
                    <p className="font-medium">提供アイテム:</p>
                    <p>{offer.offeredItem.name} x{offer.offeredQuantity}</p>
                  </div>
                  <div className="mt-2">
                    <p className="font-medium">希望アイテム:</p>
                    <p>{offer.requestedItem.name} x{offer.requestedQuantity}</p>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    出品者: {offer.sellerName}
                  </p>
                  <Button
                    onClick={() => handleExchange(
                      selectedShop.id,
                      offer.offeredItemId,
                      offer.requestedItemId,
                      offer.offeredQuantity,
                      offer.requestedQuantity
                    )}
                    className="mt-4"
                  >
                    交換する
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="auction">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {selectedShop?.auctions.map((auction) => (
              <Card key={auction.id}>
                <div className="p-4">
                  <h3 className="text-lg font-semibold">{auction.item.name}</h3>
                  <p className="text-gray-600">{auction.item.description}</p>
                  <div className="mt-2">
                    <p className="font-medium">現在の価格:</p>
                    <p className="text-xl font-bold text-green-600">
                      {auction.currentPrice} コイン
                    </p>
                  </div>
                  <div className="mt-2">
                    <p className="font-medium">最低入札額:</p>
                    <p className="text-lg text-orange-600">
                      {auction.minimumBid} コイン
                    </p>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    出品者: {auction.sellerName}
                  </p>
                  <p className="text-sm text-gray-500">
                    残り時間: {new Date(auction.expiresAt).toLocaleString()}
                  </p>
                  <div className="mt-4">
                    <Input
                      type="number"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      placeholder="入札額を入力"
                      min={auction.minimumBid}
                    />
                    <Button
                      onClick={() => handleBid(auction.id)}
                      className="mt-2"
                      disabled={!bidAmount || parseInt(bidAmount) < auction.minimumBid}
                    >
                      入札する
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <div className="mt-6">
        <Button
          onClick={() => router.push(`/character/${characterId}/inventory`)}
        >
          インベントリに戻る
        </Button>
      </div>
    </div>
  );
}; 