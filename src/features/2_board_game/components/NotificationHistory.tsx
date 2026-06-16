"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, Check, Trash2, Download, Upload } from 'lucide-react';
import { type Notification, type NotificationPriority } from '../logic/auction-system';
import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';

interface NotificationHistoryProps {
  notifications: Notification[];
  onMarkAsRead: (notificationId: string) => void;
  onDelete: (notificationId: string) => void;
  onExport: () => void;
  onImport: (file: File) => void;
}

const priorityColors: Record<NotificationPriority, string> = {
  high: "bg-red-100 text-red-800",
  medium: "bg-yellow-100 text-yellow-800",
  low: "bg-blue-100 text-blue-800",
};

const priorityLabels: Record<NotificationPriority, string> = {
  high: "高",
  medium: "中",
  low: "低",
};

const typeLabels: Record<Notification["type"], string> = {
  price_alert: "価格アラート",
  bid: "入札",
  end: "終了",
  cancel: "キャンセル",
};

export const NotificationHistory: React.FC<NotificationHistoryProps> = ({
  notifications,
  onMarkAsRead,
  onDelete,
  onExport,
  onImport,
}) => {
  const [filter, setFilter] = React.useState<{
    type?: Notification["type"];
    priority?: NotificationPriority;
    isRead?: boolean;
    search?: string;
  }>({});
  const [selectedNotifications, setSelectedNotifications] = React.useState<Set<string>>(new Set());

  const filteredNotifications = notifications.filter(notification => {
    if (filter.type && notification.type !== filter.type) return false;
    if (filter.priority && notification.priority !== filter.priority) return false;
    if (filter.isRead !== undefined && notification.isRead !== filter.isRead) return false;
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      return (
        notification.message.toLowerCase().includes(searchLower) ||
        typeLabels[notification.type].toLowerCase().includes(searchLower) ||
        priorityLabels[notification.priority].toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedNotifications(new Set(filteredNotifications.map(n => n.id)));
    } else {
      setSelectedNotifications(new Set());
    }
  };

  const handleSelectNotification = (notificationId: string, checked: boolean) => {
    const newSelected = new Set(selectedNotifications);
    if (checked) {
      newSelected.add(notificationId);
    } else {
      newSelected.delete(notificationId);
    }
    setSelectedNotifications(newSelected);
  };

  const handleBulkMarkAsRead = () => {
    selectedNotifications.forEach(id => onMarkAsRead(id));
    setSelectedNotifications(new Set());
  };

  const handleBulkDelete = () => {
    selectedNotifications.forEach(id => onDelete(id));
    setSelectedNotifications(new Set());
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImport(file);
    }
  };

  const stats = {
    total: notifications.length,
    unread: notifications.filter(n => !n.isRead).length,
    byType: notifications.reduce((acc, n) => {
      acc[n.type] = (acc[n.type] || 0) + 1;
      return acc;
    }, {} as Record<Notification["type"], number>),
    byPriority: notifications.reduce((acc, n) => {
      acc[n.priority] = (acc[n.priority] || 0) + 1;
      return acc;
    }, {} as Record<NotificationPriority, number>),
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">通知履歴</CardTitle>
          <div className="flex items-center gap-2">
            {selectedNotifications.size > 0 && (
              <div className="flex items-center gap-2 mr-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkMarkAsRead}
                >
                  <Check className="mr-2 h-4 w-4" />
                  選択を既読
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkDelete}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  選択を削除
                </Button>
              </div>
            )}
            <Button variant="outline" size="sm" onClick={onExport}>
              <Download className="mr-2 h-4 w-4" />
              エクスポート
            </Button>
            <Button variant="outline" size="sm" asChild>
              <label>
                <Upload className="mr-2 h-4 w-4" />
                インポート
                <input
                  type="file"
                  className="hidden"
                  accept=".json"
                  onChange={handleImport}
                />
              </label>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4 grid grid-cols-4 gap-4">
          <div className="rounded-lg border p-4">
            <div className="text-sm text-muted-foreground">総通知数</div>
            <div className="text-2xl font-bold">{stats.total}</div>
          </div>
          <div className="rounded-lg border p-4">
            <div className="text-sm text-muted-foreground">未読通知</div>
            <div className="text-2xl font-bold">{stats.unread}</div>
          </div>
          <div className="rounded-lg border p-4">
            <div className="text-sm text-muted-foreground">種類別</div>
            <div className="mt-1 space-y-1">
              {Object.entries(stats.byType).map(([type, count]) => (
                <div key={type} className="flex justify-between text-sm">
                  <span>{typeLabels[type as Notification["type"]]}</span>
                  <span className="font-medium">{count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border p-4">
            <div className="text-sm text-muted-foreground">優先度別</div>
            <div className="mt-1 space-y-1">
              {Object.entries(stats.byPriority).map(([priority, count]) => (
                <div key={priority} className="flex justify-between text-sm">
                  <span>{priorityLabels[priority as NotificationPriority]}</span>
                  <span className="font-medium">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-4 flex items-center gap-4">
          <Input
            placeholder="通知を検索..."
            value={filter.search || ""}
            onChange={(e) =>
              setFilter(prev => ({
                ...prev,
                search: e.target.value || undefined,
              }))
            }
            className="max-w-sm"
          />
          <Select
            value={filter.type || ""}
            onValueChange={(value) =>
              setFilter(prev => ({
                ...prev,
                type: value as Notification["type"] || undefined,
              }))
            }
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="種類でフィルター" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">すべて</SelectItem>
              {Object.entries(typeLabels).map(([type, label]) => (
                <SelectItem key={type} value={type}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filter.priority || ""}
            onValueChange={(value) =>
              setFilter(prev => ({
                ...prev,
                priority: value as NotificationPriority || undefined,
              }))
            }
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="優先度でフィルター" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">すべて</SelectItem>
              {Object.entries(priorityLabels).map(([priority, label]) => (
                <SelectItem key={priority} value={priority}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filter.isRead === undefined ? "" : filter.isRead.toString()}
            onValueChange={(value) =>
              setFilter(prev => ({
                ...prev,
                isRead: value === "" ? undefined : value === "true",
              }))
            }
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="既読状態でフィルター" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">すべて</SelectItem>
              <SelectItem value="false">未読</SelectItem>
              <SelectItem value="true">既読</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <p className="text-center text-muted-foreground">
              通知はありません
            </p>
          ) : (
            <>
              <div className="flex items-center gap-2 p-2">
                <Checkbox
                  checked={
                    filteredNotifications.length > 0 &&
                    filteredNotifications.every(n => selectedNotifications.has(n.id))
                  }
                  onCheckedChange={handleSelectAll}
                />
                <span className="text-sm text-muted-foreground">
                  {selectedNotifications.size}件選択中
                </span>
              </div>
              {filteredNotifications.map(notification => (
                <div
                  key={notification.id}
                  className={`flex items-start gap-4 rounded-lg border p-4 ${
                    notification.isRead ? "bg-gray-50" : "bg-white"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedNotifications.has(notification.id)}
                      onCheckedChange={(checked) =>
                        handleSelectNotification(notification.id, checked as boolean)
                      }
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          priorityColors[notification.priority]
                        }`}
                      >
                        {priorityLabels[notification.priority]}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {typeLabels[notification.type]}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {formatDistanceToNow(notification.createdAt, {
                          addSuffix: true,
                          locale: ja,
                        })}
                      </span>
                    </div>
                    <p className="mt-1">{notification.message}</p>
                  </div>
                  <div className="flex gap-2">
                    {!notification.isRead && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onMarkAsRead(notification.id)}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => onMarkAsRead(notification.id)}
                          disabled={notification.isRead}
                        >
                          <Check className="mr-2 h-4 w-4" />
                          既読にする
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onDelete(notification.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          削除
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}; 