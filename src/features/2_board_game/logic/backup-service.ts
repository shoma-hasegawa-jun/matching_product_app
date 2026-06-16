import { NotificationBackup } from "./auction-system";
import CryptoJS from "crypto-js";

// バックアップの暗号化
export const encryptBackup = (backup: NotificationBackup, password: string): string => {
  const jsonString = JSON.stringify(backup);
  return CryptoJS.AES.encrypt(jsonString, password).toString();
};

// バックアップの復号化
export const decryptBackup = (encryptedData: string, password: string): NotificationBackup => {
  try {
    if (!encryptedData || !password) {
      throw new Error("暗号化データまたはパスワードが提供されていません。");
    }
    const decrypted = CryptoJS.AES.decrypt(encryptedData, password);
    const jsonString = decrypted.toString(CryptoJS.enc.Utf8);
    if (!jsonString) {
      throw new Error("復号化されたデータが空です。パスワードが正しくない可能性があります。");
    }
    const parsed = JSON.parse(jsonString);
    if (!isValidBackupFormat(parsed)) {
      throw new Error("復号化されたデータの形式が不正です。");
    }
    return parsed;
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes("Invalid key length")) {
        throw new Error("パスワードの長さが不正です。");
      }
      throw error;
    }
    throw new Error("復号化に失敗しました。パスワードが正しくない可能性があります。");
  }
};

// バックアップの検証
export const validateBackupPassword = (encryptedData: string, password: string): boolean => {
  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedData, password);
    const jsonString = decrypted.toString(CryptoJS.enc.Utf8);
    try {
      JSON.parse(jsonString);
      return true;
    } catch {
      return false;
    }
  } catch {
    return false;
  }
};

// バックアップのメタデータ
export interface BackupMetadata {
  id: string;
  fileName: string;
  createdAt: string;
  size: number;
  isEncrypted: boolean;
  description?: string;
  error?: string;
}

// バックアップの履歴管理
export class BackupHistory {
  private static readonly STORAGE_KEY = "notification_backup_history";
  private static readonly MAX_HISTORY = 10;

  static getHistory(): BackupMetadata[] {
    try {
      const history = localStorage.getItem(this.STORAGE_KEY);
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error("バックアップ履歴の取得に失敗しました:", error);
      return [];
    }
  }

  static addToHistory(metadata: BackupMetadata): void {
    try {
      const history = this.getHistory();
      history.unshift(metadata);
      
      if (history.length > this.MAX_HISTORY) {
        history.pop();
      }
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
    } catch (error) {
      console.error("バックアップ履歴の追加に失敗しました:", error);
    }
  }

  static removeFromHistory(id: string): void {
    try {
      const history = this.getHistory();
      const newHistory = history.filter(item => item.id !== id);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(newHistory));
    } catch (error) {
      console.error("バックアップ履歴の削除に失敗しました:", error);
    }
  }

  static clearHistory(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error("バックアップ履歴のクリアに失敗しました:", error);
    }
  }
}

// バックアップの自動保存
export class AutoBackup {
  private static readonly STORAGE_KEY = "notification_auto_backup";
  private static readonly DEFAULT_INTERVAL = 24 * 60 * 60 * 1000; // 24時間

  static getSettings(): { enabled: boolean; interval: number; lastBackup: string | null } {
    try {
      const settings = localStorage.getItem(this.STORAGE_KEY);
      return settings ? JSON.parse(settings) : { enabled: false, interval: this.DEFAULT_INTERVAL, lastBackup: null };
    } catch (error) {
      console.error("自動バックアップ設定の取得に失敗しました:", error);
      return { enabled: false, interval: this.DEFAULT_INTERVAL, lastBackup: null };
    }
  }

  static updateSettings(settings: { enabled: boolean; interval: number }): void {
    try {
      const currentSettings = this.getSettings();
      localStorage.setItem(
        this.STORAGE_KEY,
        JSON.stringify({
          ...currentSettings,
          ...settings,
        })
      );
    } catch (error) {
      console.error("自動バックアップ設定の更新に失敗しました:", error);
      throw new Error("自動バックアップ設定の更新に失敗しました。");
    }
  }

