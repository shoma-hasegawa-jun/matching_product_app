"use client";

import React from 'react';
import { AuctionItem } from '../components/AuctionItem';
import { NotificationList } from '../components/NotificationList';
import { AuctionFilters, type AuctionFilters as AuctionFiltersType } from '../components/AuctionFilters';
import {
  createInitialAuctionState,
  createAuction,
  placeBid,
  endAuction,
  cancelAuction,
  endExpiredAuctions,
  addToFavorites,
  removeFromFavorites,
  setFavoriteSortOrder,
  setFavoriteFilters,
  removeFavorites,
  getFilteredFavorites,
  createNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  checkPriceAlerts,
  type AuctionState,
  type AuctionItem as AuctionItemType,
  type AuctionCategory,
  type SortOrder,
  type NotificationPriority,
  setPriceAlert,
  exportNotifications,
  importNotifications,
} from '../logic/auction-system';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, ArrowUpDown, Search, Trash2, Bell } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PriceAlertForm } from '../components/PriceAlertForm';
import { PriceAlertList } from '../components/PriceAlertList';
import { NotificationHistory } from '../components/NotificationHistory';

const categories: AuctionCategory[] = [
  "ボードゲーム",
  "カードゲーム",
  "ミニチュア",
  "アクセサリー",
  "その他"
];

