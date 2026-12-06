import { Button } from '@/components/ui/button';
import { CONSOLES } from '@/data/catalogo';
import { gameSuggestion } from '@/lib/game-suggestion';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Bug, Gamepad2, Lightbulb, Tv, X } from 'lucide-react';
import type { Console } from '@/data/catalogo';

/* Botões e painéis do site (fora da TV): sugestões do site, sugestões de
   programas, objetivo do site e créditos de estúdios/emissoras e jogos. */

type Painel = 'sugestao-jogo' | 'sugestao-site' | 'sugestao-programa' | 'objetivo' | 'creditos-tv' | 'creditos-jogos' | null;

const CATEGORIAS = ['Cartoon', 'Adult Swim', 'Nick'] as const;

export default function BotoesSite({
  consoleSelecionado,
}: {
  consoleSelecionado: Console | null;
}) {
  const [painel, setPainel] = useState<Painel>(null);

  return (
    <div className="mt-10 w-full max-w-3xl">
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="retro" size="retro" type="button" className="site-btn" onClick={() => setPainel('sugestao-site')}>
          <Lightbulb size={14} /> Sugestões do site
        </Button>
        <Button variant="retro" size="retro" type="button" className="site-btn" onClick={() => setPainel('sugestao-programa')}>
          <Tv size={14} /> Sugestões de programas
        </Button>
        <Button variant="retro" size="retro" className="site-btn" onClick={() => setPainel('sugestao-jogo')}><Gamepad2 size={16} /> Sugestões de jogos</Button>
        <Button variant="retro" size="retro" type="button" className="site-btn" onClick={() => setPainel('objetivo')}>
          Qual é o objetivo?
        </Button>
        <Button variant="retro" size="retro" type="button" className="site-btn" onClick={() => setPainel('creditos-tv')}>
          Créditos dos estúdios
        </Button>
        <Button variant="retro" size="retro" type="button" className="site-btn" onClick={() => setPainel('creditos-jogos')}>
          Créditos dos jogos
        </Button>
      </div>

      {painel === 'sugestao-site' && (
        <PainelSugestaoSite onFechar={() => setPainel(null)} />
      )}
      {painel === 'sugestao-programa' && (
        <PainelSugestaoPrograma consoleSelecionado={consoleSelecionado} onFechar={() => setPainel(null)} />
      )}
      {painel === 'sugestao-jogo' && <PainelSugestaoJogo consoleSelecionado={consoleSelecionado} onFechar={() => setPainel(null)} />}
      {painel === 'objetivo' && (
        <PainelObjetivo onFechar={() => setPainel(null)} />
      )}
      {painel === 'creditos-tv' && (
        <PainelCreditosTV onFechar={() => setPainel(null)} />
      )}
      {painel === 'creditos-jogos' && (
        <PainelCreditosJogos onFechar={() => setPainel(null)} />
      )}
    </div>
  );
}

/* ------------------- caixa base dos painéis ------------------- */

function Caixa({
  titulo,
  onFechar,
  children,
}: {
  titulo: string;
  onFechar: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70">
      <div className="site-panel w-full max-w-md p-5 relative" role="dialog" aria-modal="true" aria-label={titulo}>
        <Button variant="retro" size="retro"
          type="button"
          onClick={onFechar}
          className="absolute top-3 right-3 text-[#4b4f58] hover:text-[#22252b]"
          aria-label="Fechar"
        >
          <X size={16} />
        </Button>
        <h3 className="site-panel-title mb-3 pr-6">{titulo}</h3>
        {children}
      </div>
    </div>
  );
}

/* ------------------- sugestões do site (bug / crítica) ------------------- */

type TipoSite = 'sugestao' | 'bug' | 'critica';

