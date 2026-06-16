"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface DiceProps {
  isRolling: boolean;
  onRoll: () => void;
}

export function Dice({ isRolling, onRoll }: DiceProps) {
  const [value, setValue] = useState(1);

  useEffect(() => {
    if (isRolling) {
      const interval = setInterval(() => {
        setValue(Math.floor(Math.random() * 6) + 1);
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isRolling]);

  return (
    <motion.div
      className="w-20 h-20 bg-white rounded-lg shadow-lg flex items-center justify-center cursor-pointer"
      animate={isRolling ? {
        rotate: [0, 360],
        scale: [1, 1.2, 1],
      } : {}}
      transition={{
        duration: 0.5,
        repeat: isRolling ? Infinity : 0,
      }}
      onClick={onRoll}
    >
      <div className="text-4xl font-bold text-gray-800">
        {value}
      </div>
    </motion.div>
  );
} 