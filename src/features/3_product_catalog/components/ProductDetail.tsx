"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Product } from "@/shared/models/Product";
import { X, Heart, Share2, ShoppingCart, Star } from "lucide-react";
import { useReviews } from "../hooks/useReviews";
import { ReviewList } from "./ReviewList";
import { ReviewForm } from "./ReviewForm";
import { CreateReviewInput } from "@/shared/models/Review";

interface ProductDetailProps {
  product: Product;
  onClose: () => void;
  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
  onLike?: (product: Product) => void;
  onShare?: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
}

export function ProductDetail({
  product,
  onClose,
  onEdit,
  onDelete,
  onLike,
  onShare,
  onAddToCart,
}: ProductDetailProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isReviewFormOpen, setIsReviewFormOpen] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const {
    reviews,
    loading: reviewsLoading,
    error: reviewsError,
    createReview,
    updateReview,
    deleteReview,
    markHelpful,
  } = useReviews(product.id);

  const handleLike = () => {
    setIsLiked(!isLiked);
    onLike?.(product);
  };

  const handleReviewSubmit = async (input: CreateReviewInput) => {
    if (editingReviewId) {
      await updateReview(editingReviewId, input);
    } else {
      await createReview(input);
    }
    setEditingReviewId(null);
    setIsReviewFormOpen(false);
  };

  const handleReviewEdit = (reviewId: string) => {
    const review = reviews.find((r) => r.id === reviewId);
    if (review) {
      setEditingReviewId(reviewId);
      setIsReviewFormOpen(true);
    }
  };

  const handleReviewDelete = async (reviewId: string) => {
    if (window.confirm("このレビューを削除してもよろしいですか？")) {
      await deleteReview(reviewId);
    }
  };

  const averageRating =
    reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length || 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-2xl font-bold">{product.name}</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* 商品画像 */}
            <div className="space-y-4">
              <div className="relative aspect-square rounded-lg overflow-hidden">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {product.images?.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 ${
                      selectedImage === index
                        ? "ring-2 ring-primary"
                        : "hover:opacity-80"
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.name} - 画像${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* 商品情報 */}
            <div className="space-y-6">
              <div>
                <p className="text-3xl font-bold text-primary mb-2">
                  ¥{product.price.toLocaleString()}
                </p>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <div className="flex items-center">
                    <Star size={16} className="fill-yellow-400 text-yellow-400" />
                    <span className="ml-1">4.5</span>
                  </div>
                  <span>•</span>
                  <span>在庫あり</span>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">商品説明</h3>
                <p className="text-gray-600 whitespace-pre-wrap">
                  {product.description}
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">カテゴリー</h3>
                <span className="inline-block px-3 py-1 bg-gray-100 rounded-full text-sm">
                  {product.category}
                </span>
              </div>

              <div>
                <h3 className="font-semibold mb-2">タグ</h3>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-gray-100 rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={handleLike}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${
                    isLiked
                      ? "bg-red-100 text-red-500"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <Heart size={20} fill={isLiked ? "currentColor" : "none"} />
                  <span>お気に入り</span>
                </button>
                <button
                  onClick={() => onShare?.(product)}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors"
                >
                  <Share2 size={20} />
                  <span>共有</span>
                </button>
                <button
                  onClick={() => onAddToCart?.(product)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-primary text-white rounded-full hover:bg-primary/90 transition-colors"
                >
                  <ShoppingCart size={20} />
                  <span>カートに追加</span>
                </button>
              </div>

              {(onEdit || onDelete) && (
                <div className="flex gap-4 pt-4 border-t">
                  {onEdit && (
                    <button
                      onClick={() => onEdit(product)}
                      className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors"
                    >
                      編集
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => onDelete(product)}
                      className="flex-1 px-4 py-2 bg-red-100 text-red-500 rounded-full hover:bg-red-200 transition-colors"
                    >
                      削除
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* レビューセクション */}
          <div className="mt-8">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold mb-2">レビュー</h3>
                <div className="flex items-center gap-2">
                  <div className="flex items-center">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        size={20}
                        className={
                          index < Math.round(averageRating)
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }
                      />
                    ))}
                  </div>
                  <span className="text-gray-600">
                    {averageRating.toFixed(1)} ({reviews.length}件のレビュー)
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsReviewFormOpen(true)}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              >
                レビューを書く
              </button>
            </div>

            {reviewsLoading ? (
              <div className="text-center py-8">読み込み中...</div>
            ) : reviewsError ? (
              <div className="text-center py-8 text-red-600">
                {reviewsError}
              </div>
            ) : (
              <ReviewList
                reviews={reviews}
                onMarkHelpful={markHelpful}
                onEdit={handleReviewEdit}
                onDelete={handleReviewDelete}
                isCurrentUser={(userId) => userId === "current-user"} // TODO: 認証実装後に置き換え
              />
            )}
          </div>
        </div>
      </motion.div>

      {/* レビューフォームモーダル */}
      <AnimatePresence>
        {isReviewFormOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">
                    {editingReviewId ? "レビューを編集" : "レビューを投稿"}
                  </h2>
                  <button
                    onClick={() => {
                      setIsReviewFormOpen(false);
                      setEditingReviewId(null);
                    }}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>

                <ReviewForm
                  productId={product.id}
                  onSubmit={handleReviewSubmit}
                  onCancel={() => {
                    setIsReviewFormOpen(false);
                    setEditingReviewId(null);
                  }}
                  initialRating={
                    editingReviewId
                      ? reviews.find((r) => r.id === editingReviewId)?.rating
                      : undefined
                  }
                  initialTitle={
                    editingReviewId
                      ? reviews.find((r) => r.id === editingReviewId)?.title
                      : undefined
                  }
                  initialContent={
                    editingReviewId
                      ? reviews.find((r) => r.id === editingReviewId)?.content
                      : undefined
                  }
                  initialImages={
                    editingReviewId
                      ? reviews.find((r) => r.id === editingReviewId)?.images
                      : undefined
                  }
                  isEditing={!!editingReviewId}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
} 