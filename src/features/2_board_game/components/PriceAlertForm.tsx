"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { type NotificationPriority } from '../logic/auction-system';

interface PriceAlertFormProps {
  currentPrice: number;
  onSubmit: (data: {
    targetPrice: number;
    isAbove: boolean;
    priority: NotificationPriority;
  }) => void;
  onCancel: () => void;
}

export const PriceAlertForm: React.FC<PriceAlertFormProps> = ({
  currentPrice,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = React.useState({
    targetPrice: currentPrice,
    isAbove: true,
    priority: "medium" as NotificationPriority,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>価格条件</Label>
        <RadioGroup
          value={formData.isAbove ? "above" : "below"}
          onValueChange={(value) =>
            setFormData(prev => ({ ...prev, isAbove: value === "above" }))
          }
          className="flex gap-4"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="above" id="above" />
            <Label htmlFor="above">価格が上回ったら通知</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="below" id="below" />
            <Label htmlFor="below">価格が下回ったら通知</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-2">
        <Label htmlFor="targetPrice">目標価格</Label>
        <Input
          id="targetPrice"
          type="number"
          min="0"
          step="100"
          value={formData.targetPrice}
          onChange={(e) =>
            setFormData(prev => ({
              ...prev,
              targetPrice: Number(e.target.value),
            }))
          }
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="priority">優先度</Label>
        <Select
          value={formData.priority}
          onValueChange={(value: NotificationPriority) =>
            setFormData(prev => ({ ...prev, priority: value }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="優先度を選択" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="high">高</SelectItem>
            <SelectItem value="medium">中</SelectItem>
            <SelectItem value="low">低</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          キャンセル
        </Button>
        <Button type="submit">設定する</Button>
      </div>
    </form>
  );
}; 