function PainelSugestaoSite({ onFechar }: { onFechar: () => void }) {
  const [tipo, setTipo] = useState<TipoSite>('sugestao');
  const [mensagem, setMensagem] = useState('');
  const [email, setEmail] = useState('');
  const [estado, setEstado] = useState<'idle' | 'enviando' | 'ok' | 'erro'>('idle');
  const [erro, setErro] = useState('');

  const enviar = async () => {
    setEstado('enviando');
    setErro('');
    if (!supabase) {
      setEstado('erro');
      setErro('Envio indisponível nesta cópia do projeto.');
      return;
    }
    const { error } = await supabase.rpc('enviar_sugestao', {
      p_tipo: 'site',
      p_categoria: null as unknown as string,
      p_mensagem: `[${tipo}] ${mensagem}`,
      p_email: (email.trim() === '' ? null : email.trim()) as string,
    });
    if (error) {
      setEstado('erro');
      setErro(error.message);
    } else {
      setEstado('ok');
      setMensagem('');
      setEmail('');
    }
  };

  return (
    <Caixa titulo="Sugestões do site" onFechar={onFechar}>
      <p className="site-panel-body mb-3">
        Encontrou um problema, quer enviar uma crítica ou tem uma ideia para o site?
        Escreva aqui:
      </p>
      <div className="flex gap-2 mb-3">
        {(
          [
            ['sugestao', 'Sugestão'],
            ['bug', 'Reportar bug'],
            ['critica', 'Crítica'],
          ] as const
        ).map(([id, label]) => (
          <Button variant="retro" size="retro"
            key={id}
            type="button"
            onClick={() => setTipo(id)}
            className={`site-chip ${tipo === id ? 'site-chip-on' : ''}`}
          >
            {label}
          </Button>
        ))}
      </div>
      <textarea
        value={mensagem}
        onChange={(e) => setMensagem(e.target.value)}
        placeholder="Escreva sua mensagem aqui..."
        rows={4}
        className="site-input mb-3 resize-none"
      />
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Seu e-mail (opcional)"
        className="site-input mb-3"
      />
      {estado === 'erro' && <p className="site-erro mb-2">{erro}</p>}
      {estado === 'ok' && (
        <p className="site-ok mb-2">Mensagem enviada. Obrigado!</p>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="retro" size="retro" type="button" className="site-btn" onClick={onFechar}>
          Fechar
        </Button>
        <Button variant="retro" size="retro"
          type="button"
          className="site-btn site-btn-primary"
          disabled={estado === 'enviando' || mensagem.trim().length < 5}
          onClick={enviar}
        >
          <Bug size={14} /> {estado === 'enviando' ? 'Enviando...' : 'Enviar'}
        </Button>
      </div>
    </Caixa>
  );
}

/* ------------------- sugestões de programas ------------------- */

function PainelSugestaoPrograma({
  consoleSelecionado,
  onFechar,
}: {
  consoleSelecionado: Console | null;
  onFechar: () => void;
}) {
  const [categoria, setCategoria] = useState<(typeof CATEGORIAS)[number]>('Cartoon');
  const [mensagem, setMensagem] = useState('');
  const [email, setEmail] = useState('');
  const [estado, setEstado] = useState<'idle' | 'enviando' | 'ok' | 'erro'>('idle');
  const [erro, setErro] = useState('');

  const enviar = async () => {
    setEstado('enviando');
    setErro('');
    if (!supabase) {
      setEstado('erro');
      setErro('Envio indisponível nesta cópia do projeto.');
      return;
    }
    const { error } = await supabase.rpc('enviar_sugestao', {
      p_tipo: 'programa',
      p_categoria: categoria,
      p_mensagem: `[${consoleSelecionado ?? 'geral'}] ${mensagem}`,
      p_email: (email.trim() === '' ? null : email.trim()) as string,
    });
    if (error) {
      setEstado('erro');
      setErro(error.message);
    } else {
      setEstado('ok');
      setMensagem('');
      setEmail('');
    }
  };

  return (
    <Caixa titulo="Sugestões de programas" onFechar={onFechar}>
      <p className="site-panel-body mb-3">
        Qual desenho ou programa você quer ver na programação? Escolha o canal e diga qual:
      </p>
      <div className="flex gap-2 mb-3">
        {CATEGORIAS.map((c) => (
          <Button variant="retro" size="retro"
            key={c}
            type="button"
            onClick={() => setCategoria(c)}
            className={`site-chip ${categoria === c ? 'site-chip-on' : ''}`}
          >
            {c}
          </Button>
        ))}
      </div>
      <textarea
        value={mensagem}
        onChange={(e) => setMensagem(e.target.value)}
        placeholder="Ex.: quero ver mais episódios de..."
        rows={3}
        className="site-input mb-3 resize-none"
      />
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Seu e-mail (opcional)"
        className="site-input mb-3"
      />
      {estado === 'erro' && <p className="site-erro mb-2">{erro}</p>}
      {estado === 'ok' && (
        <p className="site-ok mb-2">Sugestão enviada. Obrigado!</p>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="retro" size="retro" type="button" className="site-btn" onClick={onFechar}>
          Fechar
        </Button>
        <Button variant="retro" size="retro"
          type="button"
          className="site-btn site-btn-primary"
          disabled={estado === 'enviando' || mensagem.trim().length < 5}
          onClick={enviar}
        >
          Enviar
        </Button>
      </div>
    </Caixa>
  );
}

/* ------------------- objetivo do site ------------------- */

function PainelObjetivo({ onFechar }: { onFechar: () => void }) {
  return (
    <Caixa titulo="Qual é o objetivo do site?" onFechar={onFechar}>
      <p className="site-panel-body mb-3">
        <strong>Tela Fechada</strong> é uma televisão de tubo revisitada: um lugar
        para reviver a rotina de ligar a TV, trocar de canal, gravar desenho na fita
        e alugar jogo na locadora — tudo com carinho pelos anos 90 e 2000.
      </p>
      <p className="site-panel-body mb-3">
        Aqui não tem algoritmo nem recomendação infinita: você aperta o botão, a TV
        liga e escolhe por você — como uma tarde de sábado em frente à televisão.
      </p>
      <p className="site-panel-body">
        O site não hospeda nenhum conteúdo: todos os desenhos, vinhetas e jogos
        pertencem aos seus respectivos donos e estúdios. É um projeto de fãs, sem
        fins lucrativos.
      </p>
      <div className="flex justify-end mt-4">
        <Button variant="retro" size="retro" type="button" className="site-btn" onClick={onFechar}>
          Entendi
        </Button>
      </div>
    </Caixa>
  );
}

/* ------------------- créditos de estúdios/emissoras ------------------- */

function PainelCreditosTV({ onFechar }: { onFechar: () => void }) {
  return (
    <Caixa titulo="Créditos dos estúdios e emissoras" onFechar={onFechar}>
      <p className="site-panel-body mb-3">
        Todos os desenhos, personagens e vinhetas exibidos como homenagem pertencem
        aos seus criadores, estúdios e emissoras:
      </p>
      <ul className="site-panel-body mb-3 list-disc list-inside space-y-1">
        <li>Cartoon Network / Hanna-Barbera · Warner Bros. Animation</li>
        <li>Nickelodeon · Paramount / Nickelodeon Animation Studio</li>
        <li>Games Animation · Spümcøyle (&nbsp;John Kricfalusi)</li>
        <li>Demais estúdios e emissoras citados no catálogo</li>
      </ul>
      <p className="site-panel-body">
        Este é um site de fãs, sem fins lucrativos. Nenhum conteúdo é hospedado aqui —
        apenas links de demonstração até que as devidas permissões sejam obtidas.
      </p>
      <div className="flex justify-end mt-4">
        <Button variant="retro" size="retro" type="button" className="site-btn" onClick={onFechar}>
          Fechar
        </Button>
      </div>
    </Caixa>
  );
}

/* ------------------- créditos de jogos ------------------- */

function PainelCreditosJogos({ onFechar }: { onFechar: () => void }) {
  return (
    <Caixa titulo="Créditos dos jogos" onFechar={onFechar}>
      <p className="site-panel-body mb-3">
        Todos os jogos citados na locadora são marcas registradas de seus
        publicadores e desenvolvedores:
      </p>
      <ul className="site-panel-body mb-3 list-disc list-inside space-y-1">
        <li>Sony Interactive Entertainment · Naughty Dog (Crash Bandicoot)</li>
        <li>Sega · Sonic Team (Sonic, Streets of Rage)</li>
        <li>Nintendo · EAD (Super Mario, Zelda, Mario Kart)</li>
        <li>Capcom (Street Fighter II, Mega Man)</li>
        <li>Activision · Neversoft (Tony Hawk's)</li>
        <li>Square · Enix (Chrono Trigger)</li>
        <li>Konami · Square (Metal Gear Solid)</li>
      </ul>
      <p className="site-panel-body">
        Os consoles citados (Super Nintendo, Nintendo 64, PlayStation 1 e Mega Drive)
        pertencem à Nintendo, Sony e Sega. Site de fãs, sem fins lucrativos.
      </p>
      <div className="flex justify-end mt-4">
        <Button variant="retro" size="retro" type="button" className="site-btn" onClick={onFechar}>
          Fechar
        </Button>
      </div>
    </Caixa>
  );
}

function PainelSugestaoJogo({ consoleSelecionado, onFechar }: { consoleSelecionado: Console | null; onFechar: () => void }) {
  const [consoleName, setConsoleName] = useState<Console>(consoleSelecionado && consoleSelecionado !== 'Todos' ? consoleSelecionado : 'PlayStation 1');
  const [mensagem, setMensagem] = useState('');
  const [email, setEmail] = useState('');
  const [estado, setEstado] = useState<'idle' | 'enviando' | 'ok' | 'erro'>('idle');
  const [erro, setErro] = useState('');
  async function enviar(event: React.FormEvent) {
    event.preventDefault();
    setEstado('enviando');
    try {
      const { error } = await supabase.rpc('enviar_sugestao', gameSuggestion(consoleName, mensagem, email));
      if (error) throw error;
      setEstado('ok'); setMensagem(''); setEmail('');
    } catch {
      setErro('Não foi possível enviar. Confira o e-mail e, se acabou de enviar uma sugestão, espere um minuto.');
      setEstado('erro');
    }
  }
  return <Caixa titulo="Sugestões de jogos" onFechar={onFechar}>
    <form onSubmit={enviar} className="space-y-3">
      <label className="site-panel-body block">Console
        <select className="site-input mt-1" value={consoleName} onChange={(e) => { const value = CONSOLES.find((c) => c === e.target.value); if (value) setConsoleName(value); }}>
          {CONSOLES.filter((c) => c !== 'Todos').map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="site-panel-body block">Jogo ou sugestão
        <textarea required minLength={5} maxLength={2000 - gameSuggestion(consoleName, '', '').p_mensagem.length} className="site-input mt-1" rows={3} placeholder="Ex.: Crash Team Racing" value={mensagem} onChange={(e) => { setMensagem(e.target.value); setEstado('idle'); }} />
      </label>
      <label className="site-panel-body block">E-mail (opcional)
        <input type="email" className="site-input mt-1" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      {estado === 'ok' && <p role="status" className="site-ok">Sugestão enviada. Obrigado!</p>}
      {estado === 'erro' && <p role="alert" className="site-erro">{erro}</p>}
      <div className="flex justify-end gap-2">
        <Button variant="retro" size="retro" type="button" className="site-btn" onClick={onFechar}>Fechar</Button>
        <Button variant="retro" size="retro" type="submit" className="site-btn site-btn-primary" disabled={estado === 'enviando' || mensagem.trim().length < 5}>{estado === 'enviando' ? 'Enviando...' : 'Enviar'}</Button>
      </div>
    </form>
  </Caixa>;
}
