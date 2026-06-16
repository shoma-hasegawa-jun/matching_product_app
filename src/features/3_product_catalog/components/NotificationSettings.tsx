"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Plus, Trash2, Volume2, VolumeX, Mail, Monitor } from "lucide-react";
import { useNotificationSettings, NotificationSettings as Settings } from "../hooks/useNotificationSettings";

interface NotificationSettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationSettings({ isOpen, onClose }: NotificationSettingsProps) {
  const {
    settings,
    toggleThreshold,
    toggleNotificationType,
    setEmailAddress,
    addCustomThreshold,
    removeThreshold,
    resetSettings,
  } = useNotificationSettings();

  const [customHours, setCustomHours] = useState("");

  const handleAddCustomThreshold = () => {
    const hours = parseFloat(customHours);
    if (!isNaN(hours) && hours > 0) {
      addCustomThreshold(hours);
      setCustomHours("");
    }
  };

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
                  通知設定
                </h2>
                <button
                  onClick={onClose}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 通知タイミング設定 */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-3">
                  通知タイミング
                </h3>
                <div className="space-y-2">
                  {settings.thresholds.map((threshold) => (
                    <div
                      key={threshold.hours}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={threshold.enabled}
                          onChange={() => toggleThreshold(threshold.hours)}
                          className="rounded border-gray-300"
                        />
                        <span>{threshold.message}前</span>
                      </div>
                      {threshold.hours !== 24 &&
                        threshold.hours !== 1 &&
                        threshold.hours !== 0.5 && (
                          <button
                            onClick={() => removeThreshold(threshold.hours)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                    </div>
                  ))}
                </div>

                {/* カスタム通知時間の追加 */}
                <div className="mt-3 flex gap-2">
                  <input
                    type="number"
                    value={customHours}
                    onChange={(e) => setCustomHours(e.target.value)}
                    placeholder="時間"
                    min="0.1"
                    step="0.1"
                    className="flex-1 px-3 py-2 border rounded"
                  />
                  <button
                    onClick={handleAddCustomThreshold}
                    className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 通知方法設定 */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-3">
                  通知方法
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center gap-2">
                      {settings.soundEnabled ? (
                        <Volume2 className="w-4 h-4" />
                      ) : (
                        <VolumeX className="w-4 h-4" />
                      )}
                      <span>サウンド</span>
                    </div>
                    <button
                      onClick={() => toggleNotificationType("soundEnabled")}
                      className={`px-3 py-1 rounded ${
                        settings.soundEnabled
                          ? "bg-blue-500 text-white"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {settings.soundEnabled ? "ON" : "OFF"}
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center gap-2">
                      <Monitor className="w-4 h-4" />
                      <span>デスクトップ通知</span>
                    </div>
                    <button
                      onClick={() => toggleNotificationType("desktopEnabled")}
                      className={`px-3 py-1 rounded ${
                        settings.desktopEnabled
                          ? "bg-blue-500 text-white"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {settings.desktopEnabled ? "ON" : "OFF"}
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      <span>メール通知</span>
                    </div>
                    <button
                      onClick={() => toggleNotificationType("emailEnabled")}
                      className={`px-3 py-1 rounded ${
                        settings.emailEnabled
                          ? "bg-blue-500 text-white"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {settings.emailEnabled ? "ON" : "OFF"}
                    </button>
                  </div>

                  {settings.emailEnabled && (
                    <div className="mt-2">
                      <input
                        type="email"
                        value={settings.emailAddress}
                        onChange={(e) => setEmailAddress(e.target.value)}
                        placeholder="メールアドレス"
                        className="w-full px-3 py-2 border rounded"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* リセットボタン */}
              <div className="flex justify-end">
                <button
                  onClick={resetSettings}
                  className="text-gray-500 hover:text-gray-700"
                >
                  設定をリセット
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
} 