export const AuctionScreen: React.FC = () => {
  const [auctionState, setAuctionState] = React.useState<AuctionState>(
    createInitialAuctionState()
  );
  const [isCreateDialogOpen, setIsCreateDialogOpen] = React.useState(false);
  const [filters, setFilters] = React.useState<AuctionFiltersType>({
    searchQuery: "",
    category: "すべて",
    minPrice: 0,
    maxPrice: 100000,
    sortBy: "newest",
  });
  const { toast } = useToast();
  const [isPriceAlertDialogOpen, setIsPriceAlertDialogOpen] = React.useState(false);
  const [selectedAuctionId, setSelectedAuctionId] = React.useState<string | null>(null);

  // モックユーザーID（実際の実装では認証システムから取得）
  const currentUserId = "user1";
  const currentUserName = "ユーザー1";

  // 定期的に期限切れのオークションを終了
  React.useEffect(() => {
    const interval = setInterval(() => {
      setAuctionState(prev => endExpiredAuctions(prev));
    }, 60000); // 1分ごとにチェック

    return () => clearInterval(interval);
  }, []);

  const handleCreateAuction = (formData: {
    name: string;
    description: string;
    startingPrice: number;
    minimumBidIncrement: number;
    duration: number;
    category: AuctionCategory;
  }) => {
    const endTime = new Date(Date.now() + formData.duration * 60 * 60 * 1000);

    setAuctionState(prev =>
      createAuction(prev, {
        name: formData.name,
        description: formData.description,
        startingPrice: formData.startingPrice,
        minimumBidIncrement: formData.minimumBidIncrement,
        sellerId: currentUserId,
        sellerName: currentUserName,
        startTime: new Date(),
        endTime,
        category: formData.category,
      })
    );

    setIsCreateDialogOpen(false);
    toast({
      title: "オークションを作成しました",
      description: "出品が完了しました",
    });
  };

  const handlePlaceBid = (auctionId: string, amount: number) => {
    setAuctionState(prev => {
      const newState = placeBid(prev, currentUserId, currentUserName, auctionId, amount);
      const item = newState.items[auctionId];
      if (item) {
        // 価格アラートをチェック
        const priceAlert = checkPriceAlerts(newState, currentUserId, auctionId, amount);
        if (priceAlert?.shouldNotify) {
          return createNotification(
            newState,
            currentUserId,
            auctionId,
            "price_alert",
            priceAlert.message,
            priceAlert.priority
          );
        }
      }
      return newState;
    });

    toast({
      title: "入札が完了しました",
    });
  };

  const handleEndAuction = (auctionId: string) => {
    setAuctionState(prev => endAuction(prev, auctionId));
    toast({
      title: "オークションを終了しました",
    });
  };

  const handleCancelAuction = (auctionId: string) => {
    setAuctionState(prev => cancelAuction(prev, auctionId));
    toast({
      title: "オークションをキャンセルしました",
    });
  };

  const handleToggleFavorite = (auctionId: string) => {
    const isFavorite = auctionState.userFavorites[currentUserId]?.includes(auctionId);
    setAuctionState(prev =>
      isFavorite
        ? removeFromFavorites(prev, currentUserId, auctionId)
        : addToFavorites(prev, currentUserId, auctionId)
    );

    toast({
      title: isFavorite ? "お気に入りから削除しました" : "お気に入りに追加しました",
    });
  };

  const handleSortFavorites = (sortOrder: SortOrder) => {
    setAuctionState(prev => setFavoriteSortOrder(prev, currentUserId, sortOrder));
  };

  const handleSearchFavorites = (search: string) => {
    setAuctionState(prev => setFavoriteFilters(prev, currentUserId, { search }));
  };

  const handleCategoryFilter = (value: string) => {
    const category = value === "" ? undefined : (value as AuctionCategory);
    setAuctionState(prev => setFavoriteFilters(prev, currentUserId, { category }));
  };

  const handleSelectFavorite = (auctionId: string, selected: boolean) => {
    const currentFilters = auctionState.favoriteFilters[currentUserId] || {
      search: "",
      category: undefined,
      selectedIds: [],
    };
    const newSelectedIds = selected
      ? [...currentFilters.selectedIds, auctionId]
      : currentFilters.selectedIds.filter(id => id !== auctionId);

    setAuctionState(prev =>
      setFavoriteFilters(prev, currentUserId, { selectedIds: newSelectedIds })
    );
  };

  const handleRemoveSelected = () => {
    const selectedIds = auctionState.favoriteFilters[currentUserId]?.selectedIds || [];
    if (selectedIds.length === 0) return;

    setAuctionState(prev => removeFavorites(prev, currentUserId, selectedIds));
    toast({
      title: "選択したお気に入りを削除しました",
    });
  };

  const filterAuctions = (auctions: AuctionItemType[]) => {
    return auctions.filter(item => {
      // 検索クエリでフィルタリング
      if (filters.searchQuery && !item.name.toLowerCase().includes(filters.searchQuery.toLowerCase())) {
        return false;
      }

      // カテゴリーでフィルタリング
      if (filters.category !== "すべて" && item.category !== filters.category) {
        return false;
      }

      // 価格帯でフィルタリング
      if (item.currentPrice < filters.minPrice || item.currentPrice > filters.maxPrice) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      // 並び替え
      switch (filters.sortBy) {
        case "newest":
          return b.startTime.getTime() - a.startTime.getTime();
        case "oldest":
          return a.startTime.getTime() - b.startTime.getTime();
        case "price-asc":
          return a.currentPrice - b.currentPrice;
        case "price-desc":
          return b.currentPrice - a.currentPrice;
        default:
          return 0;
      }
    });
  };

  const activeAuctions = filterAuctions(
    Object.values(auctionState.items).filter(item => item.status === "active")
  );
  const endedAuctions = filterAuctions(
    Object.values(auctionState.items).filter(item => item.status === "ended")
  );
  const cancelledAuctions = filterAuctions(
    Object.values(auctionState.items).filter(item => item.status === "cancelled")
  );

  const userAuctions = filterAuctions(
    (auctionState.userAuctions[currentUserId] || []).map(id => auctionState.items[id])
  );
  const userBids = filterAuctions(
    (auctionState.userBids[currentUserId] || []).map(id => auctionState.items[id])
  );

  const favoriteAuctions = getFilteredFavorites(auctionState, currentUserId);
  const selectedCount = auctionState.favoriteFilters[currentUserId]?.selectedIds.length || 0;

  const handleFiltersChange = (newFilters: AuctionFiltersType) => {
    setFilters(newFilters);
  };

  const handleFiltersReset = () => {
    setFilters({
      searchQuery: "",
      category: "すべて",
      minPrice: 0,
      maxPrice: 100000,
      sortBy: "newest",
    });
  };

  const notifications = auctionState.notifications[currentUserId] || [];
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkNotificationAsRead = (notificationId: string) => {
    setAuctionState(prev => markNotificationAsRead(prev, currentUserId, notificationId));
  };

  const handleMarkAllNotificationsAsRead = () => {
    setAuctionState(prev => markAllNotificationsAsRead(prev, currentUserId));
  };

  const handleDeleteNotification = (notificationId: string) => {
    setAuctionState(prev => deleteNotification(prev, currentUserId, notificationId));
  };

  const handleDeletePriceAlert = (auctionId: string) => {
    setAuctionState(prev => {
      const userAlerts = prev.priceAlerts[currentUserId] || [];
      const newAlerts = userAlerts.filter(alert => alert.auctionId !== auctionId);
      return {
        ...prev,
        priceAlerts: {
          ...prev.priceAlerts,
          [currentUserId]: newAlerts,
        },
      };
    });

    toast({
      title: "価格アラートを削除しました",
    });
  };

  const handleSetPriceAlert = (auctionId: string, data: {
    targetPrice: number;
    isAbove: boolean;
    priority: NotificationPriority;
  }) => {
    setAuctionState(prev =>
      setPriceAlert(
        prev,
        currentUserId,
        auctionId,
        data.targetPrice,
        data.isAbove,
        data.priority
      )
    );

    toast({
      title: "価格アラートを設定しました",
    });
  };

  const handleUpdatePriceAlert = (auctionId: string, data: {
    targetPrice: number;
    isAbove: boolean;
    priority: NotificationPriority;
    expiresAt?: Date;
  }) => {
    setAuctionState(prev =>
      setPriceAlert(
        prev,
        currentUserId,
        auctionId,
        data.targetPrice,
        data.isAbove,
        data.priority,
        data.expiresAt
      )
    );

    toast({
      title: "価格アラートを更新しました",
    });
  };

  const handleDeleteSelectedPriceAlerts = (auctionIds: string[]) => {
    setAuctionState(prev => {
      const userAlerts = prev.priceAlerts[currentUserId] || [];
      const newAlerts = userAlerts.filter(
        alert => !auctionIds.includes(alert.auctionId)
      );
      return {
        ...prev,
        priceAlerts: {
          ...prev.priceAlerts,
          [currentUserId]: newAlerts,
        },
      };
    });

    toast({
      title: "選択した価格アラートを削除しました",
    });
  };

  return (
    <div className="container mx-auto p-4 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">オークション</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </Button>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                新規出品
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>新規オークション出品</DialogTitle>
              </DialogHeader>
              <CreateAuctionForm onSubmit={handleCreateAuction} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <AuctionFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onReset={handleFiltersReset}
      />

      <Tabs defaultValue="active" className="w-full">
        <TabsList>
          <TabsTrigger value="active">入札受付中</TabsTrigger>
          <TabsTrigger value="ended">終了済み</TabsTrigger>
          <TabsTrigger value="cancelled">キャンセル済み</TabsTrigger>
          <TabsTrigger value="my-auctions">自分の出品</TabsTrigger>
          <TabsTrigger value="my-bids">自分の入札</TabsTrigger>
          <TabsTrigger value="favorites">お気に入り</TabsTrigger>
          <TabsTrigger value="notifications">通知</TabsTrigger>
          <TabsTrigger value="price-alerts">価格アラート</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {activeAuctions.length === 0 ? (
            <p className="text-center text-muted-foreground">
              現在、入札受付中のオークションはありません
            </p>
          ) : (
            activeAuctions.map(item => (
              <AuctionItem
                key={item.id}
                item={item}
                currentUserId={currentUserId}
                isFavorite={auctionState.userFavorites[currentUserId]?.includes(item.id)}
                onBid={(amount) => handlePlaceBid(item.id, amount)}
                onEnd={() => handleEndAuction(item.id)}
                onCancel={() => handleCancelAuction(item.id)}
                onToggleFavorite={() => handleToggleFavorite(item.id)}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="ended" className="space-y-4">
          {endedAuctions.length === 0 ? (
            <p className="text-center text-muted-foreground">
              終了済みのオークションはありません
            </p>
          ) : (
            endedAuctions.map(item => (
              <AuctionItem
                key={item.id}
                item={item}
                currentUserId={currentUserId}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="cancelled" className="space-y-4">
          {cancelledAuctions.length === 0 ? (
            <p className="text-center text-muted-foreground">
              キャンセル済みのオークションはありません
            </p>
          ) : (
            cancelledAuctions.map(item => (
              <AuctionItem
                key={item.id}
                item={item}
                currentUserId={currentUserId}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="my-auctions" className="space-y-4">
          {userAuctions.length === 0 ? (
            <p className="text-center text-muted-foreground">
              出品したオークションはありません
            </p>
          ) : (
            userAuctions.map(item => (
              <AuctionItem
                key={item.id}
                item={item}
                currentUserId={currentUserId}
                onEnd={() => handleEndAuction(item.id)}
                onCancel={() => handleCancelAuction(item.id)}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="my-bids" className="space-y-4">
          {userBids.length === 0 ? (
            <p className="text-center text-muted-foreground">
              入札したオークションはありません
            </p>
          ) : (
            userBids.map(item => (
              <AuctionItem
                key={item.id}
                item={item}
                currentUserId={currentUserId}
                onBid={(amount) => handlePlaceBid(item.id, amount)}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="favorites" className="space-y-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="お気に入りを検索..."
                  className="pl-8"
                  onChange={e => handleSearchFavorites(e.target.value)}
                />
              </div>
              <Select onValueChange={handleCategoryFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="カテゴリー" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">すべて</SelectItem>
                  <SelectItem value="ボードゲーム">ボードゲーム</SelectItem>
                  <SelectItem value="カードゲーム">カードゲーム</SelectItem>
                  <SelectItem value="ミニチュア">ミニチュア</SelectItem>
                  <SelectItem value="アクセサリー">アクセサリー</SelectItem>
                  <SelectItem value="その他">その他</SelectItem>
                </SelectContent>
              </Select>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <ArrowUpDown className="mr-2 h-4 w-4" />
                    並び替え
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleSortFavorites("newest")}>
                    新着順
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSortFavorites("oldest")}>
                    古い順
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSortFavorites("price-asc")}>
                    価格が安い順
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSortFavorites("price-desc")}>
                    価格が高い順
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSortFavorites("bids-asc")}>
                    入札数が少ない順
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSortFavorites("bids-desc")}>
                    入札数が多い順
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              {selectedCount > 0 && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleRemoveSelected}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  選択した{selectedCount}件を削除
                </Button>
              )}
            </div>
          </div>

          {favoriteAuctions.length === 0 ? (
            <p className="text-center text-muted-foreground">
              お気に入りのオークションはありません
            </p>
          ) : (
            favoriteAuctions.map(item => (
              <div key={item.id} className="flex items-start gap-4">
                <input
                  type="checkbox"
                  checked={auctionState.favoriteFilters[currentUserId]?.selectedIds.includes(item.id)}
                  onChange={e => handleSelectFavorite(item.id, e.target.checked)}
                  className="mt-4 h-4 w-4 rounded border-gray-300"
                />
                <div className="flex-1">
                  <AuctionItem
                    item={item}
                    currentUserId={currentUserId}
                    isFavorite={true}
                    onBid={(amount) => handlePlaceBid(item.id, amount)}
                    onEnd={() => handleEndAuction(item.id)}
                    onCancel={() => handleCancelAuction(item.id)}
                    onToggleFavorite={() => handleToggleFavorite(item.id)}
                  />
                </div>
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="notifications">
          <NotificationList
            notifications={notifications}
            onMarkAsRead={handleMarkNotificationAsRead}
            onMarkAllAsRead={handleMarkAllNotificationsAsRead}
            onDelete={handleDeleteNotification}
          />
        </TabsContent>

        <TabsContent value="price-alerts">
          <PriceAlertList
            alerts={auctionState.priceAlerts[currentUserId] || []}
            onDelete={handleDeletePriceAlert}
            onUpdate={handleUpdatePriceAlert}
            onDeleteSelected={handleDeleteSelectedPriceAlerts}
          />
        </TabsContent>
      </Tabs>

      <Dialog open={isPriceAlertDialogOpen} onOpenChange={setIsPriceAlertDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>価格アラートの設定</DialogTitle>
          </DialogHeader>
          {selectedAuctionId && (
            <PriceAlertForm
              currentPrice={auctionState.items[selectedAuctionId]?.currentPrice || 0}
              onSubmit={(data) => handleSetPriceAlert(selectedAuctionId, data)}
              onCancel={() => {
                setIsPriceAlertDialogOpen(false);
                setSelectedAuctionId(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

interface CreateAuctionFormProps {
  onSubmit: (data: {
    name: string;
    description: string;
    startingPrice: number;
    minimumBidIncrement: number;
    duration: number;
    category: AuctionCategory;
  }) => void;
}

const CreateAuctionForm: React.FC<CreateAuctionFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = React.useState({
    name: "",
    description: "",
    startingPrice: 1000,
    minimumBidIncrement: 100,
    duration: 24,
    category: "ボードゲーム" as AuctionCategory,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">商品名</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) =>
            setFormData(prev => ({ ...prev, name: e.target.value }))
          }
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">商品説明</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) =>
            setFormData(prev => ({ ...prev, description: e.target.value }))
          }
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">カテゴリー</Label>
        <Select
          value={formData.category}
          onValueChange={(value: AuctionCategory) =>
            setFormData(prev => ({ ...prev, category: value }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="カテゴリーを選択" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="startingPrice">開始価格</Label>
        <Input
          id="startingPrice"
          type="number"
          min="0"
          step="100"
          value={formData.startingPrice}
          onChange={(e) =>
            setFormData(prev => ({
              ...prev,
              startingPrice: Number(e.target.value),
            }))
          }
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="minimumBidIncrement">最小入札額</Label>
        <Input
          id="minimumBidIncrement"
          type="number"
          min="100"
          step="100"
          value={formData.minimumBidIncrement}
          onChange={(e) =>
            setFormData(prev => ({
              ...prev,
              minimumBidIncrement: Number(e.target.value),
            }))
          }
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="duration">出品期間（時間）</Label>
        <Input
          id="duration"
          type="number"
          min="1"
          max="168"
          value={formData.duration}
          onChange={(e) =>
            setFormData(prev => ({
              ...prev,
              duration: Number(e.target.value),
            }))
          }
          required
        />
      </div>

      <Button type="submit" className="w-full">
        出品する
      </Button>
    </form>
  );
}; 