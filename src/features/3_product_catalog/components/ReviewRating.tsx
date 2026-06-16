"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { motion } from "framer-motion";

interface ReviewRatingProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  showLabel?: boolean;
}

const sizeClasses = {
  sm: "w-4 h-4",
  md: "w-5 h-5",
  lg: "w-6 h-6",
};

const labelClasses = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
};

export function ReviewRating({
  rating,
  onRatingChange,
  size = "md",
  interactive = false,
  showLabel = false,
}: ReviewRatingProps) {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const handleMouseEnter = (index: number) => {
    if (interactive) {
      setHoverRating(index);
    }
  };

  const handleMouseLeave = () => {
    if (interactive) {
      setHoverRating(null);
    }
  };

  const handleClick = (index: number) => {
    if (interactive && onRatingChange) {
      onRatingChange(index);
    }
  };

  const displayRating = hoverRating ?? rating;

  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((index) => (
          <motion.button
            key={index}
            type={interactive ? "button" : undefined}
            className={`${interactive ? "cursor-pointer" : "cursor-default"}`}
            onMouseEnter={() => handleMouseEnter(index)}
            onMouseLeave={handleMouseLeave}
            onClick={() => handleClick(index)}
            whileHover={interactive ? { scale: 1.1 } : undefined}
            whileTap={interactive ? { scale: 0.95 } : undefined}
          >
            <Star
              className={`${sizeClasses[size]} ${
                index <= displayRating
                  ? "text-yellow-400 fill-yellow-400"
                  : "text-gray-300"
              }`}
            />
          </motion.button>
        ))}
      </div>
      {showLabel && (
        <span className={`${labelClasses[size]} text-gray-600`}>
          {displayRating.toFixed(1)}
        </span>
      )}
    </div>
  );
} 