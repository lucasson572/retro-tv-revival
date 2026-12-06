/* =====================================================================
   CATÁLOGO DA TERA FECHADA
   =====================================================================
   Este arquivo é o "coração" do conteúdo da TV. Tudo o que aparece na
   televisão (episódios, vinhetas e jogos da locadora) vem daqui.

   COMO ADICIONAR SEU PRÓPRIO CONTEÚDO:
   ---------------------------------------------------------------------
   1. EPISÓDIOS E VINHETAS precisam de links DIRETOS de vídeo .mp4
      (links que terminam em .mp4 e abrem o vídeo direto no navegador).
      Bons lugares para hospedar:
        - Internet Archive  ->  https://archive.org  (clique em um vídeo,
          baixe o arquivo .mp4 e copie o link direto dele)
        - Cloudflare R2 / qualquer hospedagem de arquivos

   2. Para ADICIONAR um episódio: copie um bloco de exemplo dentro da
      lista "episodios" de um desenho e troque o título e a url.

   3. Para ADICIONAR um desenho novo: copie um objeto inteiro da lista
      DESENHOS abaixo, troque o título, a emissora e coloque seus
      episódios dentro.

   4. Os "jogos" da locadora não precisam de vídeo: são só cartões de
      informação (título, plataforma, ano, descrição) que aparecem na
      tela da TV quando você clica neles.
   ===================================================================== */

/* ------------------------------ TIPOS ------------------------------ */

// Um episódio (ou vinheta) que pode ser tocado na TV.
export interface Episodio {
  id: string;      // identificador único (qualquer texto, não pode repetir)
  titulo: string;  // nome que aparece no mostrador verde da TV
  url: string;     // link direto do vídeo .mp4
}

// Um desenho animado, com sua emissora e lista de episódios.
export interface Desenho {
  id: string;
  titulo: string;
  emissora: 'Cartoon Network' | 'Nickelodeon';
  ano: number;              // ano de estreia (antes de 2010)
  episodios: Episodio[];
}

// Vinheta de abertura/blocos de programação (também entra no sorteio aleatório).
export interface Vinheta {
  id: string;
  titulo: string;
  url: string;
}

// Jogo da locadora (cartão de informação, sem vídeo).
export interface Jogo {
  id: string;
  titulo: string;
  plataforma: string;   // ex: 'PlayStation 1', 'Mega Drive', 'Super Nintendo'
  ano: number;
  genero: string;       // ex: 'Plataforma', 'Luta', 'Corrida'
  descricao: string;
  cor: string;          // cor do cartão na locadora (hex)
}

/* Consoles que aparecem como filtros na locadora.
   "Todos" mostra os jogos de todas as plataformas (inclusive Game Boy). */
export const CONSOLES = [
  'Todos',
  'Super Nintendo',
  'Nintendo 64',
  'PlayStation 1',
  'Mega Drive',
] as const;

export type Console = (typeof CONSOLES)[number];

/* ---------------------- VÍDEOS DE EXEMPLO (.mp4) ----------------------
   Os links abaixo são vídeos públicos de teste (Big Buck Bunny etc.).
   Substitua pelos seus próprios links .mp4 quando tiver tudo pronto.
   -------------------------------------------------------------------- */

const V = {
  bunny: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  dream: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
  blazes: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  escapes: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  fun: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  joy: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
  meltdowns: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
  sintel: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
  tears: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
  bullrun: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
};

/* ------------------------- DESENHOS ANIMADOS ------------------------- */

