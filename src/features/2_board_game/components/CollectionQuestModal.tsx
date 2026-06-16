import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Quest } from "../logic/quest-system";
import {
  CollectionState,
  createCollectionState,
  attemptCollection,
  isCollectionComplete,
  getCollectionResult,
  CollectibleItem,
  ItemType,
  removeEffect,
} from "../logic/collection-quest";
import { useQuestSystem } from "../logic/quest-system";
import { toast } from "react-hot-toast";

// 効果の種類に応じたアイコンを取得
const getEffectIcon = (type: ItemType): string => {
  switch (type) {
    case "healing":
      return "💚";
    case "buff":
      return "⚔️";
    case "exp":
      return "✨";
    case "revive":
      return "🔄";
    case "drop":
      return "🎁";
    case "skill":
      return "🔮";
    case "status":
      return "📈";
    default:
      return "❓";
  }
};

// 効果の種類に応じた背景色を取得
const getEffectBgColor = (type: ItemType): string => {
  switch (type) {
    case "healing":
      return "bg-green-100";
    case "buff":
      return "bg-blue-100";
    case "exp":
      return "bg-yellow-100";
    case "revive":
      return "bg-red-100";
    case "drop":
      return "bg-purple-100";
    case "skill":
      return "bg-indigo-100";
    case "status":
      return "bg-orange-100";
    default:
      return "bg-gray-100";
  }
};

// 効果の種類に応じたテキスト色を取得
const getEffectTextColor = (type: ItemType): string => {
  switch (type) {
    case "healing":
      return "text-green-800";
    case "buff":
      return "text-blue-800";
    case "exp":
      return "text-yellow-800";
    case "revive":
      return "text-red-800";
    case "drop":
      return "text-purple-800";
    case "skill":
      return "text-indigo-800";
    case "status":
      return "text-orange-800";
    default:
      return "text-gray-800";
  }
};

interface Effect {
  type: ItemType;
  name: string;
  value: number;
  duration: number;
  description: string;
  icon?: string;
  metadata?: Record<string, unknown>;
}

interface EffectDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  effect: {
    name: string;
    description: string;
    type: ItemType;
    remainingTurns: number;
  };
  onRemove: () => void;
}

