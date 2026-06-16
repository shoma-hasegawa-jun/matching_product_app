"use client";

import { motion } from "framer-motion";

interface PlayerTokenProps {
  player: {
    id: string;
    name: string;
  };
  position: number;
}

export function PlayerToken({ player, position }: PlayerTokenProps) {
  // 位置をグリッドの座標に変換
  const row = Math.floor(position / 10);
  const col = position % 10;
  const x = col * 10; // 10%ずつ移動
  const y = row * 10;

  return (
    <motion.div
      className="absolute w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold"
      style={{
        left: `${x}%`,
        top: `${y}%`,
      }}
      animate={{
        x: [0, 10, 0],
        y: [0, -10, 0],
      }}
      transition={{
        duration: 0.5,
        repeat: 0,
      }}
    >
      {player.name[0]}
    </motion.div>
  );
} 