export const DESENHOS: Desenho[] = [
  {
    id: 'ed-edd-eddy',
    titulo: 'Du, Dudu e Edu',
    emissora: 'Cartoon Network',
    ano: 1999,
    episodios: [
      { id: 'ede-01', titulo: 'S1E1 - Os Intocáveis', url: 'https://archive.org/download/du-dudu-e-edu-1a-temporada-dublado-episodio-01-animes-online-1/Du%20Dudu%20e%20Edu%201%C2%AA%20Temporada%20Dublado%20Epis%C3%B3dio%2001%20-%20Animes%20Online%281%29.mp4' },
      { id: 'ede-02', titulo: 'S1E2 - Férias no Beco', url: V.dream },
      { id: 'ede-03', titulo: 'S1E3 - Máquina de Doces', url: V.blazes },
    ],
  },
  {
    id: 'powerpuff',
    titulo: 'Meninas Superpoderosas',
    emissora: 'Cartoon Network',
    ano: 1998,
    episodios: [
      { id: 'ppg-01', titulo: 'S1E1 - No Mundo de Mojo Jojo', url: V.escapes },
      { id: 'ppg-02', titulo: 'S1E2 - Fluffy 蓬蓬', url: V.fun },
    ],
  },
  {
    id: 'dex',
    titulo: 'O Laboratório de Dexter',
    emissora: 'Cartoon Network',
    ano: 1996,
    episodios: [
      { id: 'dex-01', titulo: 'S1E1 - Dee Dee e o Robô', url: V.joy },
      { id: 'dex-02', titulo: 'S1E2 - A Invenção Secreta', url: V.meltdowns },
    ],
  },
  {
    id: 'coragem',
    titulo: 'Coragem, o Cão Covarde',
    emissora: 'Cartoon Network',
    ano: 1999,
    episodios: [
      { id: 'cor-01', titulo: 'S1E1 - Um Espinho na Pata', url: V.sintel },
      { id: 'cor-02', titulo: 'S1E2 - A Múmia da Fazenda', url: V.tears },
    ],
  },
  {
    id: 'billy-mandy',
    titulo: 'Billy e Mandy',
    emissora: 'Cartoon Network',
    ano: 2001,
    episodios: [
      { id: 'bm-01', titulo: 'S1E1 - Puro Osso', url: V.bullrun },
    ],
  },
  {
    id: 'bob-esponja',
    titulo: 'Bob Esponja Calça Quadrada',
    emissora: 'Nickelodeon',
    ano: 1999,
    episodios: [
      { id: 'bobe-01', titulo: 'S1E1 - Precisa de Emprego / Ajudante de Cozinha', url: V.bunny },
      { id: 'bobe-02', titulo: 'S1E2 - Assoprador de Recife', url: 'https://archive.org/download/bob-1-d-1/Bob1%20-%20D12.mp4' },
      { id: 'bobe-03', titulo: 'S1E3 - Chá em terra firme', url: 'https://archive.org/download/bob-1-d-1/Bob1%20-%20D13.mp4' },
      { id: 'bobe-31a', titulo: 'S3E11 - Homem Sereia e Mexilhãozinho 3', url: 'https://archive.org/download/bob-esponja-3a-temporada-disco-1/Bob%20Esponja%20-%203%C2%AA%20Temporada%2C%20disco%20110.mp4'},
    ],
  },
  {
    id: 'rugrats',
    titulo: 'Rugrats, os Anjinhos',
    emissora: 'Nickelodeon',
    ano: 1991,
    episodios: [
      { id: 'rug-01', titulo: 'S1E1 - Tommy e o Parafuso', url: V.escapes },
      { id: 'rug-02', titulo: 'S1E2 - No Parquinho', url: V.fun },
    ],
  },
  {
    id: 'hey-arnold',
    titulo: 'Hey Arnold!',
    emissora: 'Nickelodeon',
    ano: 1996,
    episodios: [
      { id: 'ha-01', titulo: 'S1E1 - A Bola de Futebol', url: V.joy },
      { id: 'ha-02', titulo: 'S1E2 - O Diário de Helga', url: V.meltdowns },
    ],
  },
  {
    id: 'catdog',
    titulo: 'CatDog',
    emissora: 'Nickelodeon',
    ano: 1998,
    episodios: [
      { id: 'cd-01', titulo: 'S1E1 - Dog Comendo Ossos', url: V.sintel },
    ],
  },
  {
    id: 'ren-stimpy',
    titulo: 'Ren & Stimpy',
    emissora: 'Nickelodeon',
    ano: 1991,
    episodios: [
      { id: 'rs-01', titulo: 'S1E1 - O Grande Despertar de Stimpy', url: V.bunny },
      { id: 'rs-02', titulo: 'S1E2 - O Espaço do Stimpy', url: V.blazes },
      { id: 'rs-03', titulo: 'S1E3 - Robin Höek', url: V.sintel },
      { id: 'rs-11', titulo: 'S2E1 - No Exercito / O homem torrada', url: 'https://github.com/lucasson572/retro-tv-revival/releases/download/%23renstimpy/Ren.Stimpy.-.No.Exercito.-.O.Homem.Torrada.1080p.1.mp4'},
    ],
  },
  {
    id: 'jimmy',
    titulo: 'Jimmy Neutron',
    emissora: 'Nickelodeon',
    ano: 2002,
    episodios: [
      { id: 'jim-01', titulo: 'S1E1 - Robô Cão', url: V.tears },
      { id: 'jim-02', titulo: 'S1E2 - A Nave Espacial', url: V.bullrun },
    ],
  },
];

/* ----------------------------- VINHETAS ------------------------------
   Aberturas e chamadas de blocos de programação.
   Entram no sorteio do "Modo TV Aleatória" junto com os episódios.
   -------------------------------------------------------------------- */

export const VINHETAS: Vinheta[] = [
  { id: 'vinheta-cn-1', titulo: 'Vinheta - Cartoon Network (1998)', url: V.blazes },
  { id: 'vinheta-nick-1', titulo: 'Vinheta - Nickelodeon Slime (1999)', url: V.joy },
  { id: 'vinheta-intervalo', titulo: 'Chamada - Não Vai Perder!', url: V.escapes },
];

/* -------------------------- LOJADORA DE JOGOS -------------------------
   Cartões de jogos disponíveis para "alugar". Não tocam vídeo: quando
   você clica, um cartão colorido aparece na tela da TV.
   -------------------------------------------------------------------- */

