export type AuctionStatus =
  | "active"     // 入札受付中
  | "ended"      // 終了
  | "cancelled"; // キャンセル

export type AuctionCategory =
  | "ボードゲーム"
  | "カードゲーム"
  | "ミニチュア"
  | "アクセサリー"
  | "その他";

export type SortOrder = "newest" | "oldest" | "price-asc" | "price-desc" | "bids-asc" | "bids-desc";

export type NotificationPriority = "high" | "medium" | "low";

export interface PriceAlert {
  auctionId: string;
  targetPrice: number;
  isAbove: boolean; // true: 価格が上回ったら通知, false: 価格が下回ったら通知
  priority: NotificationPriority;
  expiresAt?: Date;
  createdAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  auctionId: string;
  type: "price_alert" | "bid" | "end" | "cancel";
  message: string;
  priority: NotificationPriority;
  isRead: boolean;
  createdAt: Date;
}

export interface FavoriteFilters {
  search: string;
  category?: AuctionCategory;
  selectedIds: string[];
}

export interface AuctionItem {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  startingPrice: number;
  currentPrice: number;
  minimumBidIncrement: number;
  sellerId: string;
  sellerName: string;
  status: AuctionStatus;
  startTime: Date;
  endTime: Date;
  category: AuctionCategory;
  bids: Array<{
    id: string;
    bidderId: string;
    bidderName: string;
    amount: number;
    timestamp: Date;
  }>;
}

export interface AuctionState {
  items: Record<string, AuctionItem>;
  userAuctions: Record<string, string[]>;  // userId -> auctionIds
  userBids: Record<string, string[]>;      // userId -> auctionIds
  userFavorites: Record<string, string[]>; // userId -> auctionIds
  favoriteSortOrder: Record<string, SortOrder>; // userId -> sortOrder
  favoriteFilters: Record<string, FavoriteFilters>; // userId -> filters
  priceAlerts: Record<string, PriceAlert[]>; // userId -> priceAlerts
  notifications: Record<string, Notification[]>; // userId -> notifications
}

export interface NotificationSettings {
  autoRead: {
    enabled: boolean;
    afterDays: number;
  };
  autoDelete: {
    enabled: boolean;
    afterDays: number;
  };
  grouping: {
    enabled: boolean;
    byType: boolean;
    byPriority: boolean;
  };
  display: {
    showReadNotifications: boolean;
    defaultSort: "newest" | "oldest" | "priority";
  };
}

export const defaultNotificationSettings: NotificationSettings = {
  autoRead: {
    enabled: false,
    afterDays: 7,
  },
  autoDelete: {
    enabled: false,
    afterDays: 30,
  },
  grouping: {
    enabled: false,
    byType: true,
    byPriority: true,
  },
  display: {
    showReadNotifications: true,
    defaultSort: "newest",
  },
};

