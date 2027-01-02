import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import useSmartSearchOptions, { DEFAULT_SMART_OPTIONS } from './useSmartSearchOptions';

const storageKey = 'easy-meal:smart-search';
const savedOptions = () => JSON.parse(window.localStorage.getItem(storageKey) ?? 'null');

describe('useSmartSearchOptions', () => {
  beforeEach(() => {
    const saved = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => void saved.set(key, value),
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('starts with the defaults and the initial options', () => {
    const initial = { existIngredients: ['egg'] };
    const { result } = renderHook(() => useSmartSearchOptions(initial));
    expect(result.current.options).toEqual({ ...DEFAULT_SMART_OPTIONS, ...initial });
  });

  it('loads saved options and fills the rest with defaults', () => {
    window.localStorage.setItem(storageKey, JSON.stringify({ existIngredients: ['rice'] }));
    const { result } = renderHook(() => useSmartSearchOptions());
    expect(result.current.options).toEqual({
      ...DEFAULT_SMART_OPTIONS,
      existIngredients: ['rice'],
    });
  });

  it('keeps saved options when another one changes, and saves both', () => {
    window.localStorage.setItem(storageKey, JSON.stringify({ existIngredients: ['rice'] }));
    const { result } = renderHook(() => useSmartSearchOptions());
    act(() => result.current.updateOption('excludeIngredients', ['nuts']));
    const expected = { existIngredients: ['rice'], excludeIngredients: ['nuts'] };
    expect(result.current.options).toMatchObject(expected);
    expect(savedOptions()).toMatchObject(expected);
  });

  it('clears one option and resets all', () => {
    const { result } = renderHook(() => useSmartSearchOptions());
    act(() => result.current.updateOption('existIngredients', ['egg']));
    act(() => result.current.clearOption('existIngredients'));
    expect(result.current.options.existIngredients).toEqual([]);
    act(() => result.current.updateOption('existIngredients', ['egg']));
    act(() => result.current.resetAll());
    expect(result.current.options).toEqual(DEFAULT_SMART_OPTIONS);
    expect(savedOptions()).toEqual(DEFAULT_SMART_OPTIONS);
  });

  it('uses the defaults and warns when the saved options are broken', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    window.localStorage.setItem(storageKey, '{broken');
    const { result } = renderHook(() => useSmartSearchOptions());
    expect(result.current.options).toEqual(DEFAULT_SMART_OPTIONS);
    expect(warn).toHaveBeenCalled();
  });
});
