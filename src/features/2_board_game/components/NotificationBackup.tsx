"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Upload, Clock, AlertCircle, Lock, History, Settings } from "lucide-react";
import {
  type NotificationBackup,
  type Notification,
  type NotificationSettings,
  type NotificationTemplate,
  createNotificationBackup,
  exportNotificationBackup,
  importNotificationBackup,
  validateNotificationBackup,
} from "../logic/auction-system";
import {
  encryptBackup,
  decryptBackup,
  validateBackupPassword,
  BackupHistory,
  AutoBackup,
  compressBackup,
  decompressBackup,
  type BackupMetadata,
} from "../logic/backup-service";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import toast from "react-hot-toast";

interface NotificationBackupProps {
  notifications: Notification[];
  settings: NotificationSettings;
  templates: NotificationTemplate[];
  onBackup: (backup: NotificationBackup) => void;
  onRestore: (backup: NotificationBackup) => void;
}

export const NotificationBackupView: React.FC<NotificationBackupProps> = ({
  notifications,
  settings,
  templates,
  onBackup,
  onRestore,
}) => {
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [backupHistory, setBackupHistory] = React.useState<BackupMetadata[]>([]);
  const [autoBackupSettings, setAutoBackupSettings] = React.useState(AutoBackup.getSettings());
  const [encryptionPassword, setEncryptionPassword] = React.useState("");
  const [showPasswordDialog, setShowPasswordDialog] = React.useState(false);
  const [isEncrypting, setIsEncrypting] = React.useState(false);

  React.useEffect(() => {
    setBackupHistory(BackupHistory.getHistory());
  }, []);

  const handleBackup = async () => {
    try {
      setIsProcessing(true);
      const backup = createNotificationBackup(notifications, settings, templates);
      
      // バックアップの圧縮
      const compressedData = await compressBackup(backup);
      
      // 暗号化が必要な場合
      let finalData: Blob;
      if (isEncrypting) {
        if (!encryptionPassword) {
          setShowPasswordDialog(true);
          return;
        }
        const encryptedData = encryptBackup(backup, encryptionPassword);
        finalData = new Blob([encryptedData], { type: "application/encrypted" });
      } else {
        finalData = compressedData;
      }

      // バックアップファイルをダウンロード
      const url = URL.createObjectURL(finalData);
      const a = document.createElement("a");
      a.href = url;
      a.download = `notification-backup-${new Date().toISOString()}.${isEncrypting ? "enc" : "json"}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // バックアップ履歴に追加
      const metadata: BackupMetadata = {
        id: crypto.randomUUID(),
        fileName: a.download,
        createdAt: new Date().toISOString(),
        size: finalData.size,
        isEncrypted: isEncrypting,
      };
      BackupHistory.addToHistory(metadata);
      setBackupHistory(BackupHistory.getHistory());

      // 自動バックアップの設定を更新
      if (autoBackupSettings.enabled) {
        AutoBackup.updateLastBackup();
      }

      onBackup(backup);
      toast.success("バックアップが完了しました");
    } catch (error) {
      toast.error("バックアップの作成に失敗しました");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRestore = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsProcessing(true);
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const data = e.target?.result as string | ArrayBuffer;
          let backup: NotificationBackup;

          if (file.name.endsWith(".enc")) {
            if (!encryptionPassword) {
              setShowPasswordDialog(true);
              return;
            }
            backup = decryptBackup(data as string, encryptionPassword);
          } else {
            const decompressedData = await decompressBackup(new Blob([data]));
            backup = decompressedData;
          }
          
          if (validateNotificationBackup(backup)) {
            onRestore(backup);
            toast.success("バックアップの復元が完了しました");
          } else {
            toast.error("無効なバックアップファイルです");
          }
        } catch (error) {
          toast.error("バックアップの復元に失敗しました");
        } finally {
          setIsProcessing(false);
        }
      };

      reader.readAsText(file);
    } catch (error) {
      toast.error("ファイルの読み込みに失敗しました");
      setIsProcessing(false);
    }
  };

  const handleAutoBackupSettingsChange = (settings: { enabled: boolean; interval: number }) => {
    const newSettings = {
      ...autoBackupSettings,
      ...settings,
      lastBackup: autoBackupSettings.lastBackup,
    };
    AutoBackup.updateSettings(newSettings);
    setAutoBackupSettings(newSettings);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">通知のバックアップ</h2>
        <div className="space-x-2">
          <Button 
            onClick={handleBackup} 
            disabled={isProcessing}
          >
            <Download className="mr-2 h-4 w-4" />
            {isProcessing ? "処理中..." : "バックアップを作成"}
          </Button>
          <Button 
            asChild
            disabled={isProcessing}
          >
            <label>
              <Upload className="mr-2 h-4 w-4" />
              {isProcessing ? "処理中..." : "バックアップを復元"}
              <input
                type="file"
                accept=".json,.enc"
                className="hidden"
                onChange={handleRestore}
                disabled={isProcessing}
              />
            </label>
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="mr-2 h-4 w-4" />
                設定
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>バックアップ設定</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>暗号化</Label>
                  <Switch
                    checked={isEncrypting}
                    onCheckedChange={setIsEncrypting}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>自動バックアップ</Label>
                  <Switch
                    checked={autoBackupSettings.enabled}
                    onCheckedChange={(checked) => 
                      handleAutoBackupSettingsChange({
                        ...autoBackupSettings,
                        enabled: checked,
                      })
                    }
                  />
                </div>
                {autoBackupSettings.enabled && (
                  <div className="space-y-2">
                    <Label>バックアップ間隔</Label>
                    <Select
                      value={String(autoBackupSettings.interval)}
                      onValueChange={(value) =>
                        handleAutoBackupSettingsChange({
                          ...autoBackupSettings,
                          interval: Number(value),
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3600000">1時間</SelectItem>
                        <SelectItem value="86400000">24時間</SelectItem>
                        <SelectItem value="604800000">1週間</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>バックアップ情報</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span>通知数</span>
                <span className="font-medium">{notifications.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>テンプレート数</span>
                <span className="font-medium">{templates.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>設定</span>
                <span className="font-medium">
                  {settings.autoRead.enabled ? "自動既読: 有効" : "自動既読: 無効"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <History className="mr-2 h-5 w-5" />
              バックアップ履歴
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {backupHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center p-2 rounded hover:bg-gray-50"
                >
                  <div>
                    <div className="font-medium">{item.fileName}</div>
                    <div className="text-sm text-gray-500">
                      {new Date(item.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {item.isEncrypted && (
                      <Lock className="h-4 w-4 text-gray-400" />
                    )}
                    <span className="text-sm text-gray-500">
                      {(item.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-yellow-50 border-yellow-200">
        <CardHeader>
          <CardTitle className="flex items-center text-yellow-800">
            <AlertCircle className="mr-2 h-5 w-5" />
            注意事項
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc list-inside space-y-2 text-yellow-700">
            <li>バックアップファイルは安全な場所に保管してください</li>
            <li>暗号化を有効にすると、パスワードが必要になります</li>
            <li>定期的なバックアップをお勧めします</li>
            <li>復元時は既存のデータが上書きされます</li>
          </ul>
        </CardContent>
      </Card>

      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>パスワード入力</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>暗号化パスワード</Label>
              <Input
                type="password"
                value={encryptionPassword}
                onChange={(e) => setEncryptionPassword(e.target.value)}
                placeholder="パスワードを入力"
              />
            </div>
            <Button
              onClick={() => {
                if (encryptionPassword) {
                  setShowPasswordDialog(false);
                  handleBackup();
                }
              }}
            >
              確定
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}; 