export interface NotificationTemplate {
  id: string;
  name: string;
  type: Notification["type"];
  message: string;
  priority: NotificationPriority;
  variables: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface NotificationTemplateState {
  templates: Record<string, NotificationTemplate>; // templateId -> template
}

export interface NotificationStats {
  total: number;
  unread: number;
  byType: Record<Notification["type"], number>;
  byPriority: Record<NotificationPriority, number>;
  byDate: Record<string, number>;
  byTimeOfDay: Record<string, number>;
  byCategory: Record<AuctionCategory, number>;
  trends: {
    daily: Record<string, number>;
    weekly: Record<string, number>;
    monthly: Record<string, number>;
  };
}

export interface NotificationBackup {
  version: string;
  exportedAt: string;
  notifications: Array<Omit<Notification, "createdAt"> & { createdAt: string }>;
  settings: NotificationSettings;
  templates: Array<Omit<NotificationTemplate, "createdAt" | "updatedAt"> & { createdAt: string; updatedAt: string }>;
}

// オークションの作成
export const createAuction = (
  state: AuctionState,
  item: Omit<AuctionItem, "id" | "status" | "currentPrice" | "bids">
): AuctionState => {
  const newItem: AuctionItem = {
    ...item,
    id: crypto.randomUUID(),
    status: "active",
    currentPrice: item.startingPrice,
    bids: []
  };

  return {
    ...state,
    items: {
      ...state.items,
      [newItem.id]: newItem
    },
    userAuctions: {
      ...state.userAuctions,
      [item.sellerId]: [...(state.userAuctions[item.sellerId] || []), newItem.id]
    }
  };
};

// 入札
export const placeBid = (
  state: AuctionState,
  auctionId: string,
  bidderId: string,
  bidderName: string,
  amount: number
): AuctionState => {
  const item = state.items[auctionId];
  if (!item || item.status !== "active" || amount <= item.currentPrice) {
    return state;
  }

  const newBid = {
    id: crypto.randomUUID(),
    bidderId,
    bidderName,
    amount,
    timestamp: new Date()
  };

  return {
    ...state,
    items: {
      ...state.items,
      [auctionId]: {
        ...item,
        currentPrice: amount,
        bids: [...item.bids, newBid]
      }
    },
    userBids: {
      ...state.userBids,
      [bidderId]: [...(state.userBids[bidderId] || []), auctionId]
    }
  };
};

// オークションの終了
export const endAuction = (
  state: AuctionState,
  auctionId: string
): AuctionState => {
  const item = state.items[auctionId];
  if (!item || item.status !== "active") {
    return state;
  }

  return {
    ...state,
    items: {
      ...state.items,
      [auctionId]: {
        ...item,
        status: "ended"
      }
    }
  };
};

// オークションのキャンセル
export const cancelAuction = (
  state: AuctionState,
  auctionId: string
): AuctionState => {
  const item = state.items[auctionId];
  if (!item || item.status !== "active") {
    return state;
  }

  return {
    ...state,
    items: {
      ...state.items,
      [auctionId]: {
        ...item,
        status: "cancelled"
      }
    }
  };
};

// 期限切れのオークションを終了
export const endExpiredAuctions = (state: AuctionState): AuctionState => {
  const now = new Date();
  const updatedItems = { ...state.items };

  Object.entries(updatedItems).forEach(([auctionId, item]) => {
    if (item.status === "active" && item.endTime < now) {
      updatedItems[auctionId] = {
        ...item,
        status: "ended"
      };
    }
  });

  return {
    ...state,
    items: updatedItems
  };
};

// お気に入りに追加
export const addToFavorites = (
  state: AuctionState,
  userId: string,
  auctionId: string
): AuctionState => {
  const userFavorites = state.userFavorites[userId] || [];
  if (userFavorites.includes(auctionId)) {
    return state;
  }

  return {
    ...state,
    userFavorites: {
      ...state.userFavorites,
      [userId]: [...userFavorites, auctionId],
    },
  };
};

// お気に入りから削除
export const removeFromFavorites = (
  state: AuctionState,
  userId: string,
  auctionId: string
): AuctionState => {
  const userFavorites = state.userFavorites[userId] || [];
  if (!userFavorites.includes(auctionId)) {
    return state;
  }

  return {
    ...state,
    userFavorites: {
      ...state.userFavorites,
      [userId]: userFavorites.filter(id => id !== auctionId),
    },
  };
};

// お気に入りの並び替え順を設定
export const setFavoriteSortOrder = (
  state: AuctionState,
  userId: string,
  sortOrder: SortOrder
): AuctionState => {
  return {
    ...state,
    favoriteSortOrder: {
      ...state.favoriteSortOrder,
      [userId]: sortOrder,
    },
  };
};

// お気に入りのフィルターを設定
export const setFavoriteFilters = (
  state: AuctionState,
  userId: string,
  filters: Partial<FavoriteFilters>
): AuctionState => {
  const currentFilters = state.favoriteFilters[userId] || {
    search: "",
    category: undefined,
    selectedIds: [],
  };

  return {
    ...state,
    favoriteFilters: {
      ...state.favoriteFilters,
      [userId]: {
        ...currentFilters,
        ...filters,
      },
    },
  };
};

// お気に入りをフィルタリング
export const getFilteredFavorites = (
  state: AuctionState,
  userId: string
): AuctionItem[] => {
  const favoriteIds = state.userFavorites[userId] || [];
  const filters = state.favoriteFilters[userId] || {
    search: "",
    category: undefined,
    selectedIds: [],
  };
  const sortOrder = state.favoriteSortOrder[userId] || "newest";
  const items = favoriteIds.map(id => state.items[id]);

  // フィルタリング
  let filteredItems = items;
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filteredItems = filteredItems.filter(
      item =>
        item.name.toLowerCase().includes(searchLower) ||
        item.description?.toLowerCase().includes(searchLower)
    );
  }
  if (filters.category) {
    filteredItems = filteredItems.filter(
      item => item.category === filters.category
    );
  }

