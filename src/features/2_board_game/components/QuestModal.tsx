import { motion, AnimatePresence } from 'framer-motion';
import { Quest, QuestDifficulty } from '../logic/quest-system';
import { useQuestSystem } from '../logic/quest-system';

interface QuestModalProps {
  isOpen: boolean;
  onClose: () => void;
  quest: Quest;
}

export function QuestModal({ isOpen, onClose, quest }: QuestModalProps) {
  const { startQuest, questProgress, completeQuest } = useQuestSystem();
  const progress = questProgress[quest.id] || 0;

  const handleStartQuest = () => {
    startQuest(quest.id);
  };

  const handleCompleteQuest = () => {
    completeQuest(quest.id);
    onClose();
  };

  const getDifficultyColor = (difficulty: QuestDifficulty) => {
    switch (difficulty) {
      case 'easy':
        return 'text-green-500';
      case 'normal':
        return 'text-yellow-500';
      case 'hard':
        return 'text-red-500';
      case 'expert':
        return 'text-purple-500';
      default:
        return 'text-gray-500';
    }
  };

  const getDifficultyStars = (difficulty: QuestDifficulty) => {
    switch (difficulty) {
      case 'easy': return '★';
      case 'normal': return '★★';
      case 'hard': return '★★★';
      case 'expert': return '★★★★';
      default: return '';
    }
  };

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
            <h2 className="text-2xl font-bold mb-2">{quest.title}</h2>
            <p className={`text-sm mb-4 ${getDifficultyColor(quest.difficulty)}`}>
              難易度: {getDifficultyStars(quest.difficulty)}
            </p>
            <p className="text-gray-600 mb-4">{quest.description}</p>

            {quest.timeLimit && (
              <p className="text-sm text-gray-500 mb-4">
                制限時間: {quest.timeLimit}秒
              </p>
            )}

            <div className="mb-4">
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-primary h-2.5 rounded-full"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                進捗: {progress}%
              </p>
            </div>

            <div className="mb-4">
              <h3 className="font-semibold mb-2">報酬:</h3>
              <ul className="list-disc list-inside">
                <li>経験値: {quest.reward.experience}</li>
                <li>ゴールド: {quest.reward.gold}</li>
                {quest.reward.items?.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end space-x-4">
              <button
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
                onClick={onClose}
              >
                キャンセル
              </button>
              {progress === 0 ? (
                <button
                  className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
                  onClick={handleStartQuest}
                >
                  クエスト開始
                </button>
              ) : progress === 100 ? (
                <button
                  className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                  onClick={handleCompleteQuest}
                >
                  クエスト完了
                </button>
              ) : (
                <button
                  className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                  disabled
                >
                  進行中...
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
} 