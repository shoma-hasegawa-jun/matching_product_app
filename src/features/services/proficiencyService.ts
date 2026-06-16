import { prisma } from '@/shared/lib/prisma';
// import { Proficiency } from '@prisma/client'; // Prismaが生成した型を直接使用

type Proficiency = Awaited<ReturnType<typeof prisma.proficiency.findMany>>[number];

/**
 * 熟練度ボーナスの型定義。Proficiencyモデルのbonuses(JSON文字列)をパースした後の型。
 */
type ProficiencyBonus = {
  matchingAccuracy?: number;
  questRewards?: number;
  experienceGain?: number;
};

export const proficiencyService = {
  /**
   * 特定キャラクターのすべての熟練度情報を取得します。
   * キャラクターが習得していない熟練度はレベル0、経験値0として返されます。
   * @param characterId 対象のキャラクターID
   */
  async getCharacterProficiencies(characterId: string): Promise<(Proficiency & {
    currentLevel: number;
    currentExperience: number;
  })[]> {
    // 1. 全ての熟練度マスターデータをDBから取得
    const [ allProficiencies, characterProficienciesList ] = await Promise.all([
      prisma.proficiency.findMany(),
      prisma.characterProficiency.findMany({
        where: { characterId },
      }),
    ]);

    const proficiencyMap = new Map(
      characterProficienciesList.map(cp => [cp.proficiencyId, { level: cp.level, experience: cp.experience }])
    )

    // 3. 熟練度マスターを基準に、キャラクターのデータを結合して返す
    return allProficiencies.map((masterProficiency: Proficiency) => {
      const characterProficiencyData = proficiencyMap.get(masterProficiency.id);

      return {
        ...masterProficiency,
        currentLevel: characterProficiencyData?.level ?? 0,
        currentExperience: characterProficiencyData?.experience ?? 0,
        currentBonus: this.getProficiencyBonuses(characterId),    
      };
    });
  },

  /**
   * キャラクターの熟練度に経験値を追加し、レベルアップ処理を行います。
   * @param characterId 対象のキャラクターID
   * @param proficiencyType 経験値を追加する熟練度のタイプ (例: 'mining')
   * @param experience 追加する経験値
   */
  async addProficiencyExperience(
    characterId: string,
    proficiencyType: string,
    experience: number
  ): Promise<void> {
    // 1. 熟練度タイプから、対応する熟練度マスターデータをDBから取得
    const proficiencyMaster = await prisma.proficiency.findUnique({
      where: { type: proficiencyType },
    });

    if (!proficiencyMaster) {
      throw new Error(`熟練度タイプ '${proficiencyType}' が見つかりません`);
    }
    // 2. キャラクターの現在の熟練度データを取得 (なければnull)
    const currentCharacterProficiency = await prisma.characterProficiency.findUnique({
      where: {
        characterId_proficiencyId: {
          characterId,
          proficiencyId: proficiencyMaster.id,
        },
      },
    });

    // 3. 新しい経験値とレベルを計算
    const currentExperience = currentCharacterProficiency?.experience ?? 0;
    const newExperience = currentExperience + experience;

    // ★★★ 注目ポイント ★★★
    // レベル計算に必要な値を、定数ではなくDBから取得したマスターデータから使用する
    const newLevel = Math.min(
      Math.floor(newExperience / proficiencyMaster.experiencePerLevel),
      proficiencyMaster.maxLevel
    );

    // 4. データが存在すれば更新(update)、なければ作成(create)
    // Prismaのupsertを使えば、よりアトミックな操作になります
    await prisma.characterProficiency.upsert({
      where: {
        characterId_proficiencyId: {
          characterId,
          proficiencyId: proficiencyMaster.id,
        },
      },
      update: {
        level: newLevel,
        experience: newExperience,
      },
      create: {
        characterId,
        proficiencyId: proficiencyMaster.id,
        level: newLevel,
        experience: newExperience,
      },
    });
  },

  /**
   * キャラクターの全熟練度レベルから算出される合計ボーナス値を取得します。
   * @param characterId 対象のキャラクターID
   */
  async getProficiencyBonuses(characterId: string): Promise<Required<ProficiencyBonus>> {
    // 1. キャラクターの熟練度データと、関連する熟練度マスターデータを一括で取得
    const character = await prisma.character.findUnique({
      where: { id: characterId },
      include: {
        proficiencies: { // CharacterProficiency[]
          include: {
            proficiency: true, // Proficiency
          },
        },
      },
    });

    if (!character) {
      throw new Error('キャラクターが見つかりません');
    }

    // 2. 返却用のボーナスオブジェクトを初期化
    const totalBonuses: Required<ProficiencyBonus> = {
      matchingAccuracy: 1,
      questRewards: 1,
      experienceGain: 1,
    };

    // 3. 各熟練度のボーナスを加算していく
    for (const charProf of character.proficiencies) {
      // ★★★ 注目ポイント ★★★
      // DBから取得したマスターデータ(`charProf.proficiency`)を使用する
      const proficiencyMaster = charProf.proficiency;
      
      try {
        // DBのbonusesフィールド(JSON文字列)をパースしてオブジェクトに変換
        const parsedBonuses: ProficiencyBonus = JSON.parse(proficiencyMaster.bonusData);
        const level = charProf.level;

        if (parsedBonuses.matchingAccuracy) {
          totalBonuses.matchingAccuracy += parsedBonuses.matchingAccuracy * level;
        }
        if (parsedBonuses.questRewards) {
          totalBonuses.questRewards += parsedBonuses.questRewards * level;
        }
        if (parsedBonuses.experienceGain) {
          totalBonuses.experienceGain += parsedBonuses.experienceGain * level;
        }
      } catch (error) {
        // JSONのパースに失敗した場合のエラーハンドリング
        console.error(`Proficiency ID ${proficiencyMaster.id} のボーナスJSONのパースに失敗しました。`, error);
      }
    }

    return totalBonuses;
  },
};