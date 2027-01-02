'use client';

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import {
  CaloriesValue,
  CookTimeValue,
  DifficultyLevel,
  SmartSearchOptionsState,
} from '@/utils/types/meals';

export const DEFAULT_SMART_OPTIONS: SmartSearchOptionsState = {
  existIngredients: [],
  excludeIngredients: [],
  cookTime: CookTimeValue.Any,
  maxCalories: CaloriesValue.Any,
  difficultyLevel: DifficultyLevel.Any,
  dietaryPreferences: [],
  mealType: [],
  specialTags: [],
  occasionTags: [],
  healthTags: [],
};

export type UpdateOptionFn = <K extends keyof SmartSearchOptionsState>(
  key: K,
  value: SmartSearchOptionsState[K]
) => void;

export type ClearOptionFn = (key: keyof SmartSearchOptionsState) => void;

const storageKey = 'easy-meal:smart-search';

/** Nothing else changes the saved options while the page is open. */
const subscribeToNothing = () => () => {};

const readSaved = (): string | null => {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    // The browser blocks storage: the same as nothing saved.
    return null;
  }
};

const parseSaved = (saved: string | null): Partial<SmartSearchOptionsState> => {
  if (!saved) return {};
  try {
    return JSON.parse(saved) as Partial<SmartSearchOptionsState>;
  } catch (error) {
    console.warn('Smart search: saved options could not be read.', error);
    return {};
  }
};

const useSmartSearchOptions = (initial?: Partial<SmartSearchOptionsState>) => {
  // The server has no storage, so the saved options come in right after hydration.
  const saved = useSyncExternalStore(subscribeToNothing, readSaved, () => null);
  const start = useMemo<SmartSearchOptionsState>(
    () => ({ ...DEFAULT_SMART_OPTIONS, ...initial, ...parseSaved(saved) }),
    [initial, saved]
  );
  const [edited, setEdited] = useState<SmartSearchOptionsState | null>(null);
  const options = edited ?? start;

  useEffect(() => {
    if (!edited) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(edited));
    } catch (error) {
      console.warn('Smart search: options could not be saved.', error);
    }
  }, [edited]);

  const updateOption = useCallback<UpdateOptionFn>(
    (key, value) => {
      setEdited((prev) => ({ ...(prev ?? start), [key]: value }));
    },
    [start]
  );

  const clearOption = useCallback<ClearOptionFn>(
    (key) => {
      setEdited((prev) => {
        const current = prev ?? start;
        const clearedValue = Array.isArray(current[key]) ? [] : 'any';
        return { ...current, [key]: clearedValue as never };
      });
    },
    [start]
  );

  const resetAll = useCallback(() => {
    setEdited(DEFAULT_SMART_OPTIONS);
  }, []);

  return {
    options,
    updateOption,
    clearOption,
    resetAll,
  };
};

export default useSmartSearchOptions;
