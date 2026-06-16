import { motion } from 'framer-motion';
import { SpecialCell as SpecialCellType } from '../logic/game-state';

interface SpecialCellProps {
  cell: SpecialCellType;
  isActive: boolean;
}

export function SpecialCell({ cell, isActive }: SpecialCellProps) {
  const getCellColor = (type: SpecialCellType['type']) => {
    switch (type) {
      case 'shop':
        return 'bg-blue-500';
      case 'quest':
        return 'bg-green-500';
      case 'event':
        return 'bg-purple-500';
      case 'bonus':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getCellIcon = (type: SpecialCellType['type']) => {
    switch (type) {
      case 'shop':
        return '🛍️';
      case 'quest':
        return '⚔️';
      case 'event':
        return '🎲';
      case 'bonus':
        return '🎁';
      default:
        return '❓';
    }
  };

  return (
    <motion.div
      className={`relative w-16 h-16 rounded-lg ${getCellColor(cell.type)} ${
        isActive ? 'ring-4 ring-white' : ''
      }`}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
    >
      <div className="absolute inset-0 flex items-center justify-center text-2xl">
        {getCellIcon(cell.type)}
      </div>
      {isActive && (
        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-sm whitespace-nowrap">
          {cell.description}
        </div>
      )}
    </motion.div>
  );
} 