"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface PasswordPolicyProps {
  userId: string;
}

interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  preventReuse: number;
  expiresInDays: number;
}

export function PasswordPolicy({ userId }: PasswordPolicyProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [policy, setPolicy] = useState<PasswordPolicy>({
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    preventReuse: 5,
    expiresInDays: 90,
  });

  useEffect(() => {
    fetchPasswordPolicy();
  }, []);

  const fetchPasswordPolicy = async () => {
    try {
      const response = await fetch("/api/auth/password-policy");
      if (!response.ok) throw new Error("Failed to fetch password policy");
      const data = await response.json();
      setPolicy(data);
    } catch (error) {
      setError("パスワードポリシーの取得に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      const response = await fetch("/api/auth/password-policy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(policy),
      });

      if (!response.ok) throw new Error("Failed to update password policy");
      setSuccess("パスワードポリシーを更新しました");
    } catch (error) {
      setError("パスワードポリシーの更新に失敗しました");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-6">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>パスワードポリシー</CardTitle>
        <CardDescription>
          アカウントのパスワード要件を設定します
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-4">
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-6">
          <div className="space-y-2">
            <Label>最小文字数</Label>
            <Input
              type="number"
              min={8}
              max={32}
              value={policy.minLength}
              onChange={(e) =>
                setPolicy({ ...policy, minLength: parseInt(e.target.value) })
              }
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>大文字を含める</Label>
              <Switch
                checked={policy.requireUppercase}
                onCheckedChange={(checked) =>
                  setPolicy({ ...policy, requireUppercase: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>小文字を含める</Label>
              <Switch
                checked={policy.requireLowercase}
                onCheckedChange={(checked) =>
                  setPolicy({ ...policy, requireLowercase: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>数字を含める</Label>
              <Switch
                checked={policy.requireNumbers}
                onCheckedChange={(checked) =>
                  setPolicy({ ...policy, requireNumbers: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>特殊文字を含める</Label>
              <Switch
                checked={policy.requireSpecialChars}
                onCheckedChange={(checked) =>
                  setPolicy({ ...policy, requireSpecialChars: checked })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>パスワード再利用の防止（直近の回数）</Label>
            <Input
              type="number"
              min={0}
              max={10}
              value={policy.preventReuse}
              onChange={(e) =>
                setPolicy({ ...policy, preventReuse: parseInt(e.target.value) })
              }
            />
          </div>

          <div className="space-y-2">
            <Label>パスワードの有効期限（日数）</Label>
            <Input
              type="number"
              min={0}
              max={365}
              value={policy.expiresInDays}
              onChange={(e) =>
                setPolicy({ ...policy, expiresInDays: parseInt(e.target.value) })
              }
            />
          </div>

          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            保存
          </Button>
        </div>
      </CardContent>
    </Card>
  );
} 