const EffectDetailModal: React.FC<EffectDetailModalProps> = ({
  isOpen,
  onClose,
  effect,
  onRemove,
}) => {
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
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white rounded-lg p-6 w-full max-w-md"
          >
            <div className="flex items-center space-x-3 mb-4">
              <span className="text-2xl">{getEffectIcon(effect.type)}</span>
              <h3 className="text-xl font-bold">{effect.name}</h3>
            </div>
            <p className="text-gray-600 mb-4">{effect.description}</p>
            {effect.remainingTurns > 0 && (
              <p className="text-sm text-gray-500 mb-4">
                残りターン数: {effect.remainingTurns}
              </p>
            )}
            <div className="flex justify-end space-x-4">
              <button
                onClick={onRemove}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
              >
                効果を解除
              </button>
              <button
                onClick={onClose}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
              >
                閉じる
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// エラーの種類を定義
type ErrorCategory = 
  | 'INITIALIZATION'    // 初期化エラー
  | 'COLLECTION'        // 収集エラー
  | 'EFFECT'           // 効果関連エラー
  | 'NETWORK'          // ネットワークエラー
  | 'VALIDATION'       // バリデーションエラー
  | 'STATE'            // 状態管理エラー
  | 'UNKNOWN';         // 不明なエラー

// エラーの重要度を定義
type ErrorSeverity = 
  | 'CRITICAL'         // 致命的なエラー
  | 'HIGH'             // 重大なエラー
  | 'MEDIUM'           // 中程度のエラー
  | 'LOW';             // 軽度のエラー

// エラーの詳細情報を定義
interface ErrorDetails {
  category: ErrorCategory;
  severity: ErrorSeverity;
  timestamp: number;
  context?: Record<string, any>;
  stackTrace?: string;
}

interface ErrorState {
  message: string;
  type: 'error' | 'warning' | 'info';
  code?: string;
  details: ErrorDetails;
}

// エラーカテゴリーごとの設定
const ERROR_CATEGORY_CONFIG: Record<ErrorCategory, {
  severity: ErrorSeverity;
  autoRetry: boolean;
  maxRetries: number;
  timeout: number;
}> = {
  INITIALIZATION: {
    severity: 'HIGH',
    autoRetry: true,
    maxRetries: 3,
    timeout: 1000,
  },
  COLLECTION: {
    severity: 'MEDIUM',
    autoRetry: true,
    maxRetries: 2,
    timeout: 2000,
  },
  EFFECT: {
    severity: 'LOW',
    autoRetry: false,
    maxRetries: 0,
    timeout: 0,
  },
  NETWORK: {
    severity: 'HIGH',
    autoRetry: true,
    maxRetries: 3,
    timeout: 3000,
  },
  VALIDATION: {
    severity: 'LOW',
    autoRetry: false,
    maxRetries: 0,
    timeout: 0,
  },
  STATE: {
    severity: 'MEDIUM',
    autoRetry: true,
    maxRetries: 1,
    timeout: 1000,
  },
  UNKNOWN: {
    severity: 'HIGH',
    autoRetry: false,
    maxRetries: 0,
    timeout: 0,
  },
};

// エラーメッセージのテンプレート
const ERROR_MESSAGES: Record<ErrorCategory, string> = {
  INITIALIZATION: "クエストの初期化に失敗しました",
  COLLECTION: "収集処理に失敗しました",
  EFFECT: "効果の処理に失敗しました",
  NETWORK: "通信エラーが発生しました",
  VALIDATION: "入力値が不正です",
  STATE: "状態の更新に失敗しました",
  UNKNOWN: "予期せぬエラーが発生しました",
};

interface CollectionQuestModalProps {
  isOpen: boolean;
  onClose: () => void;
  quest: {
    id: string;
    title: string;
    targetProgress: number;
  };
}

export const CollectionQuestModal: React.FC<CollectionQuestModalProps> = ({
  isOpen,
  onClose,
  quest,
}) => {
  const { startQuest, updateProgress, completeQuest } = useQuestSystem();
  const [collectionState, setCollectionState] = useState<CollectionState | null>(null);
  const [selectedEffect, setSelectedEffect] = useState<{
    type: ItemType;
    effect: Effect;
    remainingTurns: number;
  } | null>(null);
  const [error, setError] = useState<ErrorState | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [retryCount, setRetryCount] = useState<Record<ErrorCategory, number>>({
    INITIALIZATION: 0,
    COLLECTION: 0,
    EFFECT: 0,
    NETWORK: 0,
    VALIDATION: 0,
    STATE: 0,
    UNKNOWN: 0,
  });

  // エラーの分類と処理
  const classifyError = (err: Error): ErrorCategory => {
    if (err.name === 'NetworkError') return 'NETWORK';
    if (err.name === 'ValidationError') return 'VALIDATION';
    if (err.message.includes('initialization')) return 'INITIALIZATION';
    if (err.message.includes('collection')) return 'COLLECTION';
    if (err.message.includes('effect')) return 'EFFECT';
    if (err.message.includes('state')) return 'STATE';
    return 'UNKNOWN';
  };

  // エラーの重要度に応じた処理
  const handleErrorBySeverity = (errorState: ErrorState) => {
    const { severity } = errorState.details;
    switch (severity) {
      case 'CRITICAL':
        toast.error('致命的なエラーが発生しました。アプリケーションを再起動してください。');
        onClose();
        break;
      case 'HIGH':
        toast.error(errorState.message);
        break;
      case 'MEDIUM':
        toast.error(errorState.message);
        break;
      case 'LOW':
        toast(errorState.message);
        break;
    }
  };

  // エラーの自動リトライ
  const handleAutoRetry = async (category: ErrorCategory, retryFn: () => Promise<void>) => {
    const config = ERROR_CATEGORY_CONFIG[category];
    if (!config.autoRetry || retryCount[category] >= config.maxRetries) {
      return;
    }

    setRetryCount(prev => ({ ...prev, [category]: prev[category] + 1 }));
    await new Promise(resolve => setTimeout(resolve, config.timeout));
    try {
      await retryFn();
    } catch (err) {
      handleError(err, ERROR_MESSAGES[category]);
    }
  };

  const handleError = (err: any, defaultMessage: string) => {
    console.error(err);
    const category = classifyError(err);
    const config = ERROR_CATEGORY_CONFIG[category];
    
    const errorState: ErrorState = {
      message: err instanceof Error ? err.message : defaultMessage,
      type: config.severity === 'LOW' ? 'warning' : 'error',
      code: err instanceof Error ? err.name : undefined,
      details: {
        category,
        severity: config.severity,
        timestamp: Date.now(),
        context: {
          questId: quest.id,
          state: collectionState,
        },
        stackTrace: err instanceof Error ? err.stack : undefined,
      },
    };

    setError(errorState);
    handleErrorBySeverity(errorState);

    // 自動リトライの設定
    if (config.autoRetry) {
      handleAutoRetry(category, async () => {
        if (category === 'INITIALIZATION') {
          await initializeQuest();
        } else if (category === 'COLLECTION') {
          await handleCollect();
        }
      });
    }
  };

  const initializeQuest = async () => {
    try {
      setCollectionState({
        items: [],
        collectedItems: [],
        collectionProgress: 0,
        collectionLog: ["収集クエストを開始しました。"],
        activeEffects: {}
      });
      setError(null);
    } catch (err) {
      handleError(err, ERROR_MESSAGES.INITIALIZATION);
    }
  };

  useEffect(() => {
    if (isOpen) {
      initializeQuest();
    }
  }, [isOpen]);

  const handleCollect = async () => {
    if (!collectionState) {
      handleError(new Error("コレクション状態が初期化されていません"), "コレクション状態のエラー");
      return;
    }

    try {
      setIsProcessing(true);
      setError(null);

      const newState = {
        ...collectionState,
        collectionProgress: collectionState.collectionProgress + 1,
        collectionLog: [
          ...collectionState.collectionLog,
          `アイテムを収集しました！（進捗: ${collectionState.collectionProgress + 1}/${quest.targetProgress}）`,
        ],
      };

      setCollectionState(newState);
      await updateProgress(quest.id, newState.collectionProgress);

      if (newState.collectionProgress >= quest.targetProgress) {
        toast.success("クエスト完了！");
        await completeQuest(quest.id);
        onClose();
      }
    } catch (err) {
      handleError(err, "収集処理に失敗しました");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEffectClick = (type: ItemType, effect: Effect, remainingTurns: number) => {
    setSelectedEffect({ type, effect, remainingTurns });
  };

  const handleEffectRemove = async () => {
    if (!collectionState || !selectedEffect) {
      handleError(new Error("効果の解除に必要な情報が不足しています"), "効果の解除に失敗しました");
      return;
    }

    try {
      setIsProcessing(true);
      setError(null);

      const newState = removeEffect(selectedEffect.type, collectionState);
      setCollectionState(newState);
      setSelectedEffect(null);
      toast.success("効果を解除しました");
    } catch (err) {
      handleError(err, "効果の解除に失敗しました");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetry = async () => {
    if (!error) return;

    const { category } = error.details;
    setError(null);
    setRetryCount(prev => ({ ...prev, [category]: 0 }));

    try {
      if (category === 'INITIALIZATION') {
        await initializeQuest();
      } else if (category === 'COLLECTION' && collectionState) {
        await handleCollect();
      }
    } catch (err) {
      handleError(err, ERROR_MESSAGES[category]);
    }
  };

  const getRarityColor = (rarity: CollectibleItem["rarity"]) => {
    switch (rarity) {
      case "common":
        return "text-gray-500";
      case "uncommon":
        return "text-green-500";
      case "rare":
        return "text-blue-500";
      case "epic":
        return "text-purple-500";
      default:
        return "text-gray-500";
    }
  };

  if (!collectionState) return null;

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
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-2xl font-bold mb-4">{quest.title}</h2>
            
            {/* エラー表示 */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mb-4 p-4 rounded-lg ${
                  error.details.severity === 'CRITICAL' ? 'bg-red-200 text-red-800' :
                  error.details.severity === 'HIGH' ? 'bg-red-100 text-red-700' :
                  error.details.severity === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-blue-100 text-blue-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{error.message}</p>
                    <p className="text-sm opacity-75">
                      カテゴリー: {error.details.category} | 
                      重要度: {error.details.severity}
                    </p>
                    {error.code && (
                      <p className="text-sm opacity-75">エラーコード: {error.code}</p>
                    )}
                    {retryCount[error.details.category] > 0 && (
                      <p className="text-sm opacity-75">
                        リトライ回数: {retryCount[error.details.category]}/
                        {ERROR_CATEGORY_CONFIG[error.details.category].maxRetries}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={handleRetry}
                    disabled={isProcessing}
                    className="px-3 py-1 bg-white rounded hover:bg-opacity-80 transition-colors"
                  >
                    再試行
                  </button>
                </div>
              </motion.div>
            )}

            {/* 効果表示セクション */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-2">現在の効果</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {collectionState?.activeEffects && Object.entries(collectionState.activeEffects).map(([type, effect]) => (
                  <motion.div
                    key={type}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className={`${getEffectBgColor(type as ItemType)} ${getEffectTextColor(type as ItemType)} p-3 rounded-lg flex items-center justify-between cursor-pointer hover:opacity-80 transition-opacity`}
                    onClick={() => handleEffectClick(type as ItemType, effect.effect, effect.remainingTurns)}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-xl">{getEffectIcon(type as ItemType)}</span>
                      <div>
                        <p className="font-medium">{effect.effect.name}</p>
                        <p className="text-sm opacity-80">{effect.effect.description}</p>
                      </div>
                    </div>
                    {effect.remainingTurns > 0 && (
                      <div className="flex items-center space-x-1">
                        <span className="text-sm">残り</span>
                        <span className="font-bold">{effect.remainingTurns}</span>
                        <span className="text-sm">ターン</span>
                      </div>
                    )}
                  </motion.div>
                ))}
                {(!collectionState?.activeEffects || Object.keys(collectionState.activeEffects).length === 0) && (
                  <p className="text-gray-500 col-span-2">現在、適用中の効果はありません。</p>
                )}
              </div>
            </div>

            {/* 効果の組み合わせ表示 */}
            {collectionState?.activeEffects && Object.keys(collectionState.activeEffects).length > 1 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2">効果の組み合わせ</h3>
                <div className="bg-gray-100 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">
                    現在、{Object.keys(collectionState.activeEffects).length}つの効果が組み合わさっています。
                  </p>
                </div>
              </div>
            )}

            {/* 収集ログ */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-2">収集ログ</h3>
              <div className="bg-gray-100 p-4 rounded-lg h-40 overflow-y-auto">
                {collectionState?.collectionLog.map((log, index) => (
                  <p key={index} className="text-sm mb-1">
                    {log}
                  </p>
                ))}
              </div>
            </div>

            {/* 収集アイテム */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-2">収集アイテム</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {collectionState?.collectedItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-gray-100 p-4 rounded-lg text-center"
                  >
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-gray-600">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 進捗バー */}
            <div className="mb-6">
              <div className="flex justify-between mb-2">
                <span>進捗</span>
                <span>
                  {collectionState?.collectionProgress || 0}/{quest.targetProgress}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${((collectionState?.collectionProgress || 0) / quest.targetProgress) * 100}%`,
                  }}
                  className="bg-blue-600 h-2.5 rounded-full"
                />
              </div>
            </div>

            {/* アクションボタン */}
            <div className="flex justify-end space-x-4">
              <button
                onClick={handleCollect}
                disabled={isProcessing}
                className={`${
                  isProcessing
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-500 hover:bg-blue-600'
                } text-white px-4 py-2 rounded transition-colors`}
              >
                {isProcessing ? '処理中...' : '収集する'}
              </button>
              <button
                onClick={onClose}
                disabled={isProcessing}
                className={`${
                  isProcessing
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gray-500 hover:bg-gray-600'
                } text-white px-4 py-2 rounded transition-colors`}
              >
                キャンセル
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* 効果詳細モーダル */}
      {selectedEffect && (
        <EffectDetailModal
          isOpen={!!selectedEffect}
          onClose={() => setSelectedEffect(null)}
          effect={{
            name: selectedEffect.effect.name,
            description: selectedEffect.effect.description,
            type: selectedEffect.type,
            remainingTurns: selectedEffect.remainingTurns,
          }}
          onRemove={handleEffectRemove}
        />
      )}
    </AnimatePresence>
  );
}; 