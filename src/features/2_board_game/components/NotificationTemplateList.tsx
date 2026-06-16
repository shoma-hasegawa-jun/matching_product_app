"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import {
  type NotificationTemplate,
  type NotificationTemplateState,
  type NotificationPriority,
} from '../logic/auction-system';

interface NotificationTemplateListProps {
  state: NotificationTemplateState;
  onCreate: (template: Omit<NotificationTemplate, "id" | "createdAt" | "updatedAt">) => void;
  onUpdate: (templateId: string, updates: Partial<Omit<NotificationTemplate, "id" | "createdAt" | "updatedAt">>) => void;
  onDelete: (templateId: string) => void;
}

const priorityLabels: Record<NotificationPriority, string> = {
  high: "高",
  medium: "中",
  low: "低",
};

const typeLabels: Record<NotificationTemplate["type"], string> = {
  price_alert: "価格アラート",
  bid: "入札",
  end: "終了",
  cancel: "キャンセル",
};

export const NotificationTemplateList: React.FC<NotificationTemplateListProps> = ({
  state,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = React.useState(false);
  const [editingTemplate, setEditingTemplate] = React.useState<NotificationTemplate | null>(null);
  const [newTemplate, setNewTemplate] = React.useState<Omit<NotificationTemplate, "id" | "createdAt" | "updatedAt">>({
    name: "",
    type: "price_alert",
    message: "",
    priority: "medium",
    variables: [],
  });

  const handleCreate = () => {
    onCreate(newTemplate);
    setNewTemplate({
      name: "",
      type: "price_alert",
      message: "",
      priority: "medium",
      variables: [],
    });
    setIsCreateDialogOpen(false);
  };

  const handleUpdate = () => {
    if (editingTemplate) {
      onUpdate(editingTemplate.id, {
        name: editingTemplate.name,
        type: editingTemplate.type,
        message: editingTemplate.message,
        priority: editingTemplate.priority,
        variables: editingTemplate.variables,
      });
      setEditingTemplate(null);
    }
  };

  const handleMessageChange = (message: string) => {
    const variables = Array.from(message.matchAll(/\{([^}]+)\}/g)).map(match => match[1]);
    if (editingTemplate) {
      setEditingTemplate({
        ...editingTemplate,
        message,
        variables: [...new Set(variables)],
      });
    } else {
      setNewTemplate({
        ...newTemplate,
        message,
        variables: [...new Set(variables)],
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">通知テンプレート</CardTitle>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                新規作成
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>通知テンプレートの作成</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>テンプレート名</Label>
                  <Input
                    value={newTemplate.name}
                    onChange={(e) =>
                      setNewTemplate({ ...newTemplate, name: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>種類</Label>
                  <Select
                    value={newTemplate.type}
                    onValueChange={(value) =>
                      setNewTemplate({
                        ...newTemplate,
                        type: value as NotificationTemplate["type"],
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(typeLabels).map(([type, label]) => (
                        <SelectItem key={type} value={type}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>優先度</Label>
                  <Select
                    value={newTemplate.priority}
                    onValueChange={(value) =>
                      setNewTemplate({
                        ...newTemplate,
                        priority: value as NotificationPriority,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(priorityLabels).map(([priority, label]) => (
                        <SelectItem key={priority} value={priority}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>メッセージ</Label>
                  <Input
                    value={newTemplate.message}
                    onChange={(e) => handleMessageChange(e.target.value)}
                    placeholder="例: {itemName}の価格が{price}円を{condition}しました"
                  />
                  {newTemplate.variables.length > 0 && (
                    <div className="text-sm text-muted-foreground">
                      変数: {newTemplate.variables.join(", ")}
                    </div>
                  )}
                </div>
                <Button onClick={handleCreate}>作成</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {Object.values(state.templates).length === 0 ? (
            <p className="text-center text-muted-foreground">
              テンプレートはありません
            </p>
          ) : (
            Object.values(state.templates).map((template) => (
              <div
                key={template.id}
                className="flex items-start justify-between rounded-lg border p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{template.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {typeLabels[template.type]}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {priorityLabels[template.priority]}
                    </span>
                  </div>
                  <p className="text-sm">{template.message}</p>
                  {template.variables.length > 0 && (
                    <div className="text-sm text-muted-foreground">
                      変数: {template.variables.join(", ")}
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setEditingTemplate(template)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDelete(template.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>

      <Dialog open={!!editingTemplate} onOpenChange={() => setEditingTemplate(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>通知テンプレートの編集</DialogTitle>
          </DialogHeader>
          {editingTemplate && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>テンプレート名</Label>
                <Input
                  value={editingTemplate.name}
                  onChange={(e) =>
                    setEditingTemplate({
                      ...editingTemplate,
                      name: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>種類</Label>
                <Select
                  value={editingTemplate.type}
                  onValueChange={(value) =>
                    setEditingTemplate({
                      ...editingTemplate,
                      type: value as NotificationTemplate["type"],
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(typeLabels).map(([type, label]) => (
                      <SelectItem key={type} value={type}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>優先度</Label>
                <Select
                  value={editingTemplate.priority}
                  onValueChange={(value) =>
                    setEditingTemplate({
                      ...editingTemplate,
                      priority: value as NotificationPriority,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(priorityLabels).map(([priority, label]) => (
                      <SelectItem key={priority} value={priority}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>メッセージ</Label>
                <Input
                  value={editingTemplate.message}
                  onChange={(e) => handleMessageChange(e.target.value)}
                  placeholder="例: {itemName}の価格が{price}円を{condition}しました"
                />
                {editingTemplate.variables.length > 0 && (
                  <div className="text-sm text-muted-foreground">
                    変数: {editingTemplate.variables.join(", ")}
                  </div>
                )}
              </div>
              <Button onClick={handleUpdate}>更新</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}; 