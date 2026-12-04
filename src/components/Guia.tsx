import { useEffect, useMemo, useState } from 'react';
import {
  DESENHOS,
  JOGOS,
  CONSOLES,
  type Episodio,
  type Jogo,
  type Console,
} from '@/data/catalogo';

export interface Gravacao {
  id: string;
  desenho: string;
  titulo: string;
  url: string;
}

type Aba = 'aleatorio' | 'catalogo' | 'locadora' | 'fita';

interface GuiaProps {
  open: boolean;
  abaInicial: Aba | null;
  consoleInicial: Console | null;
  gravacoes: Gravacao[];
  onFechar: () => void;
  onModoAleatorio: () => void;
  onAssistir: (episodio: Episodio, episodios: Episodio[]) => void;
  onAlugarJogo: (jogo: Jogo) => void;
  onAssistirGravacao: (gravacao: Gravacao) => void;
}

const EMISSORAS = ['Todos', 'Cartoon Network', 'Nickelodeon'] as const;

export default function Guia({
  open,
  abaInicial,
  consoleInicial,
  gravacoes,
  onFechar,
  onModoAleatorio,
  onAssistir,
  onAlugarJogo,
  onAssistirGravacao,
}: GuiaProps) {
  const [aba, setAba] = useState<Aba>('catalogo');
  const [emissora, setEmissora] = useState<(typeof EMISSORAS)[number]>('Todos');
  const [desenhoAberto, setDesenhoAberto] = useState<string | null>(null);
  const [consoleSel, setConsoleSel] = useState<Console>('Todos');

  // Quando a prateleira de consoles pede uma locadora filtrada, ou a
  // fita de gravação pede a aba da fita, o guia abre já no lugar certo.
  useEffect(() => {
    if (!open || !abaInicial) return;
    setAba(abaInicial);
    if (consoleInicial) setConsoleSel(consoleInicial);
  }, [open, abaInicial, consoleInicial]);

  const desenhosFiltrados = useMemo(
    () => DESENHOS.filter((d) => emissora === 'Todos' || d.emissora === emissora),
    [emissora],
  );

  const jogosFiltrados = useMemo(
    () => JOGOS.filter((j) => consoleSel === 'Todos' || j.plataforma === consoleSel),
    [consoleSel],
  );

  if (!open) return null;

  return (
    <div className="absolute inset-0 z-50 guide-bg overflow-y-auto">
      <div className="min-h-full flex flex-col p-3 sm:p-6">
        {/* Cabeçalho do guia */}
        <div className="flex items-center justify-between mb-3">
          <span
            className="guide-title text-lg sm:text-2xl tracking-widest"
            style={{ textShadow: '0 0 8px currentColor' }}
          >
            GUIA DE PROGRAMAÇÃO
          </span>
          <button
            type="button"
            onClick={onFechar}
            className="guide-btn px-3 py-1 text-xs sm:text-sm"
          >
            FECHAR
          </button>
        </div>

        {/* Abas */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {(
            [
              ['aleatorio', 'MODO TV ALEATÓRIA'],
              ['catalogo', 'CATÁLOGO DE DESENHOS'],
              ['locadora', 'LOCADORA DE JOGOS'],
              ['fita', `FITA GRAVADA (${gravacoes.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setAba(id)}
              className={`guide-btn px-3 py-1.5 text-[10px] sm:text-xs tracking-wide ${
                aba === id ? 'guide-btn-active' : ''
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Conteúdo das abas */}
        <div className="flex-1">
          {/* 1. Modo TV Aleatória */}
          {aba === 'aleatorio' && (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4">
              <p className="guide-title text-base sm:text-xl">
                Deixe a TV escolher por você.
              </p>
              <p className="guide-body text-xs sm:text-sm max-w-md">
                A programação aleatória toca episódios e vinhetas em sequência
                infinita, um atrás do outro, como uma tarde de TV nos anos 90.
              </p>
              <button
                type="button"
                onClick={() => {
                  onModoAleatorio();
                  onFechar();
                }}
                className="guide-btn guide-btn-active px-6 py-2 text-xs sm:text-sm"
              >
                ▶ SINTONIZAR TV ALEATÓRIA
              </button>
            </div>
          )}

          {/* 2. Catálogo de Desenhos */}
          {aba === 'catalogo' && (
            <div>
              {/* Filtro por emissora */}
              <div className="flex gap-2 mb-4 flex-wrap">
                {EMISSORAS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => {
                      setEmissora(e);
                      setDesenhoAberto(null);
                    }}
                    className={`guide-btn px-3 py-1 text-[10px] sm:text-xs ${
                      emissora === e ? 'guide-btn-active' : ''
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>

              {/* Lista de desenhos */}
              <ul className="space-y-1.5">
                {desenhosFiltrados.map((d) => (
                  <li key={d.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setDesenhoAberto(desenhoAberto === d.id ? null : d.id)
                      }
                      className="guide-item w-full text-left flex items-center justify-between gap-3 px-3 py-2"
                    >
                      <span className="guide-body text-xs sm:text-sm">
                        {d.titulo}
                        <span className="opacity-50 ml-2 text-[10px]">
                          ({d.emissora === 'Cartoon Network' ? 'CN' : 'NICK'} · {d.ano})
                        </span>
                      </span>
                      <span className="guide-body text-[10px] opacity-70">
                        {desenhoAberto === d.id ? '▲' : `▼ ${d.episodios.length} EP.`}
                      </span>
                    </button>

                    {/* Episódios do desenho selecionado */}
                    {desenhoAberto === d.id && (
                      <ul className="mt-1 ml-3 sm:ml-5 space-y-1">
                        {d.episodios.map((ep, i) => (
                          <li key={ep.id}>
                            <button
                              type="button"
                              onClick={() => {
                                onAssistir(ep, d.episodios);
                                onFechar();
                              }}
                              className="guide-item guide-episode w-full text-left px-3 py-1.5 text-[10px] sm:text-xs"
                            >
                              ▶ {ep.titulo}
                              <span className="opacity-40 ml-2">
                                (próximo: {d.episodios[(i + 1) % d.episodios.length]?.titulo})
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 3. Locadora de Jogos */}
          {aba === 'locadora' && (
            <div>
              {/* Filtro por console */}
              <div className="flex gap-2 mb-4 flex-wrap">
                {CONSOLES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setConsoleSel(c)}
                    className={`guide-btn px-3 py-1 text-[10px] sm:text-xs ${
                      consoleSel === c ? 'guide-btn-active' : ''
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {jogosFiltrados.map((j) => (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => onAlugarJogo(j)}
                  className="game-card text-left p-3 flex flex-col gap-1"
                  style={{ borderColor: j.cor }}
                >
                  <span
                    className="text-[11px] sm:text-xs font-bold leading-tight"
                    style={{ color: j.cor }}
                  >
                    {j.titulo}
                  </span>
                  <span className="guide-body text-[9px] sm:text-[10px] opacity-80">
                    {j.plataforma} · {j.ano} · {j.genero}
                  </span>
                  <span className="guide-body text-[9px] sm:text-[10px] opacity-60 leading-snug">
                    {j.descricao}
                  </span>
                  <span className="guide-body text-[9px] mt-auto opacity-70">
                    📀 ALUGAR
                  </span>
                </button>
              ))}
              </div>
              {jogosFiltrados.length === 0 && (
                <p className="guide-body text-xs sm:text-sm opacity-70 mt-4 text-center">
                  Nenhum jogo desse console na prateleira ainda.
                </p>
              )}
            </div>
          )}
          {/* 4. Fita gravada */}
          {aba === 'fita' && (
            <div>
              {gravacoes.length === 0 ? (
                <p className="guide-body text-xs sm:text-sm opacity-70 mt-6 text-center">
                  Sua fita está em branco. Aperte o botão ● (REC) no painel da TV
                  enquanto um desenho estiver passando para gravá-lo aqui.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {gravacoes.map((g) => (
                    <li key={g.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onAssistirGravacao(g);
                          onFechar();
                        }}
                        className="guide-item w-full text-left flex items-center justify-between gap-3 px-3 py-2"
                      >
                        <span className="guide-body text-xs sm:text-sm">
                          ▶ {g.titulo}
                          <span className="opacity-50 ml-2 text-[10px]">({g.desenho})</span>
                        </span>
                        <span className="guide-body text-[10px] opacity-70">FITA</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <p className="guide-body text-[9px] sm:text-[10px] opacity-50 mt-4 text-center">
          TERA FECHADA · GUIA ELETRÔNICO DE PROGRAMAÇÃO · USE OS BOTÕES DO PAINEL LATERAL
        </p>
      </div>
    </div>
  );
}
