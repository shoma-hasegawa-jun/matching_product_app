"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Trash2, Mail, Monitor } from "lucide-react";
import { useNotificationHistory, NotificationHistory as History } from "../hooks/useNotificationHistory";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";

interface NotificationHistoryProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationHistory({ isOpen, onClose }: NotificationHistoryProps) {
  const {
    history,
    unreadCount,
    markAsRead,
    removeNotification,
    clearHistory,
  } = useNotificationHistory();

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
                  <Bell className="w-5 h-5" />
                  通知履歴
                  {unreadCount > 0 && (
                    <span className="bg-red-500 text-white text-sm px-2 py-1 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </h2>
                <div className="flex items-center gap-2">
                  {history.length > 0 && (
                    <button
                      onClick={clearHistory}
                      className="text-gray-500 hover:text-red-500"
                      title="すべて削除"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                  <button
                    onClick={onClose}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                {history.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">
                    通知履歴はありません
                  </p>
                ) : (
                  history.map((notification) => (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className={`p-4 rounded-lg border ${
                        notification.read
                          ? "bg-white"
                          : "bg-blue-50 border-blue-200"
                      }`}
                      onClick={() => markAsRead(notification.id)}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {notification.type === "email" ? (
                              <Mail className="w-4 h-4 text-gray-500" />
                            ) : (
                              <Monitor className="w-4 h-4 text-gray-500" />
                            )}
                            <h3 className="font-medium">{notification.title}</h3>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {notification.body}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatDistanceToNow(notification.timestamp, {
                              addSuffix: true,
                              locale: ja,
                            })}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeNotification(notification.id);
                          }}
                          className="text-gray-400 hover:text-red-500"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
} 