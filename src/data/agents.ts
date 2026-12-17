export type AgentId = 'perenung' | 'pemburu';

export interface AgentDivision {
  id: AgentId;
  name: string;
  icon: string;
  leadCharacterId: string;
  pips: string | null;
  price: string | null;
}

export interface CharacterAppearance {
  skin: string;
  hair: string;
  shirt: string;
  accent: string;
  hairStyle: 'short' | 'bob' | 'hijab' | 'cap' | 'ponytail' | 'spiky';
  glasses?: boolean;
  headset?: boolean;
  visor?: boolean;
}

export interface OfficeCharacter {
  id: string;
  name: string;
  role: string;
  division: AgentId;
  /** Isometric anchor coordinates inside 960x720 SVG stage */
  x: number;
  y: number;
  facing: 'left' | 'right';
  pose: 'sitting' | 'standing' | 'patrol';
  animDelay: string;
  appearance: CharacterAppearance;
  notes: string[];
  emotes: string[];
}

export interface MarketCandle {
  open: number;
  high: number;
  low: number;
  close: number;
  timestamp?: number;
}

export interface ActivePositionTelemetry {
  symbol: string;
  direction: 'SELL' | 'BUY' | null;
  pips: string | null;
  livePrice: string | null;
  statusSummary: string | null;
  entry: string | null;
  stopLossLabel: string;
  stopLossValue: string | null;
  tp1Label: string;
  tp1Value: string | null;
  tp2Label: string;
  tp2Value: string | null;
}

export const AGENT_DIVISIONS: Record<AgentId, AgentDivision> = {
  perenung: {
    id: 'perenung',
    name: 'PERENUNG AI',
    icon: 'psychology',
    leadCharacterId: 'raka',
    pips: null,
    price: null,
  },
  pemburu: {
    id: 'pemburu',
    name: 'PEMBURU ZONA',
    icon: 'radar',
    leadCharacterId: 'kael',
    pips: null,
    price: null,
  },
};

export const AGENT_ORDER: AgentId[] = ['perenung', 'pemburu'];

