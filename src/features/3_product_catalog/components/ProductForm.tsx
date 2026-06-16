"use client";

import { useState } from "react";
import { Product, ProductHelpers } from "@/shared/models/Product";

interface ProductFormProps {
  initialData?: Partial<Product>;
  onSubmit: (data: Omit<Product, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  onCancel: () => void;
}

export function ProductForm({ initialData, onSubmit, onCancel }: ProductFormProps) {
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    description: initialData?.description || "",
    price: initialData?.price || 0,
    imageUrl: initialData?.imageUrl || "",
    category: initialData?.category || "",
    tags: initialData?.tags || [],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmit({
        ...formData,
      });
    } catch (err) {
      setError("商品の保存に失敗しました");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const tags = e.target.value.split(",").map((tag) => tag.trim());
    setFormData((prev) => ({ ...prev, tags }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="text-red-500">{error}</div>}
      
      <div>
        <label htmlFor="name" className="block text-sm font-medium mb-1">
          商品名
        </label>
        <input
          type="text"
          id="name"
          value={formData.name}
          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
          className="input w-full"
          required
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium mb-1">
          説明
        </label>
        <textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
          className="input w-full h-24"
          required
        />
      </div>

      <div>
        <label htmlFor="price" className="block text-sm font-medium mb-1">
          価格
        </label>
        <input
          type="number"
          id="price"
          value={formData.price}
          onChange={(e) => setFormData((prev) => ({ ...prev, price: Number(e.target.value) }))}
          className="input w-full"
          required
          min="0"
        />
      </div>

      <div>
        <label htmlFor="imageUrl" className="block text-sm font-medium mb-1">
          画像URL
        </label>
        <input
          type="url"
          id="imageUrl"
          value={formData.imageUrl}
          onChange={(e) => setFormData((prev) => ({ ...prev, imageUrl: e.target.value }))}
          className="input w-full"
          required
        />
      </div>

      <div>
        <label htmlFor="category" className="block text-sm font-medium mb-1">
          カテゴリ
        </label>
        <input
          type="text"
          id="category"
          value={formData.category}
          onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
          className="input w-full"
          required
        />
      </div>

      <div>
        <label htmlFor="tags" className="block text-sm font-medium mb-1">
          タグ（カンマ区切り）
        </label>
        <input
          type="text"
          id="tags"
          value={formData.tags.join(", ")}
          onChange={handleTagsChange}
          className="input w-full"
          placeholder="タグ1, タグ2, タグ3"
        />
      </div>

      <div className="flex gap-4">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? "保存中..." : "保存"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary"
          disabled={isSubmitting}
        >
          キャンセル
        </button>
      </div>
    </form>
  );
} 