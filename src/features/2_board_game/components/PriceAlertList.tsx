"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Edit2, Clock } from 'lucide-react';
import { type PriceAlert, type NotificationPriority } from '../logic/auction-system';
import { PriceAlertForm } from './PriceAlertForm';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';

interface PriceAlertListProps {
  alerts: PriceAlert[];
  onDelete: (auctionId: string) => void;
  onUpdate: (auctionId: string, data: {
    targetPrice: number;
    isAbove: boolean;
    priority: NotificationPriority;
    expiresAt?: Date;
  }) => void;
  onDeleteSelected: (auctionIds: string[]) => void;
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

export const PriceAlertList: React.FC<PriceAlertListProps> = ({
  alerts,
  onDelete,
  onUpdate,
  onDeleteSelected,
}) => {
  const [selectedAlerts, setSelectedAlerts] = React.useState<string[]>([]);
  const [editingAlert, setEditingAlert] = React.useState<PriceAlert | null>(null);
  const [expiresAt, setExpiresAt] = React.useState<string>("");

  const handleSelectAlert = (auctionId: string, selected: boolean) => {
    setSelectedAlerts(prev =>
      selected
        ? [...prev, auctionId]
        : prev.filter(id => id !== auctionId)
    );
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedAlerts(selected ? alerts.map(alert => alert.auctionId) : []);
  };

  const handleEdit = (alert: PriceAlert) => {
    setEditingAlert(alert);
    setExpiresAt(alert.expiresAt ? new Date(alert.expiresAt).toISOString().split('T')[0] : "");
  };

  const handleUpdate = (data: {
    targetPrice: number;
    isAbove: boolean;
    priority: NotificationPriority;
  }) => {
    if (!editingAlert) return;

    onUpdate(editingAlert.auctionId, {
      ...data,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
    });

    setEditingAlert(null);
    setExpiresAt("");
  };

  const handleDeleteSelected = () => {
    onDeleteSelected(selectedAlerts);
    setSelectedAlerts([]);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">価格アラート設定</CardTitle>
          {selectedAlerts.length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDeleteSelected}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              選択した{selectedAlerts.length}件を削除
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {alerts.length === 0 ? (
          <p className="text-center text-muted-foreground">
            設定されている価格アラートはありません
          </p>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedAlerts.length === alerts.length}
                onChange={e => handleSelectAll(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300"
              />
              <span className="text-sm text-muted-foreground">
                すべて選択
              </span>
            </div>
            {alerts.map(alert => (
              <div
                key={alert.auctionId}
                className="flex items-start gap-4 rounded-lg border p-4"
              >
                <input
                  type="checkbox"
                  checked={selectedAlerts.includes(alert.auctionId)}
                  onChange={e => handleSelectAlert(alert.auctionId, e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-gray-300"
                />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        priorityColors[alert.priority]
                      }`}
                    >
                      {priorityLabels[alert.priority]}
                    </span>
                    <span className="text-sm">
                      {alert.isAbove ? "価格が" : "価格が"}
                      <span className="font-medium">{alert.targetPrice}円</span>
                      {alert.isAbove ? "を上回ったら通知" : "を下回ったら通知"}
                    </span>
                  </div>
                  {alert.expiresAt && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>
                        {formatDistanceToNow(new Date(alert.expiresAt), {
                          addSuffix: true,
                          locale: ja,
                        })}まで
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(alert)}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDelete(alert.auctionId)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <Dialog open={!!editingAlert} onOpenChange={() => setEditingAlert(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>価格アラートの編集</DialogTitle>
          </DialogHeader>
          {editingAlert && (
            <>
              <PriceAlertForm
                currentPrice={editingAlert.targetPrice}
                onSubmit={handleUpdate}
                onCancel={() => setEditingAlert(null)}
              />
              <div className="space-y-2">
                <Label htmlFor="expiresAt">有効期限（任意）</Label>
                <Input
                  id="expiresAt"
                  type="date"
                  value={expiresAt}
                  onChange={e => setExpiresAt(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}; 