  // 並び替え
  switch (sortOrder) {
    case "newest":
      return filteredItems.sort((a, b) => b.startTime.getTime() - a.startTime.getTime());
    case "oldest":
      return filteredItems.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
    case "price-asc":
      return filteredItems.sort((a, b) => a.currentPrice - b.currentPrice);
    case "price-desc":
      return filteredItems.sort((a, b) => b.currentPrice - a.currentPrice);
    case "bids-asc":
      return filteredItems.sort((a, b) => a.bids.length - b.bids.length);
    case "bids-desc":
      return filteredItems.sort((a, b) => b.bids.length - a.bids.length);
    default:
      return filteredItems;
  }
};

// お気に入りを一括削除
export const removeFavorites = (
  state: AuctionState,
  userId: string,
  auctionIds: string[]
): AuctionState => {
  const userFavorites = state.userFavorites[userId] || [];
  const newFavorites = userFavorites.filter(id => !auctionIds.includes(id));

  return {
    ...state,
    userFavorites: {
      ...state.userFavorites,
      [userId]: newFavorites,
    },
    favoriteFilters: {
      ...state.favoriteFilters,
      [userId]: {
        ...state.favoriteFilters[userId],
        selectedIds: [],
      },
    },
  };
};

// 通知を作成
export const createNotification = (
  state: AuctionState,
  userId: string,
  auctionId: string,
  type: Notification["type"],
  message: string,
  priority: NotificationPriority = "medium"
): AuctionState => {
  const userNotifications = state.notifications[userId] || [];
  const newNotification: Notification = {
    id: Math.random().toString(36).substr(2, 9),
    userId,
    auctionId,
    type,
    message,
    priority,
    isRead: false,
    createdAt: new Date(),
  };

  return {
    ...state,
    notifications: {
      ...state.notifications,
      [userId]: [newNotification, ...userNotifications],
    },
  };
};

// 通知を既読にする
export const markNotificationAsRead = (
  state: AuctionState,
  userId: string,
  notificationId: string
): AuctionState => {
  const userNotifications = state.notifications[userId] || [];
  const newNotifications = userNotifications.map(notification =>
    notification.id === notificationId
      ? { ...notification, isRead: true }
      : notification
  );

  return {
    ...state,
    notifications: {
      ...state.notifications,
      [userId]: newNotifications,
    },
  };
};

// 通知を一括既読にする
export const markAllNotificationsAsRead = (
  state: AuctionState,
  userId: string
): AuctionState => {
  const userNotifications = state.notifications[userId] || [];
  const newNotifications = userNotifications.map(notification => ({
    ...notification,
    isRead: true,
  }));

  return {
    ...state,
    notifications: {
      ...state.notifications,
      [userId]: newNotifications,
    },
  };
};

// 通知を削除
export const deleteNotification = (
  state: AuctionState,
  userId: string,
  notificationId: string
): AuctionState => {
  const userNotifications = state.notifications[userId] || [];
  const newNotifications = userNotifications.filter(
    notification => notification.id !== notificationId
  );

  return {
    ...state,
    notifications: {
      ...state.notifications,
      [userId]: newNotifications,
    },
  };
};

// 価格アラートを設定（更新）
export const setPriceAlert = (
  state: AuctionState,
  userId: string,
  auctionId: string,
  targetPrice: number,
  isAbove: boolean,
  priority: NotificationPriority = "medium",
  expiresAt?: Date
): AuctionState => {
  const userAlerts = state.priceAlerts[userId] || [];
  const existingAlertIndex = userAlerts.findIndex(alert => alert.auctionId === auctionId);

  let newAlerts: PriceAlert[];
  if (existingAlertIndex >= 0) {
    newAlerts = [...userAlerts];
    newAlerts[existingAlertIndex] = {
      auctionId,
      targetPrice,
      isAbove,
      priority,
      expiresAt,
      createdAt: new Date(),
    };
  } else {
    newAlerts = [
      ...userAlerts,
      {
        auctionId,
        targetPrice,
        isAbove,
        priority,
        expiresAt,
        createdAt: new Date(),
      },
    ];
  }

  return {
    ...state,
    priceAlerts: {
      ...state.priceAlerts,
      [userId]: newAlerts,
    },
  };
};

