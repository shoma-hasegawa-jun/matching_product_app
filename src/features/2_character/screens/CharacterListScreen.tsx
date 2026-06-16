"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { Character, CORE_CLASSES } from '@/shared/models/Character';
import { characterService } from '../services/characterService';

export default function CharacterListScreen() {
  const router = useRouter();
  const { userId } = useAuth();
  const [characters, setCharacters] = useState<Character[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;

    const fetchCharacters = async () => {
      try {
        const data = await characterService.getCharacters(userId);
        setCharacters(data);
      } catch (err) {
        setError('キャラクターの取得に失敗しました。');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCharacters();
  }, [userId]);

  const handleSetActive = async (characterId: string) => {
    if (!userId) return;

    try {
      await characterService.setActiveCharacter(userId, characterId);
      setCharacters(characters.map(char => ({
        ...char,
        active: char.id === characterId
      })));
    } catch (err) {
      setError('アクティブキャラクターの設定に失敗しました。');
    }
  };

  const handleDelete = async (characterId: string) => {
    if (!confirm('このキャラクターを削除してもよろしいですか？')) return;

    try {
      await characterService.deleteCharacter(characterId);
      setCharacters(characters.filter(char => char.id !== characterId));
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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">マイキャラクター</h1>
        <button
          onClick={() => router.push('/character/create')}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          disabled={characters.length >= 3}
        >
          新しいキャラクターを作成
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {characters.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">キャラクターがまだ作成されていません。</p>
          <button
            onClick={() => router.push('/character/create')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            最初のキャラクターを作成
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {characters.map(character => {
            const mainClass = CORE_CLASSES[character.mainClassId as keyof typeof CORE_CLASSES];
            return (
              <div
                key={character.id}
                className={`p-6 border rounded-lg ${
                  character.active ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-xl font-bold">{character.name}</h2>
                    <p className="text-gray-600">{mainClass.name}</p>
                    <div className="mt-1">
                      <span className="inline-block px-2 py-1 text-xs bg-gray-100 rounded-full">
                        得意カテゴリ: {mainClass.targetCategory}
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-gray-100 rounded-full text-sm">
                    Lv.{character.level}
                  </span>
                </div>

                <div className="mb-4">
                  <div className="h-2 bg-gray-200 rounded-full">
                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{
                        width: `${(character.experience / 1000) * 100}%`
                      }}
                    ></div>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    経験値: {character.experience}
                  </p>
                </div>

                {character.subClassSlots.length > 0 && (
                  <div className="mb-4">
                    <h3 className="text-sm font-medium mb-2">サブクラス</h3>
                    <div className="flex flex-wrap gap-2">
                      {character.subClassSlots.map((classId, index) => {
                        const subClass = CORE_CLASSES[classId as keyof typeof CORE_CLASSES];
                        return (
                          <span
                            key={index}
                            className="px-2 py-1 text-xs bg-gray-100 rounded-full"
                          >
                            {subClass.name}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex justify-between">
                  <button
                    onClick={() => handleSetActive(character.id)}
                    disabled={character.active}
                    className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg disabled:opacity-50"
                  >
                    {character.active ? 'アクティブ' : 'アクティブにする'}
                  </button>
                  <button
                    onClick={() => handleDelete(character.id)}
                    className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    削除
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
} 