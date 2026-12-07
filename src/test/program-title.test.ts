import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useProgramTitle } from '@/hooks/use-program-title';

afterEach(() => vi.useRealTimers());

describe('Tempo do nome do desenho e do episódio', () => {
  it('oculta os títulos aos 30 segundos, não antes', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useProgramTitle('episodio-1', true, 1));
    expect(result.current).toBe(true);
    act(() => vi.advanceTimersByTime(29_999));
    expect(result.current).toBe(true);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(false);
  });

  it('reinicia os 30 segundos ao selecionar novamente o mesmo episódio', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ selection }) => useProgramTitle('episodio-1', true, selection),
      { initialProps: { selection: 1 } },
    );
    act(() => vi.advanceTimersByTime(20_000));
    rerender({ selection: 2 });
    act(() => vi.advanceTimersByTime(29_999));
    expect(result.current).toBe(true);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(false);
  });
});