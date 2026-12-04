import { useState } from 'react';
import {
  Image,
  RotateCcw,
  Sliders,
  Sparkles,
  Sun,
  Zap,
} from 'lucide-react';

/* Ajustes de "melhoria de imagem" da TV, estilo TV de verdade:
   nitidez, brilho, cor, filtro de tela e modo jogo. */

export interface Ajustes {
  nitidez: number;    // 0 a 100
  brilho: number;     // 0 a 100
  saturacao: number;  // 0 a 100
  scanlines: boolean; // efeito de linhas do tubo
  modoJogo: boolean;  // reduz suavização, cara mais "pixelada"
}

export const AJUSTES_PADRAO: Ajustes = {
  nitidez: 60,
  brilho: 100,
  saturacao: 100,
  scanlines: true,
  modoJogo: false,
};

interface PainelAjustesProps {
  open: boolean;
  ajustes: Ajustes;
  onFechar: () => void;
  onMudar: (novos: Ajustes) => void;
}

/** Ladrilho quadrado estilo Windows 8. */
function Tile({
  titulo,
  icone,
  ativo = false,
  cor = '#1e6fb8',
  onClick,
}: {
  titulo: string;
  icone: React.ReactNode;
  ativo?: boolean;
  cor?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`win8-tile flex flex-col items-start justify-between p-3 text-left ${
        ativo ? 'win8-tile-active' : ''
      }`}
      style={{ background: ativo ? cor : 'rgba(255,255,255,0.10)' }}
    >
      <span className="text-white/90">{icone}</span>
      <span className="win8-tile-label text-white text-[10px] leading-tight text-left">
        {titulo}
      </span>
    </button>
  );
}

/** Controle deslizante estilo moderno, com valor. */
function Slider({
  titulo,
  valor,
  onMudar,
  icone,
}: {
  titulo: string;
  valor: number;
  onMudar: (v: number) => void;
  icone: React.ReactNode;
}) {
  return (
    <div className="win8-slider">
      <div className="flex items-center justify-between mb-1">
        <span className="flex items-center gap-1.5 text-white/85 text-[10px] uppercase tracking-wide">
          {icone} {titulo}
        </span>
        <span className="text-white/70 text-[10px]">{valor}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={valor}
        onChange={(e) => onMudar(Number(e.target.value))}
        className="w-full accent-sky-400"
      />
    </div>
  );
}

export default function PainelAjustes({
  open,
  ajustes,
  onFechar,
  onMudar,
}: PainelAjustesProps) {
  const [telaCheia, setTelaCheia] = useState(false);

  if (!open) return null;

  const reset = () => onMudar({ ...AJUSTES_PADRAO });

  return (
    <div className="absolute inset-0 z-50 win8-bg overflow-y-auto">
      <div className="min-h-full flex flex-col p-3 sm:p-5">
        {/* Barra de título */}
        <div className="flex items-center justify-between mb-3">
          <span className="win8-title flex items-center gap-2 text-white text-sm sm:text-base">
            <Sliders size={16} /> AJUSTES
          </span>
          <button
            type="button"
            onClick={onFechar}
            className="win8-close text-white/80 hover:text-white text-lg leading-none px-2"
            aria-label="Fechar ajustes"
          >
            ✕
          </button>
        </div>

        {/* Ladrilhos grandes (estética Windows 8) */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <Tile
            titulo="MELHORIA DE IMAGEM"
            icone={<Sparkles size={20} />}
            ativo={ajustes.nitidez > 50 || ajustes.brilho !== 100}
            cor="#1e6fb8"
            onClick={() =>
              onMudar({
                ...ajustes,
                nitidez: ajustes.nitidez > 50 ? 30 : 80,
                brilho: ajustes.brilho === 100 ? 110 : 100,
              })
            }
          />
          <Tile
            titulo="SCANLINES (TUBO CRT)"
            icone={<Image size={20} />}
            ativo={ajustes.scanlines}
            cor="#2e9e4f"
            onClick={() => onMudar({ ...ajustes, scanlines: !ajustes.scanlines })}
          />
          <Tile
            titulo="MODO JOGO"
            icone={<Zap size={20} />}
            ativo={ajustes.modoJogo}
            cor="#c23a3a"
            onClick={() => onMudar({ ...ajustes, modoJogo: !ajustes.modoJogo })}
          />
          <Tile
            titulo="RESTAURAR PADRÃO"
            icone={<RotateCcw size={20} />}
            cor="#6b7280"
            onClick={reset}
          />
        </div>

        {/* Controles deslizantes */}
        <div className="space-y-2 mb-3">
          <Slider
            titulo="Nitidez"
            valor={ajustes.nitidez}
            onMudar={(v) => onMudar({ ...ajustes, nitidez: v })}
            icone={<Sparkles size={12} />}
          />
          <Slider
            titulo="Brilho"
            valor={ajustes.brilho}
            onMudar={(v) => onMudar({ ...ajustes, brilho: v })}
            icone={<Sun size={12} />}
          />
          <Slider
            titulo="Cor (Saturação)"
            valor={ajustes.saturacao}
            onMudar={(v) => onMudar({ ...ajustes, saturacao: v })}
            icone={<Image size={12} />}
          />
        </div>

        <p className="win8-hint text-white/50 text-[9px] sm:text-[10px] text-center mt-auto">
          ABYSS · CENTRO DE AJUSTES DE IMAGEM E SOM
        </p>
      </div>
    </div>
  );
}
