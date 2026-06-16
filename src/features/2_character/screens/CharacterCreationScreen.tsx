"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { CoreClassType, CORE_CLASSES } from '@/shared/models/Character';
import { characterService } from '../services/characterService';

export default function CharacterCreationScreen() {
  const router = useRouter();
  const { userId } = useAuth();
  const [name, setName] = useState('');
  const [mainClassId, setMainClassId] = useState<CoreClassType>('trend_hunter');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    setIsLoading(true);
    setError(null);

    try {
      await characterService.createCharacter(userId, name, mainClassId);
      router.push('/character/list');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'キャラクターの作成に失敗しました。');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">新しいキャラクターを作成</h1>

      <form onSubmit={handleSubmit} className="max-w-md mx-auto">
        <div className="mb-6">
          <label htmlFor="name" className="block text-sm font-medium mb-2">
            キャラクター名
          </label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            required
            maxLength={20}
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">メインクラス</label>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(CORE_CLASSES).map(([key, value]) => (
              <div
                key={key}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  mainClassId === key ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50'
                }`}
                onClick={() => setMainClassId(key as CoreClassType)}
              >
                <h3 className="font-medium">{value.name}</h3>
                <p className="text-sm text-gray-600">{value.description}</p>
                <div className="mt-2">
                  <span className="inline-block px-2 py-1 text-xs bg-gray-100 rounded-full">
                    得意カテゴリ: {value.targetCategory}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? '作成中...' : 'キャラクターを作成'}
        </button>
      </form>
    </div>
  );
} 