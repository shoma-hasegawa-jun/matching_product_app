"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/shared/components/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';

interface RecipeEvaluationScreenProps {
  recipeId: string;
}

export default function RecipeEvaluationScreen({ recipeId }: RecipeEvaluationScreenProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [rating, setRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/recipe-evaluations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipeId,
          rating,
          comment,
        }),
      });

      if (!response.ok) {
        throw new Error('評価の保存に失敗しました');
      }

      toast({
        title: '評価を保存しました',
        description: 'レシピの評価が正常に保存されました。',
      });

      router.push(`/recipe/${recipeId}`);
    } catch (error) {
      toast({
        title: 'エラー',
        description: '評価の保存中にエラーが発生しました。',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="container mx-auto p-4">
      <Card className="p-6">
        <h1 className="text-2xl font-bold mb-6">レシピ評価</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="rating">評価</Label>
            <Input
              id="rating"
              type="number"
              min="1"
              max="5"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              required
            />
          </div>
          <div>
            <Label htmlFor="comment">コメント</Label>
            <Textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="レシピについての感想を入力してください"
            />
          </div>
          <Button type="submit">評価を保存</Button>
        </form>
      </Card>
    </div>
  );
} 