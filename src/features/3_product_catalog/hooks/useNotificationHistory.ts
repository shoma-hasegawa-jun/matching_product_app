"use client";

import { useState, useEffect, useCallback } from "react";

export interface NotificationHistory {
  id: string;
  title: string;
  body: string;
  type: "desktop" | "email";
  timestamp: number;
  read: boolean;
}

const HISTORY_STORAGE_KEY = "cart-notification-history";
const MAX_HISTORY_ITEMS = 50;

export function useNotificationHistory() {
  const [history, setHistory] = useState<NotificationHistory[]>([]);

  // 履歴をローカルストレージから読み込む
  useEffect(() => {
    const savedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (savedHistory) {
      try {
        const parsedHistory = JSON.parse(savedHistory);
        setHistory(parsedHistory);
      } catch (error) {
        console.error("通知履歴の読み込みに失敗しました:", error);
      }
    }
  }, []);

  // 履歴が変更されたらローカルストレージに保存
  useEffect(() => {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  // 新しい通知を履歴に追加
  const addToHistory = useCallback(
    (notification: Omit<NotificationHistory, "id" | "timestamp" | "read">) => {
      const newNotification: NotificationHistory = {
        ...notification,
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        read: false,
      };

      setHistory((prev) => {
        const newHistory = [newNotification, ...prev].slice(0, MAX_HISTORY_ITEMS);
        return newHistory;
      });
    },
    []
  );

  // 通知を既読にする
  const markAsRead = useCallback((id: string) => {
    setHistory((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  }, []);

  // 通知を削除
  const removeNotification = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // すべての通知を削除
  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  // 未読の通知数を取得
  const unreadCount = history.filter((item) => !item.read).length;

  return {
    history,
    unreadCount,
    addToHistory,
    markAsRead,
    removeNotification,
    clearHistory,
  };
} 