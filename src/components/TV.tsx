import { useEffect, useRef, useState } from 'react';
import { Power } from 'lucide-react';
import type { Console, Episodio } from '@/data/catalogo';
import { Button } from '@/components/ui/button';
import ConsoleArt from '@/components/ConsoleArt';
import { CONSOLES } from '@/data/catalogo';
import type { Ajustes } from '@/components/PainelAjustes';

export type BotaoTV =
  | 'power'
  | 'menu'
  | 'next'
  | 'volup'
  | 'voldown'
  | 'settings'
  | 'rec';

/** Marcas da TV: clique no nome na moldura para alternar. */
export const MARCAS = ['Tela Fechada', 'Abyss'] as const;
export type Marca = (typeof MARCAS)[number];

interface TVProps {
  power: boolean;
  video: Episodio | null;
  osdTexto: string;
  osdSubtitulo?: string | undefined;
  isMuted: boolean;
  volume: number;
  marca: Marca;
  ajustes: Ajustes;
  gravando: boolean;
  qtdGravados: number;
  onBotao: (botao: BotaoTV) => void;
  onEnded: () => void;
  onTrocarMarca: () => void;
  onAbrirFita: () => void;
  onEscolherConsole: (console: Console) => void;
  children?: React.ReactNode;
}

/** Mostrador verde no canto superior esquerdo (OSD), em duas linhas. */
function OSD({ titulo, subtitulo }: { titulo: string; subtitulo?: string | undefined }) {
  return (
    <div className="absolute top-3 left-4 z-30 pointer-events-none select-none max-w-[70%]">
      {subtitulo && (
        <div
          className="osd-text text-[9px] sm:text-[11px] text-emerald-300 opacity-80"
          style={{ textShadow: '0 0 6px rgba(16,185,129,0.9)' }}
        >
          {subtitulo}
        </div>
      )}
      <div
        className="osd-text text-sm sm:text-base text-emerald-300 leading-tight"
        style={{
          textShadow:
            '0 0 6px rgba(16,185,129,0.9), 0 0 14px rgba(16,185,129,0.5)',
        }}
      >
        {titulo}
      </div>
    </div>
  );
}

/** Efeito de chuvisco (estática) sobre a tela. */
function Chuvisco() {
  return <div className="absolute inset-0 z-40 static-noise pointer-events-none" />;
}

/** Scanlines, brilho do vidro e bordas escuras do tubo. */
function OverlayTubo({ scanlines }: { scanlines: boolean }) {
  return (
    <>
      <div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 28% 18%, rgba(255,255,255,0.10), transparent 45%)',
        }}
      />
      <div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.6) 100%)',
        }}
      />
      {scanlines && (
        <div className="absolute inset-0 z-20 pointer-events-none scanlines" />
      )}
    </>
  );
}

/** Tela desligada: preto com pontinho que apaga. */
function TelaDesligada() {
  return (
    <div className="absolute inset-0 bg-black flex items-center justify-center">
      <div className="w-2 h-2 rounded-full bg-white/70 power-dot" />
    </div>
  );
}

