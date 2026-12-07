import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTVSounds } from '@/hooks/use-tv-sounds';
import { useProgramTitle } from '@/hooks/use-program-title';
import { useCallback, useEffect, useRef, useState } from 'react';
import TV, { type BotaoTV, type Marca, MARCAS } from '@/components/TV';
import Guia, { type Gravacao } from '@/components/Guia';
import BotoesSite from '@/components/BotoesSite';
import PainelAjustes, {
  AJUSTES_PADRAO,
  type Ajustes,
} from '@/components/PainelAjustes';
import {
  DESENHOS,
  TODOS_OS_VIDEOS,
  type Console,
  type Episodio,
  type Jogo,
  type VideoTocavel,
} from '@/data/catalogo';
/** Descobre de qual desenho um episódio faz parte (para o OSD). */
function desenhoDoVideo(video: Episodio | null): string {
  if (!video) return '';
  const direto = (video as VideoTocavel).desenhoTitulo;
  if (direto) return direto;
  const desenho = DESENHOS.find((d) =>
    d.episodios.some((e) => e.id === video.id),
  );
  return desenho?.titulo ?? 'PROGRAMA';
}

type Modo = 'aleatorio' | 'episodio' | 'jogo';

export default function TelaFechada() {
  const { enabled: soundsEnabled, setEnabled: setSoundsEnabled, play: playSound } = useTVSounds();
  const [power, setPower] = useState(false);
  const [guiaAberto, setGuiaAberto] = useState(false);
  const [modo, setModo] = useState<Modo>('aleatorio');
  const [video, setVideo] = useState<Episodio | null>(null);
  const [filaEpisodios, setFilaEpisodios] = useState<Episodio[]>([]);
  const [indiceFila, setIndiceFila] = useState(0);
  const [jogo, setJogo] = useState<Jogo | null>(null);
  const [volume, setVolume] = useState(5);
  const [mudo, setMudo] = useState(true);
  const [osdTemporario, setOsdTemporario] = useState<string | null>(null);
  const [marca, setMarca] = useState<Marca>(MARCAS[0]);
  const [ajustesAberto, setAjustesAberto] = useState(false);
  const [ajustes, setAjustes] = useState<Ajustes>(AJUSTES_PADRAO);
  const [gravacoes, setGravacoes] = useState<Gravacao[]>([]);
  const [gravando, setGravando] = useState(false);
  const [abaGuia, setAbaGuia] = useState<'aleatorio' | 'catalogo' | 'locadora' | 'fita' | null>(null);
  const [consoleSelecionado, setConsoleSelecionado] = useState<Console | null>(null);
  const [consoleGuia, setConsoleGuia] = useState<Console | null>(null);
  const [selecaoEpisodio, setSelecaoEpisodio] = useState(0);
  const tituloVisivel = useProgramTitle(video, power, selecaoEpisodio);

  const osdTimer = useRef<number | null>(null);

  /** Mostra uma mensagem no OSD por alguns segundos e volta ao normal. */
  const mostrarOsd = useCallback((texto: string, tempo = 2500) => {
    setOsdTemporario(texto);
    if (osdTimer.current) window.clearTimeout(osdTimer.current);
    osdTimer.current = window.setTimeout(() => setOsdTemporario(null), tempo);
  }, []);

  const sortearVideo = useCallback((): Episodio | null => {
    return TODOS_OS_VIDEOS[Math.floor(Math.random() * TODOS_OS_VIDEOS.length)] ?? null;
  }, []);

  /** Liga a TV direto no Modo TV Aleatória. */
  const ligar = useCallback(() => {
    setPower(true);
    setModo('aleatorio');
    setJogo(null);
    setVideo(sortearVideo());
    mostrarOsd('MODO TV ALEATÓRIA');
  }, [sortearVideo, mostrarOsd]);

  /** Terminou o vídeo: conforme o modo, continua a fila ou sorteia outro. */
  const aoTerminar = useCallback(() => {
    if (modo === 'aleatorio') {
      setVideo(sortearVideo());
    } else if (modo === 'episodio' && filaEpisodios.length > 0) {
      const proximo = (indiceFila + 1) % filaEpisodios.length;
      setIndiceFila(proximo);
      setVideo(filaEpisodios[proximo] ?? null);
    }
  }, [modo, filaEpisodios, indiceFila, sortearVideo]);

  /** Escolher episódio no catálogo: toca e depois segue a lista. */
  const assistirEpisodio = useCallback(
    (ep: Episodio, episodios: Episodio[]) => {
      playSound('channel');
      setPower(true);
      setModo('episodio');
      setJogo(null);
      setFilaEpisodios(episodios);
      setIndiceFila(Math.max(0, episodios.findIndex((e) => e.id === ep.id)));
      setVideo(ep);
      setSelecaoEpisodio((selecao) => selecao + 1);
      setOsdTemporario(null);
    },
    [mostrarOsd, playSound],
  );

  /** Cartão de jogo na "tela" (locadora). */
  const alugarJogo = useCallback(
    (j: Jogo) => {
      playSound('click');
      setPower(true);
      setModo('jogo');
      setJogo(j);
      mostrarOsd('LOCADORA TELA FECHADA', 4000);
    },
    [mostrarOsd, playSound],
  );

  /** Clicar num console da prateleira: abre a locadora já filtrada. */
  const abrirLocadora = useCallback((c: Console) => {
    playSound('click');
    setPower(true);
    setAbaGuia('locadora');
    setConsoleGuia(c);
    setConsoleSelecionado(c);
    setGuiaAberto(true);
    setAjustesAberto(false);
  }, [playSound]);

  /** Botão REC: grava (ou para de gravar) o desenho que está passando. */
  const alternarGravacao = useCallback(() => {
    if (gravando) {
      setGravando(false);
      mostrarOsd('GRAVAÇÃO PARADA');
      return;
    }
    if (!video) return;
    setGravando(true);
    setGravacoes((gs) => {
      if (gs.some((g) => g.id === video.id)) return gs;
      return [
        ...gs,
        {
          id: video.id,
          desenho: desenhoDoVideo(video),
          titulo: video.titulo,
          url: video.url,
        },
      ];
    });
    mostrarOsd('● GRAVANDO...', 2000);
  }, [gravando, video, mostrarOsd]);

  /** Assistir algo gravado na fita. */
  const assistirGravacao = useCallback(
    (g: Gravacao) => {
      setModo('episodio');
      setJogo(null);
      setVideo({ id: g.id, titulo: g.titulo, url: g.url });
      mostrarOsd('TOCANDO DA FITA', 3000);
    },
    [mostrarOsd],
  );

  /** Volta para a programação aleatória contínua. */
  const modoAleatorio = useCallback(() => {
    setModo('aleatorio');
    setJogo(null);
    setVideo(sortearVideo());
    mostrarOsd('MODO TV ALEATÓRIA');
  }, [sortearVideo, mostrarOsd]);

  /** Botões físicos do painel lateral. */
  const aoApertarBotao = useCallback(
    (botao: BotaoTV) => {
      if (power || botao === 'power') playSound(botao === 'power' ? 'power' : botao === 'next' ? 'channel' : botao === 'rec' ? 'rec' : 'click');
      if (botao === 'power') {
        if (power) {
          setPower(false);
          setGuiaAberto(false);
        } else {
          ligar();
        }
        return;
      }
      if (!power) return; // demais botões só funcionam ligada

      if (botao === 'menu') {
        setGuiaAberto((v) => !v);
        setAjustesAberto(false);
        return;
      }
      if (botao === 'settings') {
        setAjustesAberto((v) => !v);
        setGuiaAberto(false);
        return;
      }
      if (botao === 'rec') {
        alternarGravacao();
        return;
      }
      if (guiaAberto || ajustesAberto) return; // navegação fica nos painéis

      if (botao === 'next') {
        if (modo === 'jogo') {
          modoAleatorio();
        } else {
          aoTerminar();
          mostrarOsd('TROCANDO DE CANAL...');
        }
        return;
      }
      if (botao === 'volup') {
        setVolume((v) => Math.min(10, v + 1));
        setMudo(false);
        mostrarOsd(`VOLUME ${'■'.repeat(Math.min(10, volume + 1))}`);
        return;
      }
      if (botao === 'voldown') {
        const novo = Math.max(0, volume - 1);
        setVolume(novo);
        if (novo === 0) setMudo(true);
        mostrarOsd(novo === 0 ? 'MUDO' : `VOLUME ${'■'.repeat(novo)}`);
      }
    },
    [power, guiaAberto, ajustesAberto, modo, volume, alternarGravacao, ligar, aoTerminar, modoAleatorio, mostrarOsd, playSound],
  );

  // Sai do modo "jogo" voltando para a TV aleatória após alguns segundos
  useEffect(() => {
    if (modo !== 'jogo') return;
    const t = window.setTimeout(() => modoAleatorio(), 8000);
    return () => window.clearTimeout(t);
  }, [modo, jogo, modoAleatorio]);

  /** Texto exibido no mostrador verde (OSD): linha de cima é o desenho
   *  ou a locadora, linha de baixo é o episódio/jogo. */
  const osdTitulo =
    osdTemporario ?? (modo === 'jogo' && jogo
      ? jogo.titulo
      : video
        ? tituloVisivel ? video.titulo : ''
        : 'SEM SINAL');
  const osdSubtitulo =
    osdTemporario
      ? undefined
      : modo === 'jogo' && jogo
        ? 'LOCADORA TELA FECHADA'
        : video && tituloVisivel
          ? desenhoDoVideo(video)
          : undefined;

  return (
    <div className="sala relative min-h-screen overflow-hidden flex flex-col items-center px-4 pt-8 pb-10 sm:px-8 sm:pt-12">
      {/* Sala escura dos anos 90: papel de parede, luz do abajur e chão de taco */}
      <div aria-hidden className="sala-parede pointer-events-none fixed inset-0" />
      <div aria-hidden className="sala-luz pointer-events-none fixed inset-0" />

      <div className="relative w-full flex flex-col items-center gap-5">
        <header className="z-10 flex flex-col items-center gap-3 text-center">
          <p className="placa-ar">● NO AR</p>
          <h1 className="letreiro-neon">Tela Fechada</h1>
          <p className="letreiro-sub">Relembre os clássicos da TV de tubo</p>
        </header>

        <TV
          power={power}
          video={modo === 'jogo' ? null : video}
          osdTexto={osdTitulo}
          osdSubtitulo={osdSubtitulo}
          isMuted={mudo}
          volume={volume}
          marca={marca}
          ajustes={ajustes}
          gravando={gravando}
          qtdGravados={gravacoes.length}
          onBotao={aoApertarBotao}
          onEnded={aoTerminar}
          onAbrirFita={() => {
            playSound('click');
            setPower(true);
            setAbaGuia('fita');
            setConsoleGuia(null);
            setGuiaAberto(true);
            setAjustesAberto(false);
          }}
          onEscolherConsole={abrirLocadora}
          onTrocarMarca={() =>
            setMarca((m) => (m === MARCAS[0] ? MARCAS[1] : MARCAS[0]))
          }
        >
          {/* Cartão da locadora aparece sobre a tela quando um jogo é escolhido */}
          {modo === 'jogo' && jogo && (
            <div className="absolute inset-0 z-30 flex items-center justify-center p-6">
              <div
                className="max-w-sm w-full rounded-xl border-4 p-4 sm:p-6 text-center"
                style={{ borderColor: jogo.cor, background: 'rgba(0,0,0,0.85)' }}
              >
                <p
                  className="text-lg sm:text-2xl font-black mb-1"
                  style={{ color: jogo.cor }}
                >
                  {jogo.titulo}
                </p>
                <p className="text-gray-300 text-xs sm:text-sm mb-2">
                  {jogo.plataforma} · {jogo.ano} · {jogo.genero}
                </p>
                <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
                  {jogo.descricao}
                </p>
                <p className="text-gray-500 text-[10px] mt-3 tracking-widest uppercase">
                  Locadora Tela Fechada · devolva em 2 dias
                </p>
              </div>
            </div>
          )}

          {/* Guia de programação sobre a tela da TV */}
          <Guia
            open={guiaAberto}
            abaInicial={abaGuia}
            consoleInicial={consoleGuia}
            gravacoes={gravacoes}
            onFechar={() => setGuiaAberto(false)}
            onModoAleatorio={modoAleatorio}
            onAssistir={assistirEpisodio}
            onAlugarJogo={alugarJogo}
            onAssistirGravacao={assistirGravacao}
          />

          {/* Painel de ajustes estilo Windows 8 */}
          <PainelAjustes
            open={ajustesAberto}
            ajustes={ajustes}
            onFechar={() => setAjustesAberto(false)}
            onMudar={setAjustes}
          />
        </TV>

        <p className="dica-tv z-10 text-center max-w-md">
          {power
            ? 'Use os botões do painel lateral para navegar, trocar de canal e ajustar o volume.'
            : 'Clique no botão LIGAR (⏻) do painel lateral para ligar a TV.'}
        </p>

        <Button variant="retro" size="retro" className="site-btn sound-toggle" aria-label={soundsEnabled ? 'Desativar efeitos sonoros' : 'Ativar efeitos sonoros'} aria-pressed={soundsEnabled} title="Efeitos sonoros da TV" onClick={() => setSoundsEnabled(!soundsEnabled)}>
          {soundsEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />} Sons {soundsEnabled ? 'ligados' : 'desligados'}
        </Button>
        <BotoesSite consoleSelecionado={consoleSelecionado} />

        <footer className="rodape-inspiracao z-10 mt-6 text-center">
          <span className="rodape-selo">Inspirado em</span>
          <a href="https://www.tv90.com.br/" target="_blank" rel="noopener noreferrer">TV90</a>
          <span aria-hidden>&amp;</span>
          <a href="https://www.myretrotvs.com/" target="_blank" rel="noopener noreferrer">My Retro TVs</a>
          <p className="rodape-nota">Um projeto de fãs, feito com saudade da TV fechada dos anos 90 e 2000.</p>
        </footer>
      </div>
    </div>
  );
}


