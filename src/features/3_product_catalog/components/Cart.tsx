"use client";

import { X, Minus, Plus, Trash2, Clock, ShoppingCart, Bell, History } from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "../hooks/useCart";
import { useEffect, useState } from "react";
import { NotificationSettings } from "./NotificationSettings";
import { NotificationHistory } from "./NotificationHistory";
import { useNotificationHistory } from "../hooks/useNotificationHistory";

export function Cart() {
  const {
    items,
    isOpen,
    setIsOpen,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice,
    getRemainingTime,
  } = useCart();

  const [remainingTime, setRemainingTime] = useState<{
    days: number;
    hours: number;
    minutes: number;
  } | null>(null);

  const [isNotificationSettingsOpen, setIsNotificationSettingsOpen] = useState(false);
  const [isNotificationHistoryOpen, setIsNotificationHistoryOpen] = useState(false);
  const { unreadCount } = useNotificationHistory();

  // 残り時間を1分ごとに更新
  useEffect(() => {
    const updateRemainingTime = () => {
      setRemainingTime(getRemainingTime());
    };

    updateRemainingTime();
    const interval = setInterval(updateRemainingTime, 60000);

    return () => clearInterval(interval);
  }, [getRemainingTime]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white rounded-lg shadow-xl w-full max-w-md"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5" />
                  カート
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsNotificationHistoryOpen(true)}
                    className="text-gray-500 hover:text-gray-700 relative"
                  >
                    <History className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => setIsNotificationSettingsOpen(true)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <Bell className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {items.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    カートに商品がありません
                  </div>
                ) : (
                  <div className="space-y-4">
                    {remainingTime && (
                      <div className="bg-yellow-50 text-yellow-800 p-3 rounded-lg flex items-center gap-2">
                        <Clock size={16} />
                        <span>
                          このカートは
                          {remainingTime.days > 0 && `${remainingTime.days}日`}
                          {remainingTime.hours > 0 && `${remainingTime.hours}時間`}
                          {remainingTime.minutes}分後に期限切れになります
                        </span>
                      </div>
                    )}
                    {items.map((item) => (
                      <div
                        key={item.product.id}
                        className="flex gap-4 p-4 bg-gray-50 rounded-lg"
                      >
                        <div className="relative w-24 h-24 flex-shrink-0">
                          <Image
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            fill
                            className="object-cover rounded-lg"
                          />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold mb-1">{item.product.name}</h3>
                          <p className="text-primary font-bold mb-2">
                            ¥{item.product.price.toLocaleString()}
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() =>
                                updateQuantity(item.product.id, item.quantity - 1)
                              }
                              className="p-1 hover:bg-gray-200 rounded transition-colors"
                            >
                              <Minus size={16} />
                            </button>
                            <span className="w-8 text-center">{item.quantity}</span>
                            <button
                              onClick={() =>
                                updateQuantity(item.product.id, item.quantity + 1)
                              }
                              className="p-1 hover:bg-gray-200 rounded transition-colors"
                            >
                              <Plus size={16} />
                            </button>
                            <button
                              onClick={() => removeFromCart(item.product.id)}
                              className="ml-auto p-1 hover:bg-red-100 text-red-600 rounded transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {items.length > 0 && (
                <div className="p-4 border-t">
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-semibold">合計</span>
                    <span className="text-xl font-bold">
                      ¥{totalPrice.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={clearCart}
                      className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      カートを空にする
                    </button>
                    <button
                      onClick={() => {
                        // TODO: 決済処理の実装
                        console.log("決済処理");
                      }}
                      className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                    >
                      レジに進む
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}

      <NotificationSettings
        isOpen={isNotificationSettingsOpen}
        onClose={() => setIsNotificationSettingsOpen(false)}
      />

      <NotificationHistory
        isOpen={isNotificationHistoryOpen}
        onClose={() => setIsNotificationHistoryOpen(false)}
      />
    </AnimatePresence>
  );
} 