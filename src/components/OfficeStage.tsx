import {type KeyboardEvent} from 'react';
import {
  AGENT_DIVISIONS,
  AGENT_ORDER,
  OFFICE_CHARACTERS,
  type AgentId,
  type MarketCandle,
  type OfficeCharacter,
} from '../data/agents';
import {IsometricOfficeScene} from './IsometricOfficeScene';

interface OfficeStageProps {
  activeAgentId: AgentId;
  activeCharacterId: string;
  noteIndex: number;
  candles: MarketCandle[];
  livePrice: string | null;
  pips: string | null;
  onSelectAgent: (id: AgentId) => void;
  onSelectCharacter: (character: OfficeCharacter) => void;
  onCycleNote: () => void;
}

export function OfficeStage({
  activeAgentId,
  activeCharacterId,
  noteIndex,
  candles,
  livePrice,
  pips,
  onSelectAgent,
  onSelectCharacter,
  onCycleNote,
}: OfficeStageProps) {
  const activeDivision = AGENT_DIVISIONS[activeAgentId];
  const activeCharacter =
    OFFICE_CHARACTERS.find((c) => c.id === activeCharacterId) ?? OFFICE_CHARACTERS[0];
  const divisionCharacters = OFFICE_CHARACTERS.filter(
    (c) => c.division === activeAgentId,
  );
  const currentMessage =
    activeCharacter.notes.length > 0
      ? activeCharacter.notes[noteIndex % activeCharacter.notes.length]
      : 'Belum ada catatan aktif · Menunggu data feed.';

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (idx + direction + AGENT_ORDER.length) % AGENT_ORDER.length;
      onSelectAgent(AGENT_ORDER[nextIndex]);
    }
  };

  return (
    <section
      aria-label="Kantor Virtual AI Agent"
      className="lg:col-span-7 flex flex-col gap-gutter-lg"
    >
      <div className="relative w-full rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
        <IsometricOfficeScene
          activeAgentId={activeAgentId}
          activeCharacterId={activeCharacter.id}
          candles={candles}
          livePrice={livePrice}
          pips={pips}
          onSelectCharacter={onSelectCharacter}
        />

        <button
          type="button"
          id="agent-bubble"
          onClick={onCycleNote}
          aria-live="polite"
          title="Klik untuk melihat catatan karakter berikutnya"
          className="absolute top-3 left-3 sm:top-4 sm:left-4 max-w-[230px] sm:max-w-[258px] text-left rounded-md bg-light-surface-container-lowest text-on-mint-glow border-2 border-mint-glow px-gutter-md py-gutter-sm shadow-lg transition-transform duration-state-change ease-state-change hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-glow cursor-pointer"
        >
          <p
            id="bubble-agent-name"
            className="font-mono text-label-sm uppercase text-light-primary mb-1"
          >
            {activeCharacter.name} · {activeCharacter.role}
          </p>
          <p
            id="bubble-agent-text"
            className="font-body text-body-sm sm:text-body-md text-on-mint-glow text-pretty"
          >
            {currentMessage}
          </p>
        </button>

        <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 pointer-events-none">
          <span
            id="stage-agent-pill"
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-xs rounded-full bg-mint-glow text-on-mint-glow shadow-md whitespace-nowrap"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-on-mint-glow" aria-hidden="true" />
            <span id="stage-pill-label" className="font-mono text-label-sm uppercase">
              {activeCharacter.name} · {activeDivision.name}
            </span>
          </span>
        </div>
      </div>

      {/* Interactive Division Switcher */}
      <div
        className="grid grid-cols-2 gap-gutter-md"
        role="tablist"
        aria-label="Pilih Divisi AI Agent"
      >
        {AGENT_ORDER.map((id, idx) => {
          const agent = AGENT_DIVISIONS[id];
          const isSelected = id === activeAgentId;

          return (
            <button
              key={agent.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              data-agent={agent.id}
              onClick={() => onSelectAgent(agent.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-DEFAULT font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-glow ${
                isSelected
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
              }`}
            >
              <span
                className={`material-symbols-outlined text-title-md ${
                  isSelected ? '' : 'text-light-primary dark:text-dark-primary'
                }`}
                aria-hidden="true"
              >
                {agent.icon}
              </span>
              <span>{agent.name}</span>
            </button>
          );
        })}
      </div>

      {/* Named Character Selector Bar */}
      <div className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span className="font-mono text-label-sm uppercase tracking-wider">
            Anggota {activeDivision.name} ({divisionCharacters.length})
          </span>
          <span className="font-body text-body-sm">
            {activeCharacter.name} · {activeCharacter.role}
          </span>
        </div>

        <div
          className="flex flex-wrap gap-gutter-sm"
          role="group"
          aria-label={`Pilih karakter di divisi ${activeDivision.name}`}
        >
          {divisionCharacters.map((character) => {
            const isActiveChar = character.id === activeCharacter.id;
            return (
              <button
                key={character.id}
                type="button"
                onClick={() => onSelectCharacter(character)}
                aria-pressed={isActiveChar}
                className={`px-gutter-md py-gutter-sm rounded-DEFAULT font-mono text-mono-sm whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-glow ${
                  isActiveChar
                    ? 'bg-mint-glow text-on-mint-glow font-bold'
                    : 'bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                }`}
              >
                {character.name}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