  static shouldBackup(): boolean {
    try {
      const { enabled, interval, lastBackup } = this.getSettings();
      if (!enabled) return false;
      if (!lastBackup) return true;

      const now = new Date().getTime();
      const lastBackupTime = new Date(lastBackup).getTime();
      return now - lastBackupTime >= interval;
    } catch (error) {
      console.error("自動バックアップの判定に失敗しました:", error);
      return false;
    }
  }

  static updateLastBackup(): void {
    try {
      const settings = this.getSettings();
      settings.lastBackup = new Date().toISOString();
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error("最終バックアップ時刻の更新に失敗しました:", error);
      throw new Error("最終バックアップ時刻の更新に失敗しました。");
    }
  }
}

// バックアップの圧縮
export const compressBackup = async (backup: NotificationBackup): Promise<Blob> => {
  try {
    const jsonString = JSON.stringify(backup);
    const encoder = new TextEncoder();
    const data = encoder.encode(jsonString);
    
    if (!window.CompressionStream) {
      return new Blob([data]);
    }

    const stream = new Blob([data]).stream();
    const compressedStream = stream.pipeThrough(new CompressionStream("gzip"));
    const response = new Response(compressedStream);
    return response.blob();
  } catch (error) {
    console.error("バックアップの圧縮に失敗しました:", error);
    throw new Error("バックアップの圧縮に失敗しました。データが破損している可能性があります。");
  }
};

// バックアップのリカバリー
export class BackupRecovery {
  private static readonly RECOVERY_KEY = "notification_backup_recovery";
  private static readonly MAX_RECOVERY_ATTEMPTS = 3;

  static async attemptRecovery(backup: Blob): Promise<NotificationBackup | null> {
    try {
      // 1. 非圧縮データとして試行
      try {
        const text = await backup.text();
        return JSON.parse(text);
      } catch {
        // 非圧縮データとしての復元に失敗
      }

      // 2. 圧縮データとして試行
      if (window.DecompressionStream) {
        try {
          const stream = backup.stream();
          const decompressedStream = stream.pipeThrough(new DecompressionStream("gzip"));
          const response = new Response(decompressedStream);
          const blob = await response.blob();
          const text = await blob.text();
          return JSON.parse(text);
        } catch {
          // 圧縮データとしての復元に失敗
        }
      }

      // 3. 部分的なデータ復元を試行
      const text = await backup.text();
      const partialData = this.recoverPartialData(text);
      if (partialData) {
        return partialData;
      }

      return null;
    } catch (error) {
      console.error("バックアップのリカバリーに失敗しました:", error);
      return null;
    }
  }

