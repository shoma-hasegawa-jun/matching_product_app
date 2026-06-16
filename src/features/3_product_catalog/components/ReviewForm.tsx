"use client";

import { useState } from "react";
import { Star, Image as ImageIcon, X } from "lucide-react";
import { CreateReviewInput } from "@/shared/models/Review";
import Image from "next/image";

interface ReviewFormProps {
  productId: string;
  onSubmit: (input: CreateReviewInput) => Promise<void>;
  onCancel: () => void;
  initialRating?: number;
  initialTitle?: string;
  initialContent?: string;
  initialImages?: string[];
  isEditing?: boolean;
}

export function ReviewForm({
  productId,
  onSubmit,
  onCancel,
  initialRating = 0,
  initialTitle = "",
  initialContent = "",
  initialImages = [],
  isEditing = false,
}: ReviewFormProps) {
  const [rating, setRating] = useState(initialRating);
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [images, setImages] = useState<string[]>(initialImages);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setError("評価を選択してください");
      return;
    }
    if (!title.trim()) {
      setError("タイトルを入力してください");
      return;
    }
    if (!content.trim()) {
      setError("レビュー内容を入力してください");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmit({
        productId,
        rating,
        title: title.trim(),
        content: content.trim(),
        images,
      });
      onCancel();
    } catch (err) {
      setError("レビューの投稿に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    // TODO: 実際の画像アップロード処理を実装
    // 現在はモック実装
    const newImages = Array.from(files).map(
      (file) => URL.createObjectURL(file)
    );
    setImages((prev) => [...prev, ...newImages]);
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          評価
        </label>
        <div className="flex gap-1">
          {Array.from({ length: 5 }).map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setRating(index + 1)}
              className="focus:outline-none"
            >
              <Star
                size={24}
                className={
                  index < rating
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                }
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="title"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          タイトル
        </label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
          placeholder="レビューのタイトルを入力"
        />
      </div>

      <div>
        <label
          htmlFor="content"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          レビュー内容
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={5}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
          placeholder="商品の使用感や感想を入力"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          画像
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 mb-2">
          {images.map((imageUrl, index) => (
            <div key={index} className="relative aspect-square">
              <Image
                src={imageUrl}
                alt="レビュー画像"
                fill
                className="object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute top-1 right-1 p-1 bg-white rounded-full shadow hover:bg-gray-100"
              >
                <X size={16} />
              </button>
            </div>
          ))}
          {images.length < 4 && (
            <label className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-primary transition-colors">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
              <ImageIcon size={24} className="text-gray-400" />
            </label>
          )}
        </div>
        <p className="text-sm text-gray-500">
          最大4枚までアップロード可能です
        </p>
      </div>

      <div className="flex justify-end gap-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
          disabled={isSubmitting}
        >
          キャンセル
        </button>
        <button
          type="submit"
          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? "送信中..."
            : isEditing
            ? "更新する"
            : "レビューを投稿"}
        </button>
      </div>
    </form>
  );
} 