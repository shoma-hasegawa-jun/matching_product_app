"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { Character, CORE_CLASSES } from '@/shared/models/Character';
import { characterService } from '../services/characterService';

export default function CharacterDetailScreen({ characterId }: { characterId: string }) {
  const router = useRouter();
  const { userId } = useAuth();
  const [character, setCharacter] = useState<Character | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId || !characterId) return;

    const fetchCharacter = async () => {
      try {
        const characters = await characterService.getCharacters(userId);
        const data = characters.find(c => c.id === characterId);
        setCharacter(data || null);
      } catch (err) {
        setError('キャラクターの取得に失敗しました。');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCharacter();
  }, [userId, characterId]);

  const handleSetActive = async () => {
    if (!userId || !character) return;

    try {
      await characterService.setActiveCharacter(userId, character.id);
      setCharacter({ ...character, active: true });
    } catch (err) {
      setError('アクティブキャラクターの設定に失敗しました。');
    }
  };

  const handleDelete = async () => {
    if (!confirm('このキャラクターを削除してもよろしいですか？')) return;

    try {
      await characterService.deleteCharacter(characterId);
      router.push('/character');
    } catch (err) {
      setError('キャラクターの削除に失敗しました。');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!character) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">キャラクターが見つかりません</h1>
          <button
            onClick={() => router.push('/character')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            キャラクター一覧に戻る
          </button>
        </div>
      </div>
    );
  }

  const mainClass = CORE_CLASSES[character.mainClassId as keyof typeof CORE_CLASSES];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">{character.name}</h1>
          <div className="flex gap-4">
            <button
              onClick={() => router.push('/character')}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              一覧に戻る
            </button>
            <button
              onClick={handleDelete}
              className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
            >
              削除
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h2 className="text-xl font-bold mb-4">基本情報</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600">メインクラス</label>
                  <p className="mt-1">{mainClass.name}</p>
                  <p className="text-sm text-gray-500">{mainClass.description}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">得意カテゴリ</label>
                  <p className="mt-1">{mainClass.targetCategory}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">レベル</label>
                  <p className="mt-1">Lv.{character.level}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">経験値</label>
                  <div className="mt-1">
                    <div className="h-2 bg-gray-200 rounded-full">
                      <div
                        className="h-full bg-blue-600 rounded-full"
                        style={{
                          width: `${(character.experience / 1000) * 100}%`
                        }}
                      ></div>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {character.experience} / 1000
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold mb-4">スキル</h2>
              <div className="space-y-4">
                {character.subClassSlots.length > 0 ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-600">サブクラス</label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {character.subClassSlots.map((classId, index) => {
                        const subClass = CORE_CLASSES[classId as keyof typeof CORE_CLASSES];
                        return (
                          <span
                            key={index}
                            className="px-3 py-1 bg-gray-100 rounded-full text-sm"
                          >
                            {subClass.name}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500">サブクラスはまだ習得していません</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {!character.active && (
          <div className="text-center">
            <button
              onClick={handleSetActive}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              このキャラクターをアクティブにする
            </button>
          </div>
        )}
      </div>
    </div>
  );
} 