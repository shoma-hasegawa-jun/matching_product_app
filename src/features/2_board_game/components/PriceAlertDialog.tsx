"use client";

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';
import { PriceAlertForm } from './PriceAlertForm';
import { type NotificationPriority } from '../logic/auction-system';

interface PriceAlertDialogProps {
  currentPrice: number;
  onSetPriceAlert: (data: {
    targetPrice: number;
    isAbove: boolean;
    priority: NotificationPriority;
  }) => void;
}

export const PriceAlertDialog: React.FC<PriceAlertDialogProps> = ({
  currentPrice,
  onSetPriceAlert,
}) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const handleSubmit = (data: {
    targetPrice: number;
    isAbove: boolean;
    priority: NotificationPriority;
  }) => {
    onSetPriceAlert(data);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Bell className="mr-2 h-4 w-4" />
          価格アラートを設定
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>価格アラートの設定</DialogTitle>
        </DialogHeader>
        <PriceAlertForm
          currentPrice={currentPrice}
          onSubmit={handleSubmit}
          onCancel={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}; 