import { describe, expect, it } from 'vitest';
import { gameSuggestion } from '@/lib/game-suggestion';

describe('Sugestões de jogos', () => {
  it('identifica o jogo e o PS1 no envio de ideias do site', () => {
    expect(gameSuggestion('PlayStation 1', '  Crash Team Racing  ', ' jogador@example.com ')).toEqual({
      p_tipo: 'site', p_categoria: '', p_mensagem: '[jogo][PlayStation 1] Crash Team Racing', p_email: 'jogador@example.com',
    });
  });
});