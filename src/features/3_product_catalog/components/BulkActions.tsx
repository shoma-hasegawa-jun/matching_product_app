"use client";

import { useState } from "react";
import { Product } from "@/shared/models/Product";

interface BulkActionsProps {
  selectedProducts: Product[];
  onDelete: (products: Product[]) => Promise<void>;
  onCategoryChange: (products: Product[], category: string) => Promise<void>;
  onTagAdd: (products: Product[], tag: string) => Promise<void>;
  onTagRemove: (products: Product[], tag: string) => Promise<void>;
}

export function BulkActions({
  selectedProducts,
  onDelete,
  onCategoryChange,
  onTagAdd,
  onTagRemove,
}: BulkActionsProps) {
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [newTag, setNewTag] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      await onDelete(selectedProducts);
      setIsDeleteConfirmOpen(false);
    } catch (error) {
      console.error("一括削除に失敗しました:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategoryChange = async () => {
    if (!newCategory) return;
    setIsLoading(true);
    try {
      await onCategoryChange(selectedProducts, newCategory);
      setNewCategory("");
    } catch (error) {
      console.error("カテゴリの変更に失敗しました:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTagAdd = async () => {
    if (!newTag) return;
    setIsLoading(true);
    try {
      await onTagAdd(selectedProducts, newTag);
      setNewTag("");
    } catch (error) {
      console.error("タグの追加に失敗しました:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (selectedProducts.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 shadow-lg">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-sm">
            {selectedProducts.length}個の商品を選択中
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="新しいカテゴリ"
                className="input"
              />
              <button
                onClick={handleCategoryChange}
                disabled={isLoading || !newCategory}
                className="btn btn-secondary"
              >
                カテゴリ変更
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="新しいタグ"
                className="input"
              />
              <button
                onClick={handleTagAdd}
                disabled={isLoading || !newTag}
                className="btn btn-secondary"
              >
                タグ追加
              </button>
            </div>

            <button
              onClick={() => setIsDeleteConfirmOpen(true)}
              disabled={isLoading}
              className="btn btn-primary bg-red-500 hover:bg-red-600"
            >
              一括削除
            </button>
          </div>
        </div>
      </div>

      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">一括削除の確認</h2>
            <p className="mb-6">
              {selectedProducts.length}個の商品を削除してもよろしいですか？
              この操作は取り消せません。
            </p>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="btn btn-secondary"
                disabled={isLoading}
              >
                キャンセル
              </button>
              <button
                onClick={handleDelete}
                className="btn btn-primary bg-red-500 hover:bg-red-600"
                disabled={isLoading}
              >
                {isLoading ? "削除中..." : "削除"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 