export const OFFICE_CHARACTERS: OfficeCharacter[] = [
  // DIVISI PERENUNG AI (Left & Front-Left Wing — 6 Characters)
  {
    id: 'raka',
    name: 'Raka',
    role: 'Lead Strategist',
    division: 'perenung',
    x: 245,
    y: 345,
    facing: 'right',
    pose: 'sitting',
    animDelay: '0s',
    appearance: {
      skin: '#E6B89C',
      hair: '#1A2421',
      shirt: '#134E3A',
      accent: '#00E599',
      hairStyle: 'short',
      glasses: true,
    },
    notes: [],
    emotes: ['Standby', 'Siap', 'Pantau'],
  },
  {
    id: 'nadia',
    name: 'Nadia',
    role: 'Risk Guardian',
    division: 'perenung',
    x: 155,
    y: 410,
    facing: 'right',
    pose: 'sitting',
    animDelay: '0.4s',
    appearance: {
      skin: '#F0C7B1',
      hair: '#2D2024',
      shirt: '#1F3A32',
      accent: '#6DFFBA',
      hairStyle: 'bob',
      headset: true,
    },
    notes: [],
    emotes: ['Standby', 'Siap', 'Pantau'],
  },
  {
    id: 'sinta',
    name: 'Sinta',
    role: 'Bias Auditor',
    division: 'perenung',
    x: 340,
    y: 410,
    facing: 'right',
    pose: 'sitting',
    animDelay: '0.8s',
    appearance: {
      skin: '#D9A589',
      hair: '#244A3D',
      shirt: '#1B2D27',
      accent: '#00E599',
      hairStyle: 'hijab',
    },
    notes: [],
    emotes: ['Standby', 'Siap', 'Pantau'],
  },
  {
    id: 'bima',
    name: 'Bima',
    role: 'Trade Archivist',
    division: 'perenung',
    x: 205,
    y: 495,
    facing: 'right',
    pose: 'sitting',
    animDelay: '1.1s',
    appearance: {
      skin: '#C89172',
      hair: '#141A18',
      shirt: '#263830',
      accent: '#6DFFBA',
      hairStyle: 'spiky',
    },
    notes: [],
    emotes: ['Standby', 'Siap', 'Pantau'],
  },
  {
    id: 'dimas',
    name: 'Dimas',
    role: 'Session Analyst',
    division: 'perenung',
    x: 385,
    y: 495,
    facing: 'right',
    pose: 'sitting',
    animDelay: '0.6s',
    appearance: {
      skin: '#E0AE92',
      hair: '#1B2220',
      shirt: '#20322B',
      accent: '#FFBD5D',
      hairStyle: 'cap',
    },
    notes: [],
    emotes: ['Standby', 'Siap', 'Pantau'],
  },
  {
    id: 'tari',
    name: 'Tari',
    role: 'Post-Trade Reviewer',
    division: 'perenung',
    x: 295,
    y: 580,
    facing: 'right',
    pose: 'sitting',
    animDelay: '1.4s',
    appearance: {
      skin: '#ECC1A8',
      hair: '#322624',
      shirt: '#17362B',
      accent: '#00E599',
      hairStyle: 'ponytail',
      glasses: true,
    },
    notes: [],
    emotes: ['Standby', 'Siap', 'Pantau'],
  },

  // DIVISI PEMBURU ZONA (Center & Right Wing — 7 Characters)
  {
    id: 'kael',
    name: 'Kael',
    role: 'Zone Hunter Lead',
    division: 'pemburu',
    x: 480,
    y: 300,
    facing: 'left',
    pose: 'patrol',
    animDelay: '0.2s',
    appearance: {
      skin: '#E5B79B',
      hair: '#111917',
      shirt: '#124635',
      accent: '#00E599',
      hairStyle: 'spiky',
      headset: true,
    },
    notes: [],
    emotes: ['Standby', 'Siap', 'Pantau'],
  },
  {
    id: 'vina',
    name: 'Vina',
    role: 'Liquidity Scout',
    division: 'pemburu',
    x: 685,
    y: 345,
    facing: 'left',
    pose: 'sitting',
    animDelay: '0.5s',
    appearance: {
      skin: '#F1CBB5',
      hair: '#2B1F22',
      shirt: '#3A1F24',
      accent: '#FF7A7A',
      hairStyle: 'ponytail',
    },
    notes: [],
    emotes: ['Standby', 'Siap', 'Pantau'],
  },
  {
    id: 'arif',
    name: 'Arif',
    role: 'Structure Mapper',
    division: 'pemburu',
    x: 595,
    y: 410,
    facing: 'left',
    pose: 'sitting',
    animDelay: '0.9s',
    appearance: {
      skin: '#CA9374',
      hair: '#171E1C',
      shirt: '#1E2D28',
      accent: '#00E599',
      hairStyle: 'short',
      glasses: true,
    },
    notes: [],
    emotes: ['Standby', 'Siap', 'Pantau'],
  },
  {
    id: 'maya',
    name: 'Maya',
    role: 'Orderblock Tracker',
    division: 'pemburu',
    x: 785,
    y: 410,
    facing: 'left',
    pose: 'sitting',
    animDelay: '1.3s',
    appearance: {
      skin: '#E3B498',
      hair: '#261C1E',
      shirt: '#2E2125',
      accent: '#FF7A7A',
      hairStyle: 'bob',
      headset: true,
    },
    notes: [],
    emotes: ['Standby', 'Siap', 'Pantau'],
  },
  {
    id: 'reza',
    name: 'Reza',
    role: 'Execution Engine',
    division: 'pemburu',
    x: 555,
    y: 495,
    facing: 'left',
    pose: 'sitting',
    animDelay: '0.7s',
    appearance: {
      skin: '#D6A083',
      hair: '#131A18',
      shirt: '#1A342C',
      accent: '#00E599',
      hairStyle: 'short',
      visor: true,
    },
    notes: [],
    emotes: ['Standby', 'Siap', 'Pantau'],
  },
  {
    id: 'lia',
    name: 'Lia',
    role: 'Momentum Watcher',
    division: 'pemburu',
    x: 735,
    y: 495,
    facing: 'left',
    pose: 'sitting',
    animDelay: '1.0s',
    appearance: {
      skin: '#EFC6AF',
      hair: '#223E33',
      shirt: '#1B2D27',
      accent: '#6DFFBA',
      hairStyle: 'hijab',
    },
    notes: [],
    emotes: ['Standby', 'Siap', 'Pantau'],
  },
  {
    id: 'fajar',
    name: 'Fajar',
    role: 'Alert Dispatcher',
    division: 'pemburu',
    x: 655,
    y: 580,
    facing: 'left',
    pose: 'standing',
    animDelay: '0.3s',
    appearance: {
      skin: '#CC9678',
      hair: '#17211E',
      shirt: '#223830',
      accent: '#00E599',
      hairStyle: 'cap',
      headset: true,
    },
    notes: [],
    emotes: ['Standby', 'Siap', 'Pantau'],
  },
];

export const EMPTY_POSITION: ActivePositionTelemetry = {
  symbol: 'XAUUSD',
  direction: null,
  pips: null,
  livePrice: null,
  statusSummary: null,
  entry: null,
  stopLossLabel: 'SL',
  stopLossValue: null,
  tp1Label: 'TP1',
  tp1Value: null,
  tp2Label: 'TP2',
  tp2Value: null,
};
