"use client";

import { useCallback } from "react";
import { useNotificationSettings } from "./useNotificationSettings";
import { useNotificationHistory } from "./useNotificationHistory";
import { sendEmail } from "../services/emailService";

interface NotificationOptions {
  title: string;
  body: string;
  icon?: string;
}

export function useCartNotification() {
  const { settings } = useNotificationSettings();
  const { addToHistory } = useNotificationHistory();

  const checkNotificationPermission = useCallback(async () => {
    if (!("Notification" in window)) {
      console.warn("このブラウザは通知をサポートしていません");
      return false;
    }

    if (Notification.permission === "granted") {
      return true;
    }

    if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    }

    return false;
  }, []);

  const sendNotification = useCallback(
    async ({ title, body, icon }: NotificationOptions) => {
      if (!settings.desktopEnabled) return;

      const hasPermission = await checkNotificationPermission();
      if (!hasPermission) return;

      const notification = new Notification(title, {
        body,
        icon: icon || "/favicon.ico",
        silent: !settings.soundEnabled,
      });

      // 通知をクリックしたときの処理
      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      // 5秒後に通知を自動的に閉じる
      setTimeout(() => {
        notification.close();
      }, 5000);

      // 通知履歴に追加
      addToHistory({
        title,
        body,
        type: "desktop",
      });
    },
    [settings.desktopEnabled, settings.soundEnabled, checkNotificationPermission, addToHistory]
  );

  const sendEmailNotification = useCallback(
    async ({ title, body }: NotificationOptions) => {
      if (!settings.emailEnabled || !settings.emailAddress) return;

      const success = await sendEmail({
        to: settings.emailAddress,
        subject: title,
        body,
      });

      if (success) {
        // 通知履歴に追加
        addToHistory({
          title,
          body,
          type: "email",
        });
      }
    },
    [settings.emailEnabled, settings.emailAddress, addToHistory]
  );

  return {
    sendNotification,
    sendEmailNotification,
  };
} 