export const JOGOS: Jogo[] = [
  {
    id: 'jogo-1',
    titulo: 'Crash Bandicoot',
    plataforma: 'PlayStation 1',
    ano: 1996,
    genero: 'Plataforma',
    descricao: 'Corra, gire e pule pelas ilhas das Nuvens Sombrias enfrentando o Dr. Neo Cortex.',
    cor: '#e8712a',
  },
  {
    id: 'jogo-2',
    titulo: 'Sonic the Hedgehog 2',
    plataforma: 'Mega Drive',
    ano: 1992,
    genero: 'Plataforma',
    descricao: 'Corra em velocidade máxima com Sonic e Tails para deter o Dr. Robotnik.',
    cor: '#1f6fb2',
  },
  {
    id: 'jogo-3',
    titulo: 'Super Mario World',
    plataforma: 'Super Nintendo',
    ano: 1990,
    genero: 'Plataforma',
    descricao: 'Explore a Ilha dos Dinossauros com Mario e Yoshi para salvar a Princesa Peach.',
    cor: '#2e9e4f',
  },
  {
    id: 'jogo-4',
    titulo: 'Street Fighter II',
    plataforma: 'Super Nintendo',
    ano: 1991,
    genero: 'Luta',
    descricao: 'Escolha entre 8 lutadores lendários e vença o torneio mundial de artes marciais.',
    cor: '#c23a3a',
  },
  {
    id: 'jogo-5',
    titulo: 'Tony Hawk\'s Pro Skater 2',
    plataforma: 'PlayStation 1',
    ano: 2000,
    genero: 'Esporte',
    descricao: 'Monte combos impossíveis nos skateparks mais famosos dos anos 2000.',
    cor: '#d9a521',
  },
  {
    id: 'jogo-6',
    titulo: 'Super Mario 64',
    plataforma: 'Nintendo 64',
    ano: 1996,
    genero: 'Plataforma',
    descricao: 'Explore o castelo do Mario em 3D e recolha as Estrelas de Força.',
    cor: '#b23a55',
  },
  {
    id: 'jogo-7',
    titulo: 'The Legend of Zelda: Ocarina of Time',
    plataforma: 'Nintendo 64',
    ano: 1998,
    genero: 'Aventura',
    descricao: 'Viaje pelo tempo com Link para impedir Ganondorf de dominar Hyrule.',
    cor: '#2c7a5b',
  },
  {
    id: 'jogo-8',
    titulo: 'Donkey Kong Country',
    plataforma: 'Super Nintendo',
    ano: 1994,
    genero: 'Plataforma',
    descricao: 'Ajude DK e Diddy Kong a recuperar o estoque de bananas dos Kremlings.',
    cor: '#7a4a2b',
  },
  {
    id: 'jogo-9',
    titulo: 'Mario Kart 64',
    plataforma: 'Nintendo 64',
    ano: 1996,
    genero: 'Corrida',
    descricao: 'Corra contra os amigos nas pistas malucas do Mario com cascas e raios.',
    cor: '#c25b2b',
  },
  {
    id: 'jogo-10',
    titulo: 'Metal Gear Solid',
    plataforma: 'PlayStation 1',
    ano: 1998,
    genero: 'Ação/Sigilo',
    descricao: 'Infiltre-se na base Shadow Moses como Solid Snake e impeça o Metal Gear.',
    cor: '#4a5568',
  },
  {
    id: 'jogo-11',
    titulo: 'Streets of Rage 2',
    plataforma: 'Mega Drive',
    ano: 1992,
    genero: 'Beat\'em up',
    descricao: 'Limpe as ruas da cidade no soco e pontapé ao som de trilha lendária.',
    cor: '#2563a8',
  },
  {
    id: 'jogo-12',
    titulo: 'Chrono Trigger',
    plataforma: 'Super Nintendo',
    ano: 1995,
    genero: 'RPG',
    descricao: 'Viaje pelo tempo com Crono e seus amigos para derrotar Lavos.',
    cor: '#8a5bb0',
  },
];

/* --------------------- LISTA ÚNICA DE VÍDEOS ------------------------
   Tudo que pode tocar no "Modo TV Aleatória" (episódios + vinhetas).
   Você não precisa mexer aqui: ela é montada automaticamente.
   Cada item guarda também o nome do desenho de origem (desenhoTitulo),
   que aparece no mostrador verde da TV junto com o título do episódio.
   -------------------------------------------------------------------- */

export interface VideoTocavel extends Episodio {
  desenhoTitulo?: string; // nome do desenho (vinhetas não têm)
}

export const TODOS_OS_VIDEOS: VideoTocavel[] = [
  ...DESENHOS.flatMap((d) =>
    d.episodios.map((e) => ({ ...e, desenhoTitulo: d.titulo })),
  ),
  ...VINHETAS.map((v) => ({
    id: v.id,
    titulo: v.titulo,
    url: v.url,
    desenhoTitulo: 'Vinheta',
  })),
];
