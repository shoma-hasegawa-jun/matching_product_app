"use client";

import { useState, useCallback, useEffect } from "react";
import { Product } from "@/shared/models/Product";
import { useCartNotification } from "./useCartNotification";

interface CartItem {
  product: Product;
  quantity: number;
}

interface CartData {
  items: CartItem[];
  expiresAt: number;
}

const CART_STORAGE_KEY = "shopping-cart";
const CART_EXPIRY_DAYS = 7; // カートの有効期限（日数）
const NOTIFICATION_THRESHOLDS = [
  { hours: 24, message: "24時間" },
  { hours: 1, message: "1時間" },
  { hours: 0.5, message: "30分" },
];

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [lastNotificationTime, setLastNotificationTime] = useState<number>(0);
  const { sendNotification } = useCartNotification();

  // 通知を送信する関数
  const sendExpiryNotification = useCallback(
    (remainingHours: number) => {
      const now = Date.now();
      // 同じ通知を短時間で重複して送信しないようにする
      if (now - lastNotificationTime < 1000 * 60 * 5) return; // 5分間隔

      const threshold = NOTIFICATION_THRESHOLDS.find(
        (t) => remainingHours <= t.hours
      );
      if (!threshold) return;

      const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
      const totalPrice = items.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      );

      sendNotification({
        title: "カートの有効期限が近づいています",
        body: `カート内の${totalItems}点の商品（合計¥${totalPrice.toLocaleString()}）が${threshold.message}後に期限切れになります。`,
      });

      setLastNotificationTime(now);
    },
    [items, lastNotificationTime, sendNotification]
  );

  // ローカルストレージからカートの状態を読み込む
  useEffect(() => {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (savedCart) {
      try {
        const parsedCart: CartData = JSON.parse(savedCart);
        const now = Date.now();

        // 有効期限をチェック
        if (parsedCart.expiresAt && parsedCart.expiresAt > now) {
          setItems(parsedCart.items);
          setExpiresAt(parsedCart.expiresAt);
        } else {
          // 有効期限切れの場合、カートをクリア
          console.log("カートの有効期限が切れました");
          localStorage.removeItem(CART_STORAGE_KEY);
          setItems([]);
          setExpiresAt(null);
        }
      } catch (error) {
        console.error("カートの読み込みに失敗しました:", error);
        localStorage.removeItem(CART_STORAGE_KEY);
        setItems([]);
        setExpiresAt(null);
      }
    }
  }, []);

  // カートの状態が変更されたらローカルストレージに保存
  useEffect(() => {
    if (items.length > 0) {
      const now = Date.now();
      const newExpiresAt = now + CART_EXPIRY_DAYS * 24 * 60 * 60 * 1000;
      setExpiresAt(newExpiresAt);

      const cartData: CartData = {
        items,
        expiresAt: newExpiresAt,
      };
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartData));
    }
  }, [items]);

  // 有効期限の通知をチェック
  useEffect(() => {
    if (!expiresAt) return;

    const checkExpiry = () => {
      const now = Date.now();
      const remainingHours = (expiresAt - now) / (1000 * 60 * 60);
      sendExpiryNotification(remainingHours);
    };

    // 初回チェック
    checkExpiry();

    // 5分ごとにチェック
    const interval = setInterval(checkExpiry, 1000 * 60 * 5);

    return () => clearInterval(interval);
  }, [expiresAt, sendExpiryNotification]);

  const addToCart = useCallback((product: Product, quantity: number = 1) => {
    setItems((prevItems) => {
      const existingItem = prevItems.find(
        (item) => item.product.id === product.id
      );

      if (existingItem) {
        return prevItems.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [...prevItems, { product, quantity }];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prevItems) =>
      prevItems.filter((item) => item.product.id !== productId)
    );
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setItems((prevItems) =>
      prevItems.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setItems([]);
    setExpiresAt(null);
    localStorage.removeItem(CART_STORAGE_KEY);
  }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  // 残り時間を計算する関数
  const getRemainingTime = useCallback(() => {
    if (!expiresAt) return null;
    const now = Date.now();
    const remaining = expiresAt - now;
    if (remaining <= 0) return null;

    const days = Math.floor(remaining / (24 * 60 * 60 * 1000));
    const hours = Math.floor((remaining % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));

    return { days, hours, minutes };
  }, [expiresAt]);

  return {
    items,
    isOpen,
    setIsOpen,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice,
    expiresAt,
    getRemainingTime,
  };
} 