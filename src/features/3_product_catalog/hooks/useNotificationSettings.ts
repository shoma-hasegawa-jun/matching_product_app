"use client";

import { useState, useEffect, useCallback } from "react";

export interface NotificationThreshold {
  hours: number;
  message: string;
  enabled: boolean;
}

export interface NotificationSettings {
  thresholds: NotificationThreshold[];
  soundEnabled: boolean;
  desktopEnabled: boolean;
  emailEnabled: boolean;
  emailAddress?: string;
}

const DEFAULT_THRESHOLDS: NotificationThreshold[] = [
  { hours: 24, message: "24時間", enabled: true },
  { hours: 1, message: "1時間", enabled: true },
  { hours: 0.5, message: "30分", enabled: true },
];

const DEFAULT_SETTINGS: NotificationSettings = {
  thresholds: DEFAULT_THRESHOLDS,
  soundEnabled: true,
  desktopEnabled: true,
  emailEnabled: false,
  emailAddress: "",
};

const SETTINGS_STORAGE_KEY = "cart-notification-settings";

export function useNotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  // 設定をローカルストレージから読み込む
  useEffect(() => {
    const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings(parsedSettings);
      } catch (error) {
        console.error("通知設定の読み込みに失敗しました:", error);
      }
    }
    setIsLoaded(true);
  }, []);

  // 設定が変更されたらローカルストレージに保存
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    }
  }, [settings, isLoaded]);

  // 通知の有効/無効を切り替え
  const toggleThreshold = useCallback((hours: number) => {
    setSettings((prev) => ({
      ...prev,
      thresholds: prev.thresholds.map((t) =>
        t.hours === hours ? { ...t, enabled: !t.enabled } : t
      ),
    }));
  }, []);

  // 通知の種類を切り替え
  const toggleNotificationType = useCallback(
    (type: keyof Omit<NotificationSettings, "thresholds" | "emailAddress">) => {
      setSettings((prev) => ({
        ...prev,
        [type]: !prev[type],
      }));
    },
    []
  );

  // メールアドレスを設定
  const setEmailAddress = useCallback((email: string) => {
    setSettings((prev) => ({
      ...prev,
      emailAddress: email,
    }));
  }, []);

  // カスタム通知時間を追加
  const addCustomThreshold = useCallback((hours: number) => {
    setSettings((prev) => ({
      ...prev,
      thresholds: [
        ...prev.thresholds,
        {
          hours,
          message: `${hours}時間`,
          enabled: true,
        },
      ].sort((a, b) => b.hours - a.hours), // 時間の降順でソート
    }));
  }, []);

  // 通知時間を削除
  const removeThreshold = useCallback((hours: number) => {
    setSettings((prev) => ({
      ...prev,
      thresholds: prev.thresholds.filter((t) => t.hours !== hours),
    }));
  }, []);

  // 設定をリセット
  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return {
    settings,
    isLoaded,
    toggleThreshold,
    toggleNotificationType,
    setEmailAddress,
    addCustomThreshold,
    removeThreshold,
    resetSettings,
  };
} 