import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Quest } from "../logic/quest-system";
import {
  BattleState,
  createBattleState,
  processPlayerTurn,
  processMonsterTurn,
  isBattleOver,
  getBattleResult,
} from "../logic/battle-quest";
import { useQuestSystem } from "../logic/quest-system";
import { toast } from "react-hot-toast";

interface BattleQuestModalProps {
  isOpen: boolean;
  onClose: () => void;
  quest: Quest;
}

export const BattleQuestModal = ({
  isOpen,
  onClose,
  quest,
}: BattleQuestModalProps) => {
  const { playerLevel, updateProgress } = useQuestSystem();
  const [battleState, setBattleState] = useState<BattleState | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setBattleState(createBattleState(quest, playerLevel));
    }
  }, [isOpen, quest, playerLevel]);

  const handleAttack = () => {
    if (!battleState || isProcessing) return;

    setIsProcessing(true);
    setBattleState((prev) => {
      if (!prev) return null;
      const newState = processPlayerTurn(prev);
      
      if (isBattleOver(newState)) {
        const result = getBattleResult(newState);
        if (result.victory) {
          toast.success("勝利！");
          updateProgress(quest.id, 1);
        } else {
          toast.error("敗北...");
        }
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setTimeout(() => {
          setBattleState(processMonsterTurn(newState));
          setIsProcessing(false);
        }, 1000);
      }
      
      return newState;
    });
  };

  if (!battleState) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-lg p-6 w-full max-w-md"
          >
            <h2 className="text-2xl font-bold mb-4">{quest.title}</h2>
            
            {/* バトルログ */}
            <div className="h-32 overflow-y-auto mb-4 bg-gray-100 p-2 rounded">
              {battleState.battleLog.map((log, index) => (
                <p key={index} className="text-sm mb-1">
                  {log}
                </p>
              ))}
            </div>

            {/* ステータス表示 */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <h3 className="font-bold">プレイヤー</h3>
                <p>HP: {battleState.playerHp}</p>
                <p>攻撃力: {battleState.playerAttack}</p>
                <p>防御力: {battleState.playerDefense}</p>
              </div>
              <div>
                <h3 className="font-bold">{battleState.monster.name}</h3>
                <p>HP: {battleState.monster.hp}</p>
                <p>攻撃力: {battleState.monster.attack}</p>
                <p>防御力: {battleState.monster.defense}</p>
              </div>
            </div>

            {/* アクションボタン */}
            <div className="flex justify-center gap-4">
              <button
                onClick={handleAttack}
                disabled={isProcessing || !battleState.isPlayerTurn}
                className={`px-4 py-2 rounded ${
                  isProcessing || !battleState.isPlayerTurn
                    ? "bg-gray-300"
                    : "bg-red-500 hover:bg-red-600 text-white"
                }`}
              >
                攻撃
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 rounded bg-gray-500 hover:bg-gray-600 text-white"
              >
                逃げる
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}; 