// 価格変動をチェック（更新）
export const checkPriceAlerts = (
  state: AuctionState,
  userId: string,
  auctionId: string,
  newPrice: number
): { shouldNotify: boolean; message: string; priority: NotificationPriority } | null => {
  const userAlerts = state.priceAlerts[userId] || [];
  const alert = userAlerts.find(a => a.auctionId === auctionId);
  if (!alert) return null;

  // 有効期限切れのアラートは無視
  if (alert.expiresAt && new Date() > alert.expiresAt) return null;

  const item = state.items[auctionId];
  if (!item) return null;

  if (alert.isAbove && newPrice >= alert.targetPrice) {
    return {
      shouldNotify: true,
      message: `${item.name}の価格が${alert.targetPrice}円を上回りました（現在: ${newPrice}円）`,
      priority: alert.priority,
    };
  }

  if (!alert.isAbove && newPrice <= alert.targetPrice) {
    return {
      shouldNotify: true,
      message: `${item.name}の価格が${alert.targetPrice}円を下回りました（現在: ${newPrice}円）`,
      priority: alert.priority,
    };
  }

  return null;
};

// 初期状態を作成する関数
export const createInitialAuctionState = (): AuctionState => {
  return {
    items: {},
    userAuctions: {},
    userBids: {},
    userFavorites: {},
    favoriteSortOrder: {},
    favoriteFilters: {},
    priceAlerts: {},
    notifications: {},
  };
};

// 通知履歴をエクスポート
export const exportNotifications = (notifications: Notification[]): string => {
  const exportData = {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    notifications: notifications.map(n => ({
      ...n,
      createdAt: n.createdAt.toISOString(),
    })),
  };
  return JSON.stringify(exportData, null, 2);
};

// 通知履歴をインポート
export const importNotifications = (json: string): Notification[] => {
  try {
    const data = JSON.parse(json);
    if (!data.version || !data.notifications) {
      throw new Error("無効な通知履歴データです");
    }

    return data.notifications.map((n: any) => ({
      ...n,
      createdAt: new Date(n.createdAt),
    }));
  } catch (error) {
    throw new Error("通知履歴のインポートに失敗しました");
  }
};

