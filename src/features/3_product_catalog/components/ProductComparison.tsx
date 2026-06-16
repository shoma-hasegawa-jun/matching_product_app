"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Product } from "@/shared/models/Product";
import { X, ShoppingCart, Heart, Share2 } from "lucide-react";

interface ProductComparisonProps {
  products: Product[];
  onClose: () => void;
  onRemove: (productId: string) => void;
  onAddToCart?: (product: Product) => void;
  onLike?: (product: Product) => void;
  onShare?: (product: Product) => void;
}

export function ProductComparison({
  products,
  onClose,
  onRemove,
  onAddToCart,
  onLike,
  onShare,
}: ProductComparisonProps) {
  const getFeatureValue = (product: Product, feature: string) => {
    switch (feature) {
      case "price":
        return `¥${product.price.toLocaleString()}`;
      case "category":
        return product.category;
      case "stock":
        return product.stock ?? "在庫確認";
      case "rating":
        return product.rating ? `${product.rating}/5` : "評価なし";
      case "isNew":
        return product.isNew ? "新着" : "通常";
      case "isSale":
        return product.isSale ? "セール中" : "通常価格";
      default:
        return "-";
    }
  };

  const features = [
    { key: "price", label: "価格" },
    { key: "category", label: "カテゴリー" },
    { key: "stock", label: "在庫" },
    { key: "rating", label: "評価" },
    { key: "isNew", label: "新着" },
    { key: "isSale", label: "セール" },
  ];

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
        className="bg-white rounded-lg w-full max-w-6xl max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">商品比較</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <div className="grid grid-cols-[200px_repeat(auto-fit,minmax(200px,1fr))] gap-4">
            {/* ヘッダー行 */}
            <div className="sticky top-0 bg-white z-10">
              <div className="h-[200px]" /> {/* 画像用のスペース */}
              {features.map((feature) => (
                <div
                  key={feature.key}
                  className="p-4 border-b font-semibold bg-gray-50"
                >
                  {feature.label}
                </div>
              ))}
            </div>

            {/* 商品列 */}
            {products.map((product) => (
              <div key={product.id} className="relative">
                <div className="sticky top-0 bg-white z-10">
                  <div className="relative aspect-square mb-4">
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      className="object-cover rounded-lg"
                    />
                  </div>
                  <h3 className="font-semibold mb-2 line-clamp-2">
                    {product.name}
                  </h3>
                  <div className="flex gap-2 mb-4">
                    <button
                      onClick={() => onLike?.(product)}
                      className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                    >
                      <Heart size={20} />
                    </button>
                    <button
                      onClick={() => onShare?.(product)}
                      className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                    >
                      <Share2 size={20} />
                    </button>
                    <button
                      onClick={() => onAddToCart?.(product)}
                      className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                    >
                      <ShoppingCart size={20} />
                    </button>
                  </div>
                  <button
                    onClick={() => onRemove(product.id)}
                    className="absolute top-2 right-2 p-2 rounded-full bg-white shadow hover:bg-gray-100 transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                {features.map((feature) => (
                  <div
                    key={feature.key}
                    className="p-4 border-b text-center"
                  >
                    {getFeatureValue(product, feature.key)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
} 