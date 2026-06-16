export type TradeStatus =
  | "pending"    // 取引待ち
  | "accepted"   // 取引成立
  | "rejected"   // 取引拒否
  | "cancelled"  // 取引キャンセル
  | "completed"; // 取引完了

export interface TradeItem {
  id: string;
  type: "product" | "currency";
  productId?: string;
  amount: number;
  name: string;
  description?: string;
  imageUrl?: string;
}

export interface TradeOffer {
  id: string;
  senderId: string;
  receiverId: string;
  senderItems: TradeItem[];
  receiverItems: TradeItem[];
  status: TradeStatus;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
  message?: string;
}

export interface TradeState {
  offers: Record<string, TradeOffer>;
  userOffers: Record<string, string[]>;  // userId -> offerIds
}

// トレードオファーの作成
export const createTradeOffer = (
  state: TradeState,
  offer: Omit<TradeOffer, "id" | "status" | "createdAt" | "updatedAt">
): TradeState => {
  const newOffer: TradeOffer = {
    ...offer,
    id: crypto.randomUUID(),
    status: "pending",
    createdAt: new Date(),
    updatedAt: new Date(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24時間後に期限切れ
  };

  return {
    ...state,
    offers: {
      ...state.offers,
      [newOffer.id]: newOffer
    },
    userOffers: {
      ...state.userOffers,
      [newOffer.senderId]: [...(state.userOffers[newOffer.senderId] || []), newOffer.id],
      [newOffer.receiverId]: [...(state.userOffers[newOffer.receiverId] || []), newOffer.id]
    }
  };
};

// トレードオファーの更新
export const updateTradeOffer = (
  state: TradeState,
  offerId: string,
  status: TradeStatus
): TradeState => {
  const offer = state.offers[offerId];
  if (!offer) return state;

  return {
    ...state,
    offers: {
      ...state.offers,
      [offerId]: {
        ...offer,
        status,
        updatedAt: new Date()
      }
    }
  };
};

// トレードオファーのキャンセル
export const cancelTradeOffer = (
  state: TradeState,
  offerId: string
): TradeState => {
  return updateTradeOffer(state, offerId, "cancelled");
};

// トレードオファーの拒否
export const rejectTradeOffer = (
  state: TradeState,
  offerId: string
): TradeState => {
  return updateTradeOffer(state, offerId, "rejected");
};

// トレードオファーの承認
export const acceptTradeOffer = (
  state: TradeState,
  offerId: string
): TradeState => {
  return updateTradeOffer(state, offerId, "accepted");
};

// トレードの完了
export const completeTrade = (
  state: TradeState,
  offerId: string
): TradeState => {
  return updateTradeOffer(state, offerId, "completed");
};

// 期限切れのトレードオファーをキャンセル
export const cancelExpiredOffers = (state: TradeState): TradeState => {
  const now = new Date();
  const updatedOffers = { ...state.offers };

  Object.entries(updatedOffers).forEach(([offerId, offer]) => {
    if (offer.status === "pending" && offer.expiresAt < now) {
      updatedOffers[offerId] = {
        ...offer,
        status: "cancelled",
        updatedAt: now
      };
    }
  });

  return {
    ...state,
    offers: updatedOffers
  };
};

// 初期状態を作成する関数
export const createInitialTradeState = (): TradeState => {
  return {
    offers: {},
    userOffers: {}
  };
}; 