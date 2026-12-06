import type { Console } from '@/data/catalogo';

// Sugestões de jogos são ideias do site; a função existente mantém a privacidade e o limite de envio.
export function gameSuggestion(consoleName: Console, message: string, email: string) {
  return {
    p_tipo: 'site',
    p_categoria: '' ,
    p_mensagem: `[jogo][${consoleName}] ${message.trim()}`,
    p_email: (email.trim() || null) as unknown as string,
  };
}