import type { Console } from '@/data/catalogo';

/** Desenhos próprios dos aparelhos, compartilhados pela prateleira e pelo guia. */
export default function ConsoleArt({ console: consoleName }: { console: Console }) {
  if (consoleName === 'Todos') return null;
  const model = consoleName === 'PlayStation 1' ? 'ps1' : consoleName === 'Super Nintendo' ? 'snes' : consoleName === 'Nintendo 64' ? 'n64' : 'mega';
  return (
    <svg className={`console-art console-art-${model}`} viewBox="0 0 160 90" role="img" aria-label={`Desenho de ${consoleName}`}>
      <ellipse className="console-shadow" cx="80" cy="78" rx="70" ry="7" />
      <path className="console-shell" d={model === 'mega' ? 'M18 32 Q20 19 39 18 H121 Q140 19 142 32 L149 67 Q148 77 136 77 H24 Q12 77 11 67 Z' : model === 'n64' ? 'M25 24 Q80 10 135 24 L147 64 Q150 77 137 77 H23 Q10 77 13 64 Z' : 'M20 20 H140 L150 65 Q151 76 140 76 H20 Q9 76 10 65 Z'} />
      {model === 'ps1' ? <>
        <ellipse className="console-detail" cx="80" cy="43" rx="37" ry="25" />
        <ellipse className="console-line" cx="80" cy="43" rx="32" ry="21" />
        <circle className="console-detail" cx="27" cy="51" r="7" /><circle className="console-detail" cx="134" cy="51" r="7" />
        <path className="console-accent" d="M76 34 V51 H81 V37 L88 40 V35 Z" />
      </> : <>
        <path className="console-detail" d="M44 29 H116 V37 H44 Z" />
        {model === 'mega' && <ellipse className="console-line" cx="80" cy="45" rx="41" ry="25" />}
        {model === 'snes' && <><path className="console-accent" d="M27 46 H46 V58 H27 Z M113 46 H132 V58 H113 Z" /><path className="console-line" d="M51 46 H109 M51 51 H109 M51 56 H109" /></>}
        {model === 'n64' && <path className="console-accent" d="M74 44 V57 H80 V49 L87 57 V44 H82 V51 Z" />}
      </>}
      <path className="console-port" d="M31 67 H49 V73 H31 Z M57 67 H75 V73 H57 Z" />
      {model === 'n64' && <path className="console-port" d="M85 67 H103 V73 H85 Z M111 67 H129 V73 H111 Z" />}
      <circle className="console-led" cx="132" cy="68" r="2" />
    </svg>
  );
}