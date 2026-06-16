"use client";

import { useState } from "react";
import Image from "next/image";
import { Product } from "@/shared/models/Product";
import { motion } from "framer-motion";
import { Heart, ShoppingCart, Share2, Scale } from "lucide-react";

interface ProductCardProps {
  product: Product;
  onLike?: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
  onShare?: (product: Product) => void;
  onClick?: () => void;
  onCompare?: () => void;
  canCompare?: boolean;
  isFavorite?: boolean;
}

export function ProductCard({
  product,
  onLike,
  onAddToCart,
  onShare,
  onClick,
  onCompare,
  canCompare = true,
  isFavorite = false,
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLiked(!isLiked);
    onLike?.(product);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    onShare?.(product);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart?.(product);
  };

  return (
    <motion.div
      className="bg-white rounded-lg shadow-lg overflow-hidden cursor-pointer"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={onClick}
    >
      <div className="relative aspect-square">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-300"
          style={{
            transform: isHovered ? "scale(1.05)" : "scale(1)",
          }}
        />
        <div className="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 hover:bg-opacity-10" />
      </div>

      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold line-clamp-2">{product.name}</h3>
          <span className="text-lg font-bold text-primary">
            ¥{product.price.toLocaleString()}
          </span>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {product.description}
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {product.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            {onCompare && canCompare && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCompare();
                }}
                className="p-2 rounded-full bg-white shadow hover:bg-gray-100 transition-colors"
              >
                <Scale size={20} />
              </button>
            )}
            <button
              onClick={handleLike}
              className={`p-2 rounded-full transition-colors ${
                isLiked
                  ? "bg-red-100 text-red-500"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              <Heart size={20} className={isFavorite ? "fill-primary text-primary" : ""} />
            </button>
            <button
              onClick={handleShare}
              className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
            >
              <Share2 size={20} />
            </button>
          </div>
          <button
            onClick={handleAddToCart}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-full hover:bg-primary/90 transition-colors"
          >
            <ShoppingCart size={20} />
            <span>カートに追加</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
} 