/** Antena VHF/UHF em cima da TV. */
function Antena() {
  return (
    <div className="relative mx-auto h-12 sm:h-16 w-44">
      {/* haste esquerda */}
      <div className="antena-haste -rotate-[26deg]">
        <span className="antena-bola" />
      </div>
      {/* haste direita */}
      <div className="antena-haste rotate-[26deg]">
        <span className="antena-bola" />
      </div>
      {/* base da antena */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-24 h-2.5 rounded-t-md bg-gradient-to-b from-[#5c4a38] to-[#2b2018] border border-[#7a6650] border-b-0" />
    </div>
  );
}

/** Fita cassete embaixo da TV: mostra quantos desenhos estão gravados. */
function FitaCassete({ qtd, onClick }: { qtd: number; onClick: () => void }) {
  return (
    <Button variant="retro" size="retro"
      type="button"
      onClick={onClick}
      title="Abrir a fita de gravação"
      className="fita-cassete mx-auto mt-3 flex items-center justify-center gap-4 px-5 py-3"
    >
      <span className="flex items-center gap-3">
        <span className="fita-reel" />
        <span className="fita-reel" />
      </span>
      <span className="text-left">
        <span className="block text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-gray-200">
          Fita de gravação
        </span>
        <span className="block text-[9px] sm:text-[10px] text-gray-400">
          {qtd} desenho{qtd === 1 ? '' : 's'} gravado{qtd === 1 ? '' : 's'} · clique para ver
        </span>
      </span>
      <span className="fita-badge">{qtd}</span>
    </Button>
  );
}

/** Prateleira com os consoles da locadora, embaixo da TV. */
function PrateleiraConsoles({
  onEscolher,
}: {
  onEscolher: (console: Console) => void;
}) {
  return (
    <div className="console-shelf">
      {CONSOLES.filter((c) => c !== 'Todos').map((c) => (
        <Button variant="retro" size="retro" key={c} onClick={() => onEscolher(c)} title={`Ver jogos de ${c} na locadora`} className="console-choice">
          <ConsoleArt console={c} />
          <span className="console-label">{c === 'PlayStation 1' ? 'PS1 · PlayStation' : c}</span>
        </Button>
      ))}
    </div>
  );
}

export default function TV({
  power,
  video,
  osdTexto,
  osdSubtitulo,
  isMuted,
  volume,
  marca,
  ajustes,
  gravando,
  qtdGravados,
  onBotao,
  onEnded,
  onTrocarMarca,
  onAbrirFita,
  onEscolherConsole,
  children,
}: TVProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [chuvisco, setChuvisco] = useState(false);
  const [videoKey, setVideoKey] = useState(0);
  const ultimaUrl = useRef<string | null>(null);

  // Chuvisco de meio segundo toda vez que o vídeo muda
  useEffect(() => {
    if (!video || video.url === ultimaUrl.current) return;
    ultimaUrl.current = video.url;
    setChuvisco(true);
    setVideoKey((k) => k + 1);
    const t = setTimeout(() => setChuvisco(false), 500);
    return () => clearTimeout(t);
  }, [video]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.volume = volume / 10;
  }, [volume, videoKey, power]);

  const botoes: { acao: BotaoTV; icone: string; titulo: string }[] = [
    { acao: 'power', icone: '⏻', titulo: 'Ligar / Desligar' },
    { acao: 'menu', icone: '☰', titulo: 'Menu / Guia' },
    { acao: 'settings', icone: '⚙', titulo: 'Ajustes e configurações' },
    { acao: 'rec', icone: gravando ? '⏺' : '●', titulo: 'Gravar desenho na fita' },
    { acao: 'next', icone: 'CH+', titulo: 'Próximo' },
    { acao: 'volup', icone: 'V+', titulo: 'Volume +' },
    { acao: 'voldown', icone: 'V-', titulo: 'Volume -' },
  ];

  // Melhoria de imagem: filtros aplicados direto no vídeo
  const filtroImagem = `
    brightness(${ajustes.brilho / 50})
    saturate(${ajustes.saturacao / 100})
    contrast(${0.8 + (ajustes.nitidez / 100) * 0.6})`;

  return (
    <div className="w-full max-w-5xl mx-auto">
      <Antena />

      <div className="tv-body">
        {/* Corpo da TV */}
        <div className="tv-frame">
          <div
            className="tv-screen"
          >
            {power ? (
              <>
                {video ? (
                  <video
                    key={videoKey}
                    ref={videoRef}
                    src={video.url}
                    className={`absolute inset-0 w-full h-full object-cover ${
                      ajustes.modoJogo ? 'pixelado' : ''
                    }`}
                    style={{ filter: filtroImagem }}
                    autoPlay
                    muted={isMuted}
                    playsInline
                    onEnded={onEnded}
                    onError={onEnded}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span
                      className="osd-text text-emerald-300 text-lg"
                      style={{ textShadow: '0 0 8px rgba(16,185,129,0.8)' }}
                    >
                      SEM SINAL
                    </span>
                    <div className="absolute inset-0 static-noise opacity-50 pointer-events-none" />
                  </div>
                )}
                <OverlayTubo scanlines={ajustes.scanlines} />
                {chuvisco && <Chuvisco />}
                {osdTexto && <OSD titulo={osdTexto} subtitulo={osdSubtitulo} />}
                {children}
              </>
            ) : (
              <TelaDesligada />
            )}
          </div>

          {/* Marca da TV: clique alterna entre Tela Fechada e Abyss */}
          <div className="mt-2 flex items-center justify-center">
            <Button variant="retro" size="retro"
              type="button"
              onClick={onTrocarMarca}
              title="Clique para trocar a marca da TV"
              className="tv-brand text-[10px] sm:text-xs tracking-[0.3em] uppercase transition-colors"
            >
              {MARCAS.map((m, i) => (
                <span
                  key={m}
                  className={
                    m === marca
                      ? 'text-gray-200 underline underline-offset-4 decoration-gray-500'
                      : 'text-gray-600 hover:text-gray-400'
                  }
                >
                  {m}
                  {i < MARCAS.length - 1 && (
                    <span className="text-gray-700 mx-1">/</span>
                  )}
                </span>
              ))}
            </Button>
          </div>
        </div>

        {/* Painel lateral de botões físicos */}
        <div className="tv-side-panel">
          {botoes.map((b) => (
            <Button variant="retro" size="retro"
              key={b.acao}
              type="button"
              onClick={() => onBotao(b.acao)}
              title={b.titulo}
              aria-label={b.titulo}
              className={`tv-button ${
                b.acao === 'rec' && gravando ? 'rec-ativo' : ''
              } ${b.acao === 'rec' && !gravando ? 'rec-parado' : ''}`}
            >
              {b.acao === 'power' ? <Power size={20} aria-hidden="true" /> : b.icone}
            </Button>
          ))}
        </div>
      </div>

      <FitaCassete qtd={qtdGravados} onClick={onAbrirFita} />
      <PrateleiraConsoles onEscolher={onEscolherConsole} />
    </div>
  );
}
