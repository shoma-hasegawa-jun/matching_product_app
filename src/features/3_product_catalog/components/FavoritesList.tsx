"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Product } from "@/shared/models/Product";
import { X, ShoppingCart, Share2, Scale } from "lucide-react";
import Image from "next/image";

interface FavoritesListProps {
  favorites: Product[];
  onClose: () => void;
  onRemove: (productId: string) => void;
  onAddToCart?: (product: Product) => void;
  onShare?: (product: Product) => void;
  onCompare?: (product: Product) => void;
}

export function FavoritesList({
  favorites,
  onClose,
  onRemove,
  onAddToCart,
  onShare,
  onCompare,
}: FavoritesListProps) {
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
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">お気に入りリスト</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {favorites.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              お気に入りに追加した商品がありません
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {favorites.map((product) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-white rounded-lg shadow-sm border p-4 flex gap-4"
                >
                  <div className="relative w-24 h-24 flex-shrink-0">
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      className="object-cover rounded-lg"
                    />
                  </div>
                  <div className="flex-grow">
                    <h3 className="font-semibold line-clamp-2 mb-2">
                      {product.name}
                    </h3>
                    <p className="text-primary font-bold mb-2">
                      ¥{product.price.toLocaleString()}
                    </p>
                    <div className="flex gap-2">
                      {onCompare && (
                        <button
                          onClick={() => onCompare(product)}
                          className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                        >
                          <Scale size={20} />
                        </button>
                      )}
                      {onShare && (
                        <button
                          onClick={() => onShare(product)}
                          className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                        >
                          <Share2 size={20} />
                        </button>
                      )}
                      {onAddToCart && (
                        <button
                          onClick={() => onAddToCart(product)}
                          className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                        >
                          <ShoppingCart size={20} />
                        </button>
                      )}
                      <button
                        onClick={() => onRemove(product.id)}
                        className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors ml-auto"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
} 