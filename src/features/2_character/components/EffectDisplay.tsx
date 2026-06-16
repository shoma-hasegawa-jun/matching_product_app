import React from 'react';
import { Effect, EffectInstance } from '@/shared/models/Effect';
import { motion, AnimatePresence } from 'framer-motion';
import { Tooltip } from '@/shared/components/Tooltip';
import { Badge } from '@/shared/components/Badge';
import { Progress } from '@/shared/components/Progress';
import { Icon } from '@/shared/components/Icon';
import { formatDuration } from '@/shared/utils/time';
import { useSound } from '@/shared/hooks/useSound';
import { useTheme } from '@/shared/hooks/useTheme';

interface EffectDisplayProps {
  effect: EffectInstance;
  onRemove?: (effectId: string) => void;
  onRefresh?: (effectId: string) => void;
  showDetails?: boolean;
  className?: string;
}

export const EffectDisplay: React.FC<EffectDisplayProps> = ({
  effect,
  onRemove,
  onRefresh,
  showDetails = false,
  className = ''
}) => {
  const { playSound } = useSound();
  const { theme } = useTheme();
  const [isHovered, setIsHovered] = React.useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (effect.sound?.cast) {
      playSound(effect.sound.cast);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const handleRemove = () => {
    if (onRemove && effect.isRemovable) {
      onRemove(effect.id);
    }
  };

  const handleRefresh = () => {
    if (onRefresh && effect.isRefreshable) {
      onRefresh(effect.id);
    }
  };

  const getEffectColor = () => {
    switch (effect.type) {
      case 'buff':
        return theme.colors.success;
      case 'debuff':
        return theme.colors.error;
      case 'heal':
        return theme.colors.info;
      case 'damage':
        return theme.colors.warning;
      default:
        return theme.colors.primary;
    }
  };

  const getEffectIcon = () => {
    switch (effect.type) {
      case 'buff':
        return 'arrow-up';
      case 'debuff':
        return 'arrow-down';
      case 'heal':
        return 'heart';
      case 'damage':
        return 'fire';
      default:
        return 'star';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className={`relative p-2 rounded-lg border ${className}`}
      style={{
        backgroundColor: theme.colors.background,
        borderColor: getEffectColor(),
        boxShadow: isHovered ? `0 0 10px ${getEffectColor()}` : 'none'
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="flex items-center space-x-2">
        <Icon
          name={getEffectIcon()}
          className="w-6 h-6"
          style={{ color: getEffectColor() }}
        />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span className="font-medium">{effect.name}</span>
            {effect.stacks > 1 && (
              <Badge variant="secondary" className="ml-2">
                x{effect.stacks}
              </Badge>
            )}
          </div>
          {showDetails && (
            <div className="mt-1 text-sm text-gray-500">
              {effect.description}
            </div>
          )}
        </div>
      </div>

      {effect.remainingDuration > 0 && (
        <div className="mt-2">
          <Progress
            value={(effect.remainingDuration / effect.duration) * 100}
            max={100}
            className="h-1"
            style={{
              backgroundColor: theme.colors.background,
              color: getEffectColor()
            }}
          />
          <div className="mt-1 text-xs text-gray-500">
            {formatDuration(Number(effect.remainingDuration))}
          </div>
        </div>
      )}

      <Tooltip content={effect.description}>
        <div className="absolute top-1 right-1">
          <button
            onClick={handleRemove}
            className="p-1 rounded-full hover:bg-gray-200"
            disabled={!effect.isRemovable}
          >
            <Icon name="times" className="w-4 h-4" />
          </button>
          {effect.isRefreshable && (
            <button
              onClick={handleRefresh}
              className="p-1 rounded-full hover:bg-gray-200"
            >
              <Icon name="refresh" className="w-4 h-4" />
            </button>
          )}
        </div>
      </Tooltip>

      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-full left-0 p-2 bg-white rounded-lg shadow-lg"
            style={{ zIndex: 1000 }}
          >
            <div className="text-sm">
              <div className="font-medium">{effect.name}</div>
              <div className="text-gray-500">{effect.description}</div>
              {effect.conditions && (
                <div className="mt-2">
                  <div className="font-medium">条件:</div>
                  <ul className="list-disc list-inside">
                    {effect.conditions.level && (
                      <li>レベル {effect.conditions.level}以上</li>
                    )}
                    {effect.conditions.class && (
                      <li>クラス: {effect.conditions.class.join(', ')}</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}; 