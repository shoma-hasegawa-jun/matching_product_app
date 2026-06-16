"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { type NotificationSettings } from '../logic/auction-system';

interface NotificationSettingsProps {
  settings: NotificationSettings;
  onChange: (settings: NotificationSettings) => void;
}

const NotificationSettings: React.FC<NotificationSettingsProps> = ({
  settings,
  onChange,
}) => {
  const handleChange = <K extends keyof NotificationSettings>(
    section: K,
    value: NotificationSettings[K]
  ) => {
    onChange({
      ...settings,
      [section]: value,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">通知設定</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-sm font-medium">自動整理</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>自動既読</Label>
                <p className="text-sm text-muted-foreground">
                  指定した日数経過後に自動的に既読にする
                </p>
              </div>
              <Switch
                checked={settings.autoRead.enabled}
                onCheckedChange={(checked) =>
                  handleChange("autoRead", {
                    ...settings.autoRead,
                    enabled: checked,
                  })
                }
              />
            </div>
            {settings.autoRead.enabled && (
              <div className="flex items-center gap-2">
                <Label>日数</Label>
                <Input
                  type="number"
                  min={1}
                  value={settings.autoRead.afterDays}
                  onChange={(e) =>
                    handleChange("autoRead", {
                      ...settings.autoRead,
                      afterDays: parseInt(e.target.value) || 7,
                    })
                  }
                  className="w-20"
                />
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>自動削除</Label>
                <p className="text-sm text-muted-foreground">
                  指定した日数経過後に自動的に削除する
                </p>
              </div>
              <Switch
                checked={settings.autoDelete.enabled}
                onCheckedChange={(checked) =>
                  handleChange("autoDelete", {
                    ...settings.autoDelete,
                    enabled: checked,
                  })
                }
              />
            </div>
            {settings.autoDelete.enabled && (
              <div className="flex items-center gap-2">
                <Label>日数</Label>
                <Input
                  type="number"
                  min={1}
                  value={settings.autoDelete.afterDays}
                  onChange={(e) =>
                    handleChange("autoDelete", {
                      ...settings.autoDelete,
                      afterDays: parseInt(e.target.value) || 30,
                    })
                  }
                  className="w-20"
                />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-medium">グループ化</h3>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>グループ化を有効にする</Label>
              <p className="text-sm text-muted-foreground">
                通知を種類や優先度でグループ化する
              </p>
            </div>
            <Switch
              checked={settings.grouping.enabled}
              onCheckedChange={(checked) =>
                handleChange("grouping", {
                  ...settings.grouping,
                  enabled: checked,
                })
              }
            />
          </div>
          {settings.grouping.enabled && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Switch
                  checked={settings.grouping.byType}
                  onCheckedChange={(checked) =>
                    handleChange("grouping", {
                      ...settings.grouping,
                      byType: checked,
                    })
                  }
                />
                <Label>種類でグループ化</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={settings.grouping.byPriority}
                  onCheckedChange={(checked) =>
                    handleChange("grouping", {
                      ...settings.grouping,
                      byPriority: checked,
                    })
                  }
                />
                <Label>優先度でグループ化</Label>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-medium">表示設定</h3>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>既読通知を表示</Label>
              <p className="text-sm text-muted-foreground">
                既読の通知も表示する
              </p>
            </div>
            <Switch
              checked={settings.display.showReadNotifications}
              onCheckedChange={(checked) =>
                handleChange("display", {
                  ...settings.display,
                  showReadNotifications: checked,
                })
              }
            />
          </div>
          <div className="space-y-2">
            <Label>デフォルトの並び順</Label>
            <Select
              value={settings.display.defaultSort}
              onValueChange={(value) =>
                handleChange("display", {
                  ...settings.display,
                  defaultSort: value as NotificationSettings["display"]["defaultSort"],
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">新しい順</SelectItem>
                <SelectItem value="oldest">古い順</SelectItem>
                <SelectItem value="priority">優先度順</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export { NotificationSettings }; 