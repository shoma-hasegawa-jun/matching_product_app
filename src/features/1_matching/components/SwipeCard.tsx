"use client";

import { useState } from "react";
import { motion, PanInfo } from "framer-motion";
import { Product } from "@/shared/models/Product";

interface SwipeCardProps {
  product: Product;
  onSwipe: (direction: "left" | "right") => void;
}

export function SwipeCard({ product, onSwipe }: SwipeCardProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 100;
    if (Math.abs(info.offset.x) > threshold) {
      onSwipe(info.offset.x > 0 ? "right" : "left");
    }
    setIsDragging(false);
  };

  return (
    <motion.div
      className="relative w-full max-w-sm mx-auto aspect-[3/4] bg-white rounded-xl shadow-lg overflow-hidden"
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 0.95 }}
      animate={{
        rotate: isDragging ? 0 : 0,
        scale: isDragging ? 1.05 : 1,
      }}
    >
      <div className="relative w-full h-full">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-white">
          <h3 className="text-xl font-bold">{product.name}</h3>
          <p className="text-sm opacity-90">{product.description}</p>
          <p className="text-lg font-semibold mt-2">¥{product.price.toLocaleString()}</p>
        </div>
      </div>
    </motion.div>
  );
} 