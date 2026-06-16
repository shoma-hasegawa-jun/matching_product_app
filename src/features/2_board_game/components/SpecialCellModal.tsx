import { motion, AnimatePresence } from 'framer-motion';
import { SpecialCell } from '../logic/game-state';

interface SpecialCellModalProps {
  isOpen: boolean;
  onClose: () => void;
  cell: SpecialCell;
  onConfirm: () => void;
}

export function SpecialCellModal({
  isOpen,
  onClose,
  cell,
  onConfirm,
}: SpecialCellModalProps) {
  const getModalContent = () => {
    switch (cell.type) {
      case 'shop':
        return {
          title: 'ショップ',
          description: 'アイテムを購入できます',
          buttonText: 'ショップを開く',
        };
      case 'quest':
        return {
          title: 'クエスト',
          description: 'クエストに挑戦して報酬を獲得できます',
          buttonText: 'クエストに挑戦',
        };
      case 'event':
        return {
          title: 'イベント',
          description: 'ランダムなイベントが発生します',
          buttonText: 'イベントを開始',
        };
      case 'bonus':
        return {
          title: 'ボーナス',
          description: 'ボーナスポイントを獲得できます',
          buttonText: 'ボーナスを受け取る',
        };
      default:
        return {
          title: '特殊マス',
          description: cell.description,
          buttonText: '確認',
        };
    }
  };

  const content = getModalContent();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-lg p-6 max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold mb-4">{content.title}</h2>
            <p className="text-gray-600 mb-6">{content.description}</p>
            <div className="flex justify-end space-x-4">
              <button
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
                onClick={onClose}
              >
                キャンセル
              </button>
              <button
                className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
              >
                {content.buttonText}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
} 