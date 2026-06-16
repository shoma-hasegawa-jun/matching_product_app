import { describe, it, expect, beforeEach } from 'vitest';
import { effectService } from '../effectService';
import { Effect, EffectType, EffectTarget, EffectCategory } from '@/shared/models/Effect';

describe('effectService', () => {
  let testEffect: Effect;

  beforeEach(() => {
    testEffect = {
      id: 'test-effect-1',
      name: 'Test Effect',
      description: 'A test effect for unit testing',
      type: 'buff' as EffectType,
      category: 'combat' as EffectCategory,
      target: 'self' as EffectTarget,
      value: 10,
      duration: 30,
      cooldown: 60,
      cost: {
        type: 'mana',
        value: 20
      },
      conditions: {
        level: 1,
        class: ['warrior']
      },
      scaling: {
        stat: 'strength',
        multiplier: 1.5,
        baseValue: 5
      },
      interactions: [{
        effects: ['test-effect-2'],
        multiplier: 1.2
      }],
      visual: {
        icon: 'test-icon.png',
        color: '#FF0000',
        animation: 'test-animation'
      },
      sound: {
        cast: 'test-cast.mp3',
        impact: 'test-impact.mp3'
      },
      metadata: {
        tags: ['test', 'combat'],
        rarity: 'common',
        source: 'test',
        version: 1
      }
    };
  });

  describe('applyEffect', () => {
    it('should apply an effect to a character', async () => {
      const characterId = 'test-character-1';
      const result = await effectService.applyEffect(characterId, testEffect);

      expect(result).toBeDefined();
      expect(result.effectId).toBe(testEffect.id);
      expect(result.characterId).toBe(characterId);
      expect(result.startTime).toBeDefined();
      expect(result.endTime).toBeDefined();
    });

    it('should handle effect stacking correctly', async () => {
      const characterId = 'test-character-1';
      const firstResult = await effectService.applyEffect(characterId, testEffect);
      const secondResult = await effectService.applyEffect(characterId, testEffect);

      expect(secondResult.stacks).toBe(2);
      expect(secondResult.remainingDuration).toBeGreaterThan(firstResult.remainingDuration);
    });

    it('should respect effect conditions', async () => {
      const characterId = 'test-character-1';
      const invalidEffect = {
        ...testEffect,
        conditions: {
          level: 100,
          class: ['mage']
        }
      };

      await expect(effectService.applyEffect(characterId, invalidEffect))
        .rejects
        .toThrow('Character does not meet effect conditions');
    });
  });

  describe('removeEffect', () => {
    it('should remove an active effect', async () => {
      const characterId = 'test-character-1';
      const appliedEffect = await effectService.applyEffect(characterId, testEffect);
      const result = await effectService.removeEffect(characterId, appliedEffect.effectId);

      expect(result).toBe(true);
      const activeEffects = await effectService.getActiveEffects(characterId);
      expect(activeEffects.find(e => e.effectId === testEffect.id)).toBeUndefined();
    });

    it('should handle non-existent effects gracefully', async () => {
      const characterId = 'test-character-1';
      const result = await effectService.removeEffect(characterId, 'non-existent-effect');

      expect(result).toBe(false);
    });
  });

  describe('getActiveEffects', () => {
    it('should return all active effects for a character', async () => {
      const characterId = 'test-character-1';
      await effectService.applyEffect(characterId, testEffect);
      const activeEffects = await effectService.getActiveEffects(characterId);

      expect(Array.isArray(activeEffects)).toBe(true);
      expect(activeEffects.length).toBeGreaterThan(0);
      expect(activeEffects[0].effectId).toBe(testEffect.id);
    });

    it('should not return expired effects', async () => {
      const characterId = 'test-character-1';
      const expiredEffect = {
        ...testEffect,
        duration: 0
      };
      await effectService.applyEffect(characterId, expiredEffect);
      const activeEffects = await effectService.getActiveEffects(characterId);

      expect(activeEffects.find(e => e.effectId === expiredEffect.id)).toBeUndefined();
    });
  });

  describe('updateEffectDuration', () => {
    it('should update effect duration correctly', async () => {
      const characterId = 'test-character-1';
      const appliedEffect = await effectService.applyEffect(characterId, testEffect);
      const newDuration = 60;
      const result = await effectService.updateEffectDuration(characterId, appliedEffect.effectId, newDuration);

      expect(result.remainingDuration).toBe(newDuration);
    });

    it('should handle negative duration values', async () => {
      const characterId = 'test-character-1';
      const appliedEffect = await effectService.applyEffect(characterId, testEffect);
      const result = await effectService.updateEffectDuration(characterId, appliedEffect.effectId, -10);

      expect(result.remainingDuration).toBe(0);
      const activeEffects = await effectService.getActiveEffects(characterId);
      expect(activeEffects.find(e => e.effectId === testEffect.id)).toBeUndefined();
    });
  });
}); 