  private static recoverPartialData(text: string): NotificationBackup | null {
    try {
      // 部分的なJSONデータの復元を試みる
      const cleanedText = text
        .replace(/[\u0000-\u001F\u007F-\u009F]/g, "") // 制御文字を削除
        .replace(/,(\s*[}\]])/g, "$1") // 末尾のカンマを削除
        .replace(/([{,]\s*)([a-zA-Z0-9_]+)(\s*:)/g, '$1"$2"$3'); // キーをクォートで囲む

      const data = JSON.parse(cleanedText);
      
      // 必須フィールドの存在確認
      if (!data.notifications || !data.settings || !data.templates) {
        return null;
      }

      return {
        version: data.version || "1.0",
        exportedAt: data.exportedAt || new Date().toISOString(),
        notifications: Array.isArray(data.notifications) ? data.notifications : [],
        settings: typeof data.settings === "object" ? data.settings : {},
        templates: Array.isArray(data.templates) ? data.templates : [],
      };
    } catch {
      return null;
    }
  }

  static async validateAndRepair(backup: Partial<NotificationBackup>): Promise<NotificationBackup> {
    const repaired: NotificationBackup = {
      version: backup.version || "1.0",
      exportedAt: backup.exportedAt || new Date().toISOString(),
      notifications: [],
      settings: {
        autoRead: {
          enabled: false,
          afterDays: 7
        },
        autoDelete: {
          enabled: false,
          afterDays: 30
        },
        grouping: {
          enabled: false,
          byType: true,
          byPriority: true
        },
        display: {
          showReadNotifications: true,
          defaultSort: "newest"
        }
      },
      templates: [],
    };

    // 通知の修復
    if (Array.isArray(backup.notifications)) {
      repaired.notifications = backup.notifications.filter(notification => {
        return (
          notification &&
          typeof notification === "object" &&
          typeof notification.id === "string" &&
          typeof notification.message === "string" &&
          typeof notification.createdAt === "string"
        );
      });
    }

    // 設定の修復
    if (backup.settings && typeof backup.settings === "object") {
      repaired.settings = {
        autoRead: {
          enabled: Boolean(backup.settings.autoRead?.enabled),
          afterDays: Number(backup.settings.autoRead?.afterDays) || 7
        },
        autoDelete: {
          enabled: Boolean(backup.settings.autoDelete?.enabled),
          afterDays: Number(backup.settings.autoDelete?.afterDays) || 30
        },
        grouping: {
          enabled: Boolean(backup.settings.grouping?.enabled),
          byType: Boolean(backup.settings.grouping?.byType),
          byPriority: Boolean(backup.settings.grouping?.byPriority)
        },
        display: {
          showReadNotifications: Boolean(backup.settings.display?.showReadNotifications),
          defaultSort: backup.settings.display?.defaultSort || "newest"
        }
      };
    }

    // テンプレートの修復
    if (Array.isArray(backup.templates)) {
      repaired.templates = backup.templates.filter(template => {
        return (
          template &&
          typeof template === "object" &&
          typeof template.id === "string" &&
          typeof template.name === "string" &&
          typeof template.message === "string" &&
          typeof template.createdAt === "string" &&
          typeof template.updatedAt === "string"
        );
      });
    }

    return repaired;
  }

  static async recoverFromHistory(): Promise<NotificationBackup | null> {
    const history = BackupHistory.getHistory();
    if (history.length === 0) return null;

    // 最新のバックアップから順に復元を試みる
    for (const backup of history) {
      try {
        const backupData = await this.attemptRecovery(new Blob([backup.fileName]));
        if (backupData) {
          return this.validateAndRepair(backupData);
        }
      } catch {
        continue;
      }
    }

    return null;
  }
}

// バックアップの解凍
export const decompressBackup = async (compressedData: Blob): Promise<NotificationBackup> => {
  try {
    if (!compressedData || compressedData.size === 0) {
      throw new Error("圧縮データが空です。");
    }

    if (!window.DecompressionStream) {
      const text = await compressedData.text();
      try {
        const parsed = JSON.parse(text);
        if (!isValidBackupFormat(parsed)) {
          throw new Error("データの形式が不正です。");
        }
        return parsed;
      } catch (parseError) {
        console.error("バックアップデータの解析エラー:", parseError);
        const recovered = await BackupRecovery.attemptRecovery(compressedData);
        if (recovered) {
          const validated = BackupRecovery.validateAndRepair(recovered);
          if (!validated) {
            throw new Error("バックアップデータの修復に失敗しました。");
          }
          return validated;
        }
        throw new Error("バックアップデータの解析に失敗しました。データが破損している可能性があります。");
      }
    }

    const stream = compressedData.stream();
    const decompressedStream = stream.pipeThrough(new DecompressionStream("gzip"));
    const response = new Response(decompressedStream);
    const blob = await response.blob();
    const text = await blob.text();
    
    try {
      const parsed = JSON.parse(text);
      if (!isValidBackupFormat(parsed)) {
        throw new Error("データの形式が不正です。");
      }
      return parsed;
    } catch (parseError) {
      console.error("バックアップデータの解析エラー:", parseError);
      const recovered = await BackupRecovery.attemptRecovery(compressedData);
      if (recovered) {
        const validated = BackupRecovery.validateAndRepair(recovered);
        if (!validated) {
          throw new Error("バックアップデータの修復に失敗しました。");
        }
        return validated;
      }
      throw new Error("バックアップデータの解析に失敗しました。データが破損している可能性があります。");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    console.error("バックアップの解凍に失敗しました:", error);
    throw new Error("バックアップの解凍に失敗しました。ファイルが破損している可能性があります。");
  }
};

// バックアップデータの形式を検証する関数
function isValidBackupFormat(data: any): data is NotificationBackup {
  return (
    data &&
    typeof data === 'object' &&
    Array.isArray(data.notifications) &&
    typeof data.version === 'string' &&
    typeof data.timestamp === 'string'
  );
} 