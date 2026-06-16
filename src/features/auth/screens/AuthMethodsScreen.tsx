"use client";

import { useState } from "react";
import { useClerk } from "@clerk/nextjs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/shared/components/ui/alert";
import { AlertCircle, CheckCircle2, Smartphone, Mail, Key, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function AuthMethodsScreen() {
  const { user } = useClerk();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [methodToDelete, setMethodToDelete] = useState<"phone" | "email" | null>(null);

  const addPhoneNumber = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setSuccess(null);

      const response = await fetch("/api/auth/methods/phone", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("電話番号の追加に失敗しました。");
      }

      setSuccess("電話番号の追加を開始しました。");
    } catch (err) {
      setError(err instanceof Error ? err.message : "電話番号の追加に失敗しました。");
    } finally {
      setIsLoading(false);
    }
  };

  const addEmail = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setSuccess(null);

      const response = await fetch("/api/auth/methods/email", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("メールアドレスの追加に失敗しました。");
      }

      setSuccess("メールアドレスの追加を開始しました。");
    } catch (err) {
      setError(err instanceof Error ? err.message : "メールアドレスの追加に失敗しました。");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteMethod = async () => {
    if (!methodToDelete) return;

    try {
      setIsLoading(true);
      setError(null);
      setSuccess(null);

      const response = await fetch(`/api/auth/methods/${methodToDelete}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`${methodToDelete === "phone" ? "電話番号" : "メールアドレス"}の削除に失敗しました。`);
      }

      setSuccess(`${methodToDelete === "phone" ? "電話番号" : "メールアドレス"}を削除しました。`);
      setIsDeleteDialogOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "認証方法の削除に失敗しました。");
    } finally {
      setIsLoading(false);
    }
  };

  const openDeleteDialog = (method: "phone" | "email") => {
    setMethodToDelete(method);
    setIsDeleteDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">認証方法の設定</h1>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>エラー</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert>
          <CheckCircle2 className="h-4 w-4" />
          <AlertTitle>成功</AlertTitle>
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              電話番号認証
            </CardTitle>
            <CardDescription>
              電話番号を追加して、SMSによる認証を有効にします。
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-between items-center">
            <Button
              onClick={addPhoneNumber}
              disabled={isLoading || (user?.phoneNumbers?.length ?? 0) > 0}
            >
              {isLoading ? "処理中..." : "電話番号を追加"}
            </Button>
            {(user?.phoneNumbers?.length ?? 0) > 0 && (
              <Button
                variant="destructive"
                size="icon"
                onClick={() => openDeleteDialog("phone")}
                disabled={isLoading}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              メール認証
            </CardTitle>
            <CardDescription>
              メールアドレスを追加して、メールによる認証を有効にします。
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-between items-center">
            <Button
              onClick={addEmail}
              disabled={isLoading || (user?.emailAddresses?.length ?? 0) > 0}
            >
              {isLoading ? "処理中..." : "メールアドレスを追加"}
            </Button>
            {(user?.emailAddresses?.length ?? 0) > 0 && (
              <Button
                variant="destructive"
                size="icon"
                onClick={() => openDeleteDialog("email")}
                disabled={isLoading}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5" />
              パスワード認証
            </CardTitle>
            <CardDescription>
              パスワードを設定して、パスワードによる認証を有効にします。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => {}}
              disabled={isLoading || user?.passwordEnabled}
            >
              {isLoading ? "処理中..." : "パスワードを設定"}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>認証方法の削除</DialogTitle>
            <DialogDescription>
              {methodToDelete === "phone" ? "電話番号" : "メールアドレス"}を削除してもよろしいですか？
              この操作は取り消せません。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isLoading}
            >
              キャンセル
            </Button>
            <Button
              variant="destructive"
              onClick={deleteMethod}
              disabled={isLoading}
            >
              {isLoading ? "処理中..." : "削除"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
} 