// 通知履歴の統計情報を取得
export const getNotificationStats = (notifications: Notification[]) => {
  const stats = {
    total: notifications.length,
    unread: notifications.filter(n => !n.isRead).length,
    byType: notifications.reduce((acc, n) => {
      acc[n.type] = (acc[n.type] || 0) + 1;
      return acc;
    }, {} as Record<Notification["type"], number>),
    byPriority: notifications.reduce((acc, n) => {
      acc[n.priority] = (acc[n.priority] || 0) + 1;
      return acc;
    }, {} as Record<NotificationPriority, number>),
    byDate: notifications.reduce((acc, n) => {
      const date = n.createdAt.toISOString().split("T")[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
  };

  return stats;
};

// 通知の自動整理を実行
export const autoOrganizeNotifications = (
  notifications: Notification[],
  settings: NotificationSettings
): Notification[] => {
  const now = new Date();
  let result = [...notifications];

  // 自動既読
  if (settings.autoRead.enabled) {
    result = result.map(notification => {
      const daysSinceCreation = Math.floor(
        (now.getTime() - notification.createdAt.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (daysSinceCreation >= settings.autoRead.afterDays && !notification.isRead) {
        return { ...notification, isRead: true };
      }
      return notification;
    });
  }

  // 自動削除
  if (settings.autoDelete.enabled) {
    result = result.filter(notification => {
      const daysSinceCreation = Math.floor(
        (now.getTime() - notification.createdAt.getTime()) / (1000 * 60 * 60 * 24)
      );
      return daysSinceCreation < settings.autoDelete.afterDays;
    });
  }

  return result;
};

// 通知をグループ化
export const groupNotifications = (
  notifications: Notification[],
  settings: NotificationSettings
): Record<string, Notification[]> => {
  if (!settings.grouping.enabled) {
    return { all: notifications };
  }

  const groups: Record<string, Notification[]> = {};

  if (settings.grouping.byType) {
    notifications.forEach(notification => {
      const type = notification.type;
      if (!groups[type]) {
        groups[type] = [];
      }
      groups[type].push(notification);
    });
  }

  if (settings.grouping.byPriority) {
    notifications.forEach(notification => {
      const priority = notification.priority;
      if (!groups[priority]) {
        groups[priority] = [];
      }
      groups[priority].push(notification);
    });
  }

  return groups;
};

// 通知をソート
export const sortNotifications = (
  notifications: Notification[],
  sortBy: NotificationSettings["display"]["defaultSort"]
): Notification[] => {
  return [...notifications].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return b.createdAt.getTime() - a.createdAt.getTime();
      case "oldest":
        return a.createdAt.getTime() - b.createdAt.getTime();
      case "priority":
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      default:
        return 0;
    }
  });
};

// 通知テンプレートを作成
export const createNotificationTemplate = (
  state: NotificationTemplateState,
  template: Omit<NotificationTemplate, "id" | "createdAt" | "updatedAt">
): NotificationTemplateState => {
  const id = crypto.randomUUID();
  const now = new Date();
  const newTemplate: NotificationTemplate = {
    ...template,
    id,
    createdAt: now,
    updatedAt: now,
  };

  return {
    ...state,
    templates: {
      ...state.templates,
      [id]: newTemplate,
    },
  };
};

// 通知テンプレートを更新
export const updateNotificationTemplate = (
  state: NotificationTemplateState,
  templateId: string,
  updates: Partial<Omit<NotificationTemplate, "id" | "createdAt" | "updatedAt">>
): NotificationTemplateState => {
  const template = state.templates[templateId];
  if (!template) return state;

  const updatedTemplate: NotificationTemplate = {
    ...template,
    ...updates,
    updatedAt: new Date(),
  };

  return {
    ...state,
    templates: {
      ...state.templates,
      [templateId]: updatedTemplate,
    },
  };
};

// 通知テンプレートを削除
export const deleteNotificationTemplate = (
  state: NotificationTemplateState,
  templateId: string
): NotificationTemplateState => {
  const { [templateId]: _, ...remainingTemplates } = state.templates;
  return {
    ...state,
    templates: remainingTemplates,
  };
};

// テンプレートから通知を作成
export const createNotificationFromTemplate = (
  template: NotificationTemplate,
  variables: Record<string, string>,
  userId: string,
  auctionId: string
): Omit<Notification, "id"> => {
  let message = template.message;
  template.variables.forEach(variable => {
    const value = variables[variable] || `[${variable}]`;
    message = message.replace(new RegExp(`\\{${variable}\\}`, "g"), value);
  });

  return {
    userId,
    auctionId,
    type: template.type,
    message,
    priority: template.priority,
    isRead: false,
    createdAt: new Date(),
  };
};

export const getDetailedNotificationStats = (
  notifications: Notification[],
  items: Record<string, AuctionItem>
): NotificationStats => {
  const now = new Date();
  const stats: NotificationStats = {
    total: notifications.length,
    unread: notifications.filter(n => !n.isRead).length,
    byType: notifications.reduce((acc, n) => {
      acc[n.type] = (acc[n.type] || 0) + 1;
      return acc;
    }, {} as Record<Notification["type"], number>),
    byPriority: notifications.reduce((acc, n) => {
      acc[n.priority] = (acc[n.priority] || 0) + 1;
      return acc;
    }, {} as Record<NotificationPriority, number>),
    byDate: notifications.reduce((acc, n) => {
      const date = n.createdAt.toISOString().split("T")[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    byTimeOfDay: notifications.reduce((acc, n) => {
      const hour = n.createdAt.getHours();
      const timeSlot = `${hour}:00-${hour + 1}:00`;
      acc[timeSlot] = (acc[timeSlot] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    byCategory: notifications.reduce((acc, n) => {
      const item = items[n.auctionId];
      if (item) {
        acc[item.category] = (acc[item.category] || 0) + 1;
      }
      return acc;
    }, {} as Record<AuctionCategory, number>),
    trends: {
      daily: {},
      weekly: {},
      monthly: {},
    },
  };

  // トレンド分析
  notifications.forEach(notification => {
    const date = notification.createdAt;
    const dayKey = date.toISOString().split("T")[0];
    const weekKey = getWeekKey(date);
    const monthKey = date.toISOString().slice(0, 7);

    stats.trends.daily[dayKey] = (stats.trends.daily[dayKey] || 0) + 1;
    stats.trends.weekly[weekKey] = (stats.trends.weekly[weekKey] || 0) + 1;
    stats.trends.monthly[monthKey] = (stats.trends.monthly[monthKey] || 0) + 1;
  });

  return stats;
};

// 週のキーを生成（例: "2024-W01"）
const getWeekKey = (date: Date): string => {
  const year = date.getFullYear();
  const firstDayOfYear = new Date(year, 0, 1);
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
  const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  return `${year}-W${weekNumber.toString().padStart(2, "0")}`;
};

// 通知の統計レポートをエクスポート
export const exportNotificationStats = (stats: NotificationStats): string => {
  const exportData = {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    stats,
  };
  return JSON.stringify(exportData, null, 2);
};

// 通知の統計レポートをインポート
export const importNotificationStats = (json: string): NotificationStats => {
  try {
    const data = JSON.parse(json);
    if (!data.version || !data.stats) {
      throw new Error("無効な統計データです");
    }
    return data.stats;
  } catch (error) {
    throw new Error("統計データのインポートに失敗しました");
  }
};

// 通知のバックアップを作成
export const createNotificationBackup = (
  notifications: Notification[],
  settings: NotificationSettings,
  templates: NotificationTemplate[]
): NotificationBackup => {
  return {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    notifications: notifications.map(({ createdAt, ...rest }) => ({
      ...rest,
      createdAt: createdAt.toISOString(),
    })),
    settings,
    templates: templates.map(({ createdAt, updatedAt, ...rest }) => ({
      ...rest,
      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString(),
    })),
  };
};

// 通知のバックアップをエクスポート
export const exportNotificationBackup = (backup: NotificationBackup): string => {
  return JSON.stringify(backup, null, 2);
};

// 通知のバックアップをインポート
export const importNotificationBackup = (json: string): NotificationBackup => {
  try {
    const data = JSON.parse(json);
    if (!data.version || !data.notifications || !data.settings || !data.templates) {
      throw new Error("無効なバックアップデータです");
    }

    return {
      ...data,
      notifications: data.notifications.map((n: any) => ({
        ...n,
        createdAt: new Date(n.createdAt),
      })),
      templates: data.templates.map((t: any) => ({
        ...t,
        createdAt: new Date(t.createdAt),
        updatedAt: new Date(t.updatedAt),
      })),
    };
  } catch (error) {
    throw new Error("バックアップのインポートに失敗しました");
  }
};

// 通知のバックアップを検証
export const validateNotificationBackup = (backup: NotificationBackup): boolean => {
  try {
    // バージョンの検証
    if (!backup.version || !backup.exportedAt) {
      return false;
    }

    // 通知の検証
    if (!Array.isArray(backup.notifications)) {
      return false;
    }

    // 設定の検証
    if (!backup.settings || typeof backup.settings !== "object") {
      return false;
    }

    // テンプレートの検証
    if (!Array.isArray(backup.templates)) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
};

// 通知のバックアップを自動化
export const scheduleNotificationBackup = (
  state: AuctionState,
  userId: string,
  interval: "daily" | "weekly" | "monthly"
): void => {
  const now = new Date();
  let nextBackup: Date;

  switch (interval) {
    case "daily":
      nextBackup = new Date(now.setDate(now.getDate() + 1));
      break;
    case "weekly":
      nextBackup = new Date(now.setDate(now.getDate() + 7));
      break;
    case "monthly":
      nextBackup = new Date(now.setMonth(now.getMonth() + 1));
      break;
  }

  // ここでバックアップのスケジュールを設定
  // 実際の実装では、バックエンドのスケジューラーやcronジョブを使用
  console.log(`次回のバックアップ予定: ${nextBackup.toISOString()}`);
}; 