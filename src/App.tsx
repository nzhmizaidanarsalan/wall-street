import {useState} from 'react';
import {OfficeStage} from './components/OfficeStage';
import {TelemetryCard} from './components/TelemetryCard';
import {TopTelemetryHeader} from './components/TopTelemetryHeader';
import {
  AGENT_DIVISIONS,
  EMPTY_POSITION,
  OFFICE_CHARACTERS,
  type AgentId,
  type MarketCandle,
  type OfficeCharacter,
} from './data/agents';

export default function App() {
  const [activeAgentId, setActiveAgentId] = useState<AgentId>('perenung');
  const [activeCharacterId, setActiveCharacterId] = useState<string>('raka');
  const [noteIndices, setNoteIndices] = useState<Record<string, number>>({});

  // Ready for real-time market & position feed integration
  const [candles] = useState<MarketCandle[]>([]);
  const [position] = useState(EMPTY_POSITION);

  const handleSelectAgent = (id: AgentId) => {
    setActiveAgentId(id);
    setActiveCharacterId(AGENT_DIVISIONS[id].leadCharacterId);
  };

  const handleSelectCharacter = (character: OfficeCharacter) => {
    setActiveAgentId(character.division);
    setActiveCharacterId(character.id);
  };

  const handleCycleNote = () => {
    const activeChar =
      OFFICE_CHARACTERS.find((c) => c.id === activeCharacterId) ?? OFFICE_CHARACTERS[0];
    if (activeChar.notes.length === 0) return;
    setNoteIndices((prev) => ({
      ...prev,
      [activeChar.id]: ((prev[activeChar.id] ?? 0) + 1) % activeChar.notes.length,
    }));
  };

  return (
    <div className="min-h-screen w-full max-w-7xl mx-auto flex flex-col justify-between px-gutter-xl py-gutter-xl gap-gutter-xl">
      <TopTelemetryHeader />

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start flex-1">
        <OfficeStage
          activeAgentId={activeAgentId}
          activeCharacterId={activeCharacterId}
          noteIndex={noteIndices[activeCharacterId] ?? 0}
          candles={candles}
          livePrice={position.livePrice}
          pips={position.pips}
          onSelectAgent={handleSelectAgent}
          onSelectCharacter={handleSelectCharacter}
          onCycleNote={handleCycleNote}
        />
        <TelemetryCard position={position} />
      </main>

      <footer className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant text-center">
        <p className="font-mono text-label-sm uppercase tracking-widest text-light-on-surface-variant dark:text-dark-on-surface-variant">
          AI AGENT, BUKAN EA · SEMUA DIVISI BEKERJA 24 JAM
        </p>
      </footer>
    </div>
  );
}
