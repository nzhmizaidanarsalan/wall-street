import {useEffect, useState} from 'react';
import {
  AGENT_DIVISIONS,
  OFFICE_CHARACTERS,
  type AgentId,
  type MarketCandle,
  type OfficeCharacter,
} from '../data/agents';
import {WallStreetMonitor} from './WallStreetMonitor';

interface IsometricOfficeSceneProps {
  activeAgentId: AgentId;
  activeCharacterId: string;
  candles: MarketCandle[];
  livePrice: string | null;
  pips: string | null;
  onSelectCharacter: (character: OfficeCharacter) => void;
}

interface ActiveEmote {
  characterId: string;
  text: string;
  key: number;
}

interface Waypoint {
  x: number;
  y: number;
}

interface WalkingNpcSpec {
  id: string;
  name: string;
  skin: string;
  hair: string;
  shirt: string;
  accent: string;
  prop: 'tablet' | 'slip' | 'coffee';
  speed: number;
  waypoints: Waypoint[];
  callouts: string[];
}

interface WalkerRuntime {
  x: number;
  y: number;
  facing: 'left' | 'right';
  targetIdx: number;
  pauseTicks: number;
  phase: number;
}

const FLOOR_NPC_SPECS: WalkingNpcSpec[] = [
  {
    id: 'npc-dani',
    name: 'Dani',
    skin: '#E6B89C',
    hair: '#1A2421',
    shirt: '#22362E',
    accent: '#00E599',
    prop: 'slip',
    speed: 2.3,
    waypoints: [
      {x: 430, y: 335},
      {x: 315, y: 380},
      {x: 455, y: 465},
      {x: 525, y: 355},
    ],
    callouts: ['SIAP!', 'CEK FEED', 'STANDBY'],
  },
  {
    id: 'npc-gita',
    name: 'Gita',
    skin: '#F1CBB5',
    hair: '#2D2024',
    shirt: '#3A1F24',
    accent: '#FF7A7A',
    prop: 'tablet',
    speed: 2.0,
    waypoints: [
      {x: 640, y: 375},
      {x: 520, y: 435},
      {x: 690, y: 535},
      {x: 545, y: 315},
    ],
    callouts: ['PANTAU!', 'SIAGA', 'LAPOR!'],
  },
  {
    id: 'npc-tio',
    name: 'Tio',
    skin: '#D6A083',
    hair: '#131A18',
    shirt: '#1E2D28',
    accent: '#FFBD5D',
    prop: 'coffee',
    speed: 1.75,
    waypoints: [
      {x: 245, y: 555},
      {x: 465, y: 585},
      {x: 525, y: 485},
      {x: 315, y: 455},
    ],
    callouts: ['KOPI SIAP', 'AKTIF', 'STANDBY'],
  },
  {
    id: 'npc-cici',
    name: 'Cici',
    skin: '#ECC1A8',
    hair: '#322624',
    shirt: '#17362B',
    accent: '#6DFFBA',
    prop: 'slip',
    speed: 2.45,
    waypoints: [
      {x: 565, y: 345},
      {x: 730, y: 450},
      {x: 615, y: 540},
      {x: 475, y: 405},
    ],
    callouts: ['SIAP!', 'CEK LAYAR', 'AKTIF'],
  },
  {
    id: 'npc-hendra',
    name: 'Hendra',
    skin: '#CC9678',
    hair: '#17211E',
    shirt: '#292228',
    accent: '#FF7A7A',
    prop: 'tablet',
    speed: 2.1,
    waypoints: [
      {x: 130, y: 455},
      {x: 270, y: 445},
      {x: 425, y: 535},
      {x: 185, y: 365},
    ],
    callouts: ['STANDBY', 'PANTAU', 'SIAGA'],
  },
  {
    id: 'npc-bagus',
    name: 'Bagus',
    skin: '#E0AE92',
    hair: '#1B2220',
    shirt: '#1B342B',
    accent: '#00E599',
    prop: 'slip',
    speed: 2.2,
    waypoints: [
      {x: 815, y: 455},
      {x: 640, y: 455},
      {x: 495, y: 530},
      {x: 720, y: 375},
    ],
    callouts: ['CEK MONITOR', 'SIAP!', 'AKTIF'],
  },
];

const AGENT_PATROL_PATHS: Record<string, Waypoint[]> = {
  kael: [
    {x: 480, y: 300},
    {x: 435, y: 332},
    {x: 520, y: 332},
    {x: 485, y: 372},
  ],
  fajar: [
    {x: 655, y: 580},
    {x: 590, y: 550},
    {x: 710, y: 545},
    {x: 645, y: 520},
  ],
};

function createInitialWalkers(): Record<string, WalkerRuntime> {
  const initial: Record<string, WalkerRuntime> = {};
  for (const npc of FLOOR_NPC_SPECS) {
    initial[npc.id] = {
      x: npc.waypoints[0].x,
      y: npc.waypoints[0].y,
      facing: 'right',
      targetIdx: 1 % npc.waypoints.length,
      pauseTicks: 0,
      phase: Math.random() * Math.PI * 2,
    };
  }
  for (const [agentId, path] of Object.entries(AGENT_PATROL_PATHS)) {
    initial[agentId] = {
      x: path[0].x,
      y: path[0].y,
      facing: 'left',
      targetIdx: 1 % path.length,
      pauseTicks: 10,
      phase: 0,
    };
  }
  return initial;
}

function advanceWalker(
  current: WalkerRuntime,
  waypoints: Waypoint[],
  speed: number,
): WalkerRuntime {
  if (current.pauseTicks > 0) {
    return {...current, pauseTicks: current.pauseTicks - 1};
  }

  const target = waypoints[current.targetIdx];
  const dx = target.x - current.x;
  const dy = target.y - current.y;
  const dist = Math.hypot(dx, dy);

  if (dist <= speed) {
    const nextIdx = (current.targetIdx + 1) % waypoints.length;
    return {
      x: target.x,
      y: target.y,
      facing: dx >= 0 ? 'right' : 'left',
      targetIdx: nextIdx,
      pauseTicks: 12 + Math.floor(Math.random() * 18),
      phase: current.phase,
    };
  }

  const vx = (dx / dist) * speed;
  const vy = (dy / dist) * speed;
  return {
    x: current.x + vx,
    y: current.y + vy,
    facing: dx >= -0.05 ? 'right' : 'left',
    targetIdx: current.targetIdx,
    pauseTicks: 0,
    phase: current.phase + 0.55,
  };
}

function CharacterHairAndHeadgear({
  appearance,
  facing,
}: {
  appearance: OfficeCharacter['appearance'];
  facing: 'left' | 'right';
}) {
  const dir = facing === 'right' ? 1 : -1;

  return (
    <g>
      {appearance.hairStyle === 'short' && (
        <path
          d="M-11 -39 C-11 -48 11 -48 11 -39 L11 -34 C6 -37 -6 -37 -11 -34 Z"
          fill={appearance.hair}
        />
      )}
      {appearance.hairStyle === 'spiky' && (
        <path
          d="M-12 -36 L-9 -47 L-3 -42 L2 -49 L7 -42 L12 -45 L11 -35 Z"
          fill={appearance.hair}
        />
      )}
      {appearance.hairStyle === 'bob' && (
        <path
          d="M-13 -37 C-13 -49 13 -49 13 -37 L14 -24 L9 -24 L9 -33 L-9 -33 L-9 -24 L-14 -24 Z"
          fill={appearance.hair}
        />
      )}
      {appearance.hairStyle === 'ponytail' && (
        <g>
          <path
            d="M-12 -38 C-12 -48 12 -48 12 -38 L11 -33 C5 -36 -5 -36 -11 -33 Z"
            fill={appearance.hair}
          />
          <path
            d={
              dir > 0
                ? 'M-11 -36 C-18 -34 -19 -22 -14 -18 C-11 -21 -11 -29 -9 -33 Z'
                : 'M11 -36 C18 -34 19 -22 14 -18 C11 -21 11 -29 9 -33 Z'
            }
            fill={appearance.hair}
          />
        </g>
      )}
      {appearance.hairStyle === 'hijab' && (
        <path
          d="M-14 -36 C-14 -49 14 -49 14 -36 L15 -18 C9 -14 -9 -14 -15 -18 Z"
          fill={appearance.hair}
          stroke={appearance.accent}
          strokeWidth="0.9"
          strokeOpacity="0.6"
        />
      )}
      {appearance.hairStyle === 'cap' && (
        <g>
          <path
            d="M-12 -38 C-12 -48 12 -48 12 -38 Z"
            fill={appearance.shirt}
            stroke={appearance.accent}
            strokeWidth="1"
          />
          <path
            d={
              dir > 0
                ? 'M-8 -38 L16 -36 L15 -33 L-8 -35 Z'
                : 'M8 -38 L-16 -36 L-15 -33 L8 -35 Z'
            }
            fill={appearance.accent}
          />
        </g>
      )}

      {appearance.glasses && (
        <g stroke={appearance.accent} strokeWidth="1.2" fill="#090F0C" fillOpacity="0.45">
          <rect x={dir > 0 ? -4 : -9} y="-34" width="6" height="4" rx="1" />
          <rect x={dir > 0 ? 3 : -2} y="-34" width="6" height="4" rx="1" />
          <line x1={dir > 0 ? 2 : -3} y1="-32" x2={dir > 0 ? 3 : -2} y2="-32" />
        </g>
      )}

      {appearance.visor && (
        <rect
          x={dir > 0 ? -4 : -10}
          y="-35"
          width="14"
          height="5"
          rx="2"
          fill={appearance.accent}
          fillOpacity="0.85"
        />
      )}

      {appearance.headset && (
        <g>
          <path
            d="M-13 -32 C-14 -46 14 -46 13 -32"
            fill="none"
            stroke="#BACBBE"
            strokeWidth="1.8"
          />
          <rect x="-15" y="-34" width="4" height="8" rx="1.5" fill={appearance.accent} />
          <rect x="11" y="-34" width="4" height="8" rx="1.5" fill={appearance.accent} />
        </g>
      )}
    </g>
  );
}

function WorkstationAndCharacter({
  character,
  runtimePos,
  isSelected,
  isDivisionActive,
  emoteText,
  onSelect,
}: {
  character: OfficeCharacter;
  runtimePos?: WalkerRuntime;
  isSelected: boolean;
  isDivisionActive: boolean;
  emoteText: string | null;
  onSelect: () => void;
}) {
  const x = runtimePos ? runtimePos.x : character.x;
  const y = runtimePos ? runtimePos.y : character.y;
  const facing = runtimePos ? runtimePos.facing : character.facing;
  const isWalking = Boolean(runtimePos && runtimePos.pauseTicks === 0);
  const legSwing = isWalking ? Math.sin(runtimePos!.phase) * 4.5 : 0;
  const stepBob = isWalking ? Math.abs(Math.sin(runtimePos!.phase)) * -2.5 : 0;

  const dir = facing === 'right' ? 1 : -1;
  const isSitting = character.pose === 'sitting';
  const opacityClass =
    isDivisionActive || isSelected ? 'opacity-100' : 'opacity-85 hover:opacity-100';

  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Pilih ${character.name}, ${character.role} di divisi ${AGENT_DIVISIONS[character.division].name}`}
      aria-pressed={isSelected}
      className={`cursor-pointer focus:outline-none transition-opacity duration-200 ${opacityClass}`}
    >
      {isSelected && (
        <ellipse
          cx="0"
          cy="6"
          rx="42"
          ry="22"
          fill="#00E599"
          fillOpacity="0.18"
          stroke="#00E599"
          strokeWidth="2"
        />
      )}

      {isSitting && (
        <g transform={`translate(${dir * 20}, 2)`}>
          <ellipse cx="0" cy="18" rx="36" ry="16" fill="#040806" fillOpacity="0.58" />
          <path
            d="M0 -15 L36 2 L0 19 L-36 2 Z"
            fill="#1E2622"
            stroke={isSelected ? '#00E599' : '#3B4A41'}
            strokeWidth={isSelected ? '1.6' : '1.2'}
          />
          <path d="M-36 2 L0 19 L0 25 L-36 8 Z" fill="#131916" />
          <path d="M0 19 L36 2 L36 8 L0 25 Z" fill="#171E1B" />

          {/* Dual Trading Monitor Array */}
          <g transform={`translate(${dir * 8}, -10)`}>
            <path
              d={dir > 0 ? 'M-14 -16 L10 -4 L10 10 L-14 -2 Z' : 'M14 -16 L-10 -4 L-10 10 L14 -2 Z'}
              fill="#090F0C"
              stroke={character.appearance.accent}
              strokeWidth="1.2"
            />
            <line
              x1={dir > 0 ? -9 : 9}
              y1="-5"
              x2={dir > 0 ? 6 : -6}
              y2="2"
              stroke={character.appearance.accent}
              strokeOpacity="0.5"
              strokeWidth="1.2"
              strokeDasharray="3 2"
            />
            <path
              d={dir > 0 ? 'M11 -5 L24 2 L24 14 L11 7 Z' : 'M-11 -5 L-24 2 L-24 14 L-11 7 Z'}
              fill="#0A120E"
              stroke="#3B4A41"
              strokeWidth="1"
            />
          </g>

          <path
            d="M-8 0 L4 6 L-2 9 L-14 3 Z"
            fill="#0F1512"
            stroke="#6DFFBA"
            strokeOpacity="0.45"
            strokeWidth="0.8"
          />

          <g transform={`translate(${dir * -14}, -1)`} className="animate-phone-ring">
            <rect
              x="-4"
              y="-3"
              width="8"
              height="5"
              rx="1.5"
              fill="#2A342F"
              stroke="#FFBD5D"
              strokeWidth="0.8"
            />
          </g>

          <g transform={`translate(${dir * -6}, 7)`}>
            <ellipse cx="0" cy="0" rx="3" ry="1.6" fill="#DEE4DE" />
            <rect x="-3" y="-3.5" width="6" height="3.5" fill="#BACBBE" />
            <ellipse cx="0" cy="-3.5" rx="3" ry="1.5" fill="#3B2A1E" />
            <path
              d="M-1 -6 C-2 -9 1 -11 0 -14"
              stroke="#DEE4DE"
              strokeOpacity="0.55"
              strokeWidth="1"
              fill="none"
              className="animate-steam-rise"
              style={{animationDelay: character.animDelay}}
            />
          </g>
        </g>
      )}

      {!isSitting && <ellipse cx="0" cy="8" rx="16" ry="8" fill="#040806" fillOpacity="0.55" />}

      <g transform={`translate(0, ${stepBob})`}>
        <g
          className={!isWalking ? 'animate-agent-breathe' : ''}
          style={{animationDelay: character.animDelay}}
        >
          {!isSitting ? (
            <g>
              <rect x={-6 + legSwing} y="-4" width="4.5" height="11" rx="2" fill="#131916" />
              <rect x={1.5 - legSwing} y="-4" width="4.5" height="11" rx="2" fill="#131916" />
            </g>
          ) : (
            <path d="M-8 -4 L8 -4 L10 5 L-6 5 Z" fill="#111714" />
          )}

          <path
            d="M-10 -22 C-10 -25 10 -25 10 -22 L11 -3 C11 -1 -11 -1 -11 -3 Z"
            fill={character.appearance.shirt}
            stroke={isSelected ? '#00E599' : '#3B4A41'}
            strokeWidth="1.2"
          />
          <rect x="-4" y="-18" width="8" height="2.5" rx="1" fill={character.appearance.accent} />

          {isSitting ? (
            <>
              <rect
                x={dir > 0 ? 4 : -13}
                y="-17"
                width="9"
                height="4.5"
                rx="2"
                fill={character.appearance.shirt}
                className="animate-agent-type-left"
                style={{animationDelay: character.animDelay}}
              />
              <rect
                x={dir > 0 ? 7 : -15}
                y="-13"
                width="8"
                height="4"
                rx="2"
                fill={character.appearance.skin}
                className="animate-agent-type-right"
                style={{animationDelay: character.animDelay}}
              />
            </>
          ) : (
            <>
              <rect
                x="-14"
                y={-20 + (isWalking ? -legSwing * 0.4 : 0)}
                width="4.5"
                height="11"
                rx="2"
                fill={character.appearance.shirt}
              />
              <rect
                x="9.5"
                y={-20 + (isWalking ? legSwing * 0.4 : 0)}
                width="4.5"
                height="11"
                rx="2"
                fill={character.appearance.shirt}
              />
              {character.pose === 'patrol' && (
                <g transform={`translate(${dir * 14}, -14)`}>
                  <rect
                    x="-6"
                    y="-8"
                    width="12"
                    height="9"
                    rx="1.5"
                    fill="#090F0C"
                    stroke="#00E599"
                    strokeWidth="1.2"
                  />
                  <line x1="-3" y1="-4" x2="3" y2="-4" stroke="#00E599" strokeWidth="1.2" />
                </g>
              )}
            </>
          )}

          <circle
            cx="0"
            cy="-32"
            r="11.5"
            fill={character.appearance.skin}
            stroke="#090F0C"
            strokeWidth="1"
          />

          <g className="animate-agent-blink" style={{animationDelay: character.animDelay}}>
            <circle cx={dir > 0 ? 0 : -5} cy="-32" r="1.4" fill="#090F0C" />
            <circle cx={dir > 0 ? 6 : 1} cy="-32" r="1.4" fill="#090F0C" />
          </g>

          {isSelected ? (
            <rect x={dir > 0 ? 1.5 : -4.5} y="-28" width="4" height="2" rx="1" fill="#002112" />
          ) : (
            <line
              x1={dir > 0 ? 1.5 : -4}
              y1="-27.5"
              x2={dir > 0 ? 4.5 : -1}
              y2="-27.5"
              stroke="#6B4435"
              strokeWidth="1"
              strokeLinecap="round"
            />
          )}

          <CharacterHairAndHeadgear appearance={character.appearance} facing={facing} />

          <g transform="translate(0, -56)">
            <rect
              x="-34"
              y="-12"
              width="68"
              height="20"
              rx="10"
              fill={
                isSelected ? '#00E599' : isDivisionActive ? '#171D1A' : '#0F1512'
              }
              stroke={
                isSelected ? '#002112' : isDivisionActive ? '#00E599' : '#3B4A41'
              }
              strokeWidth={isSelected ? '1.5' : '1'}
            />
            <circle
              cx="-22"
              cy="-2"
              r="2.6"
              fill={
                isSelected
                  ? '#002112'
                  : character.division === 'perenung'
                    ? '#6DFFBA'
                    : '#FF7A7A'
              }
            />
            <text
              x="4"
              y="2"
              textAnchor="middle"
              fill={isSelected ? '#002112' : '#DEE4DE'}
              fontSize="11"
              fontWeight="700"
              fontFamily="'Ubuntu Mono', monospace"
            >
              {character.name}
            </text>
          </g>

          {emoteText && (
            <g key={emoteText} transform="translate(0, -80)" className="animate-emote-pop">
              <rect
                x="-38"
                y="-11"
                width="76"
                height="18"
                rx="6"
                fill="#FFFFFF"
                stroke="#00E599"
                strokeWidth="1.2"
              />
              <text
                x="0"
                y="2"
                textAnchor="middle"
                fill="#002112"
                fontSize="10"
                fontWeight="700"
                fontFamily="'Ubuntu Mono', monospace"
              >
                {emoteText}
              </text>
            </g>
          )}
        </g>
      </g>
    </g>
  );
}

function WalkingFloorNpc({
  spec,
  runtime,
  emoteText,
}: {
  spec: WalkingNpcSpec;
  runtime: WalkerRuntime;
  emoteText: string | null;
}) {
  const dir = runtime.facing === 'right' ? 1 : -1;
  const isWalking = runtime.pauseTicks === 0;
  const legSwing = isWalking ? Math.sin(runtime.phase) * 5 : 0;
  const stepBob = isWalking ? Math.abs(Math.sin(runtime.phase)) * -2.8 : 0;

  return (
    <g transform={`translate(${runtime.x}, ${runtime.y})`} className="pointer-events-none">
      <ellipse cx="0" cy="7" rx="13" ry="6.5" fill="#040806" fillOpacity="0.5" />

      <g transform={`translate(0, ${stepBob})`}>
        <rect x={-5 + legSwing} y="-3" width="4" height="10" rx="1.8" fill="#131916" />
        <rect x={1 - legSwing} y="-3" width="4" height="10" rx="1.8" fill="#131916" />

        <path
          d="M-8.5 -19 C-8.5 -22 8.5 -22 8.5 -19 L9.5 -2 C9.5 0 -9.5 0 -9.5 -2 Z"
          fill={spec.shirt}
          stroke="#3B4A41"
          strokeWidth="1"
        />
        <rect x="-3" y="-15" width="6" height="2" rx="1" fill={spec.accent} />

        <rect
          x="-12"
          y={-18 - legSwing * 0.4}
          width="4"
          height="9.5"
          rx="1.8"
          fill={spec.shirt}
        />
        <rect
          x="8"
          y={-18 + legSwing * 0.4}
          width="4"
          height="9.5"
          rx="1.8"
          fill={spec.shirt}
        />

        {spec.prop === 'slip' && (
          <rect
            x={dir * 10}
            y="-14"
            width="6"
            height="8"
            rx="1"
            fill="#F5FBF5"
            stroke="#00E599"
            strokeWidth="0.8"
            transform={`rotate(${dir * 12} ${dir * 10} -14)`}
          />
        )}
        {spec.prop === 'tablet' && (
          <rect
            x={dir * 9}
            y="-14"
            width="8"
            height="6"
            rx="1"
            fill="#090F0C"
            stroke={spec.accent}
            strokeWidth="1"
          />
        )}
        {spec.prop === 'coffee' && (
          <rect x={dir * 10} y="-13" width="4.5" height="5.5" rx="1" fill="#DEE4DE" />
        )}

        <circle cx="0" cy="-28" r="9.5" fill={spec.skin} stroke="#090F0C" strokeWidth="0.9" />
        <path
          d="M-9.5 -32 C-9.5 -40 9.5 -40 9.5 -32 L9.5 -29 C4 -31 -4 -31 -9.5 -29 Z"
          fill={spec.hair}
        />
        <circle cx={dir > 0 ? 0 : -4} cy="-28" r="1.2" fill="#090F0C" />
        <circle cx={dir > 0 ? 5 : 1} cy="-28" r="1.2" fill="#090F0C" />

        <g transform="translate(0, -45)">
          <rect
            x="-23"
            y="-8"
            width="46"
            height="14"
            rx="7"
            fill="#0F1512"
            fillOpacity="0.92"
            stroke="#3B4A41"
            strokeWidth="0.8"
          />
          <text
            x="0"
            y="2"
            textAnchor="middle"
            fill="#BACBBE"
            fontSize="8.5"
            fontWeight="700"
            fontFamily="'Ubuntu Mono', monospace"
          >
            {spec.name}
          </text>
        </g>

        {emoteText && (
          <g key={emoteText} transform="translate(0, -64)" className="animate-emote-pop">
            <rect
              x="-38"
              y="-10"
              width="76"
              height="16"
              rx="5"
              fill="#FFBD5D"
              stroke="#452B00"
              strokeWidth="1"
            />
            <text
              x="0"
              y="1.5"
              textAnchor="middle"
              fill="#452B00"
              fontSize="8.5"
              fontWeight="700"
              fontFamily="'Ubuntu Mono', monospace"
            >
              {emoteText}
            </text>
          </g>
        )}
      </g>
    </g>
  );
}

export function IsometricOfficeScene({
  activeAgentId,
  activeCharacterId,
  candles,
  livePrice,
  pips,
  onSelectCharacter,
}: IsometricOfficeSceneProps) {
  const [walkers, setWalkers] = useState<Record<string, WalkerRuntime>>(createInitialWalkers);
  const [activeEmotes, setActiveEmotes] = useState<Record<string, ActiveEmote>>({});

  useEffect(() => {
    const interval = window.setInterval(() => {
      setWalkers((prev) => {
        const next: Record<string, WalkerRuntime> = {};
        for (const npc of FLOOR_NPC_SPECS) {
          next[npc.id] = advanceWalker(prev[npc.id], npc.waypoints, npc.speed);
        }
        for (const [agentId, path] of Object.entries(AGENT_PATROL_PATHS)) {
          next[agentId] = advanceWalker(prev[agentId], path, 1.35);
        }
        return next;
      });
    }, 55);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    let counter = 0;
    const interval = window.setInterval(() => {
      counter += 1;
      const pickNpc = Math.random() < 0.55;
      if (pickNpc) {
        const npc = FLOOR_NPC_SPECS[Math.floor(Math.random() * FLOOR_NPC_SPECS.length)];
        const text = npc.callouts[Math.floor(Math.random() * npc.callouts.length)];
        setActiveEmotes((prev) => ({
          ...prev,
          floor: {characterId: npc.id, text, key: counter},
        }));
      } else {
        const candidates = OFFICE_CHARACTERS.filter((c) => c.id !== activeCharacterId);
        const picked = candidates[Math.floor(Math.random() * candidates.length)];
        if (!picked) return;
        const text = picked.emotes[Math.floor(Math.random() * picked.emotes.length)];
        setActiveEmotes((prev) => ({
          ...prev,
          agent: {characterId: picked.id, text, key: counter},
        }));
      }
    }, 1500);

    return () => window.clearInterval(interval);
  }, [activeCharacterId]);

  type RenderEntity =
    | {kind: 'agent'; y: number; character: OfficeCharacter; runtime?: WalkerRuntime}
    | {kind: 'npc'; y: number; spec: WalkingNpcSpec; runtime: WalkerRuntime};

  const renderQueue: RenderEntity[] = [
    ...OFFICE_CHARACTERS.map((character) => {
      const runtime = walkers[character.id];
      return {
        kind: 'agent' as const,
        y: runtime ? runtime.y : character.y,
        character,
        runtime,
      };
    }),
    ...FLOOR_NPC_SPECS.map((spec) => {
      const runtime = walkers[spec.id];
      return {
        kind: 'npc' as const,
        y: runtime.y,
        spec,
        runtime,
      };
    }),
  ].sort((a, b) => a.y - b.y);

  return (
    <svg
      viewBox="0 0 960 720"
      className="w-full aspect-[4/3] block bg-dark-surface-container-lowest select-none"
      role="img"
      aria-label="Kantor virtual Wall Street Noxxy Labs dengan monitor besar chart XAUUSD menempel pada tembok, 13 AI agent bernama, dan NPC yang berjalan aktif"
    >
      <defs>
        <pattern id="iso-floor-grid" width="48" height="28" patternUnits="userSpaceOnUse">
          <path d="M24 0 L48 14 L24 28 L0 14 Z" fill="none" stroke="#1B2621" strokeWidth="1" />
        </pattern>
        <radialGradient id="stage-ambient" cx="50%" cy="40%" r="58%">
          <stop offset="0%" stopColor="#00E599" stopOpacity="0.16" />
          <stop offset="65%" stopColor="#0F1512" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#090F0C" stopOpacity="0" />
        </radialGradient>
        <clipPath id="left-wall-ticker-clip">
          <polygon points="450,115 80,324 80,348 450,139" />
        </clipPath>
      </defs>

      {/* Deep Canvas Backdrop */}
      <rect width="960" height="720" fill="#090F0C" />

      {/* Isometric Room Floor Diamond */}
      <polygon
        points="480,155 915,400 480,665 45,400"
        fill="#0F1613"
        stroke="#2B3932"
        strokeWidth="2"
      />
      <polygon points="480,155 915,400 480,665 45,400" fill="url(#iso-floor-grid)" />
      <polygon points="480,155 915,400 480,665 45,400" fill="url(#stage-ambient)" />

      {/* Division Floor Zones & Trading Pit Highlight */}
      <polygon
        points="480,190 480,635 90,400"
        fill="#00E599"
        fillOpacity={activeAgentId === 'perenung' ? '0.07' : '0.02'}
      />
      <polygon
        points="480,190 870,400 480,635"
        fill="#FF7A7A"
        fillOpacity={activeAgentId === 'pemburu' ? '0.06' : '0.02'}
      />
      <ellipse
        cx="480"
        cy="365"
        rx="125"
        ry="58"
        fill="none"
        stroke="#00E599"
        strokeOpacity="0.18"
        strokeWidth="1.5"
        strokeDasharray="6 6"
      />

      {/* Back Isometric Walls (Left & Right, exact 150px vertical height) */}
      <polygon
        points="480,155 45,400 45,250 480,5"
        fill="#131B17"
        stroke="#2B3932"
        strokeWidth="1.5"
      />
      <polygon
        points="480,155 915,400 915,250 480,5"
        fill="#17201C"
        stroke="#2B3932"
        strokeWidth="1.5"
      />
      {/* Corner Seam Line */}
      <line x1="480" y1="5" x2="480" y2="155" stroke="#3B4A41" strokeWidth="1.5" />

      {/* Wall-Embedded Scrolling Ticker Strip on Left Wall */}
      <g clipPath="url(#left-wall-ticker-clip)">
        <polygon points="450,115 80,324 80,348 450,139" fill="#070D0A" />
        <g transform="matrix(1, -0.563218, 0, 1, 86, 336)">
          <text
            x="0"
            y="0"
            fill="#00E599"
            fontSize="10"
            fontWeight="700"
            fontFamily="'Ubuntu Mono', monospace"
            className="animate-ticker-scroll"
          >
            XAUUSD · --.-- · DXY · --.-- · US10Y · --.-- · SPX · --.-- · MENUNGGU STREAM DATA REAL-TIME · XAUUSD · --.--
          </text>
        </g>
      </g>

      {/* Wall-Integrated Giant XAUUSD Monitor on Right Isometric Wall */}
      <WallStreetMonitor candles={candles} livePrice={livePrice} pips={pips} />

      {/* Fast-Blinking Wall Street Server & Telemetry Racks */}
      <g transform="translate(68, 285)">
        <rect x="0" y="0" width="38" height="92" rx="4" fill="#0B110E" stroke="#3B4A41" strokeWidth="1.5" />
        <circle cx="10" cy="16" r="2.4" fill="#00E599" className="animate-chart-pulse" />
        <circle cx="18" cy="16" r="2.4" fill="#EF4444" className="animate-chart-pulse" />
        <circle cx="26" cy="16" r="2.4" fill="#6DFFBA" />
        <circle cx="10" cy="34" r="2.4" fill="#FFBD5D" className="animate-chart-pulse" />
        <circle cx="18" cy="34" r="2.4" fill="#00E599" />
        <line x1="8" y1="54" x2="30" y2="54" stroke="#25322B" strokeWidth="2" />
        <line x1="8" y1="66" x2="30" y2="66" stroke="#25322B" strokeWidth="2" />
      </g>

      <g transform="translate(854, 285)">
        <rect x="0" y="0" width="38" height="92" rx="4" fill="#0B110E" stroke="#3B4A41" strokeWidth="1.5" />
        <circle cx="10" cy="16" r="2.4" fill="#FF7A7A" className="animate-chart-pulse" />
        <circle cx="18" cy="16" r="2.4" fill="#00E599" />
        <circle cx="26" cy="16" r="2.4" fill="#FFBD5D" className="animate-chart-pulse" />
        <circle cx="10" cy="34" r="2.4" fill="#6DFFBA" className="animate-chart-pulse" />
        <circle cx="18" cy="34" r="2.4" fill="#EF4444" />
        <line x1="8" y1="54" x2="30" y2="54" stroke="#25322B" strokeWidth="2" />
        <line x1="8" y1="66" x2="30" y2="66" stroke="#25322B" strokeWidth="2" />
      </g>

      {/* Scattered Wall Street Paper Order Slips on Floor */}
      <g fill="#DEE4DE" fillOpacity="0.45">
        <rect x="432" y="410" width="7" height="5" transform="rotate(18 432 410)" />
        <rect x="515" y="390" width="7" height="5" transform="rotate(-24 515 390)" />
        <rect x="478" y="488" width="7" height="5" transform="rotate(12 478 488)" />
        <rect x="330" y="525" width="6" height="4.5" transform="rotate(-15 330 525)" />
        <rect x="615" y="480" width="6" height="4.5" transform="rotate(28 615 480)" />
      </g>

      {/* Subtle Wing Labels on Floor */}
      <text
        x="210"
        y="302"
        textAnchor="middle"
        fill="#6DFFBA"
        fillOpacity={activeAgentId === 'perenung' ? '0.72' : '0.32'}
        fontSize="11"
        fontWeight="700"
        fontFamily="'Ubuntu Mono', monospace"
      >
        SAYAP PERENUNG AI (6)
      </text>
      <text
        x="750"
        y="302"
        textAnchor="middle"
        fill="#FF7A7A"
        fillOpacity={activeAgentId === 'pemburu' ? '0.78' : '0.32'}
        fontSize="11"
        fontWeight="700"
        fontFamily="'Ubuntu Mono', monospace"
      >
        SAYAP PEMBURU ZONA (7)
      </text>

      {/* Potted Office Plant */}
      <g transform="translate(480, 632)">
        <ellipse cx="0" cy="6" rx="14" ry="7" fill="#060A08" />
        <rect x="-8" y="-8" width="16" height="12" rx="3" fill="#252B28" stroke="#3B4A41" />
        <path d="M0 -8 C-14 -24 -18 -14 -4 -6" fill="#006C46" />
        <path d="M0 -8 C14 -24 18 -14 4 -6" fill="#00E599" fillOpacity="0.65" />
        <path d="M0 -8 C-4 -28 4 -28 0 -8" fill="#6DFFBA" fillOpacity="0.75" />
      </g>

      {/* Depth-Sorted 13 Named Agents + 6 Walking Floor NPCs */}
      {renderQueue.map((entity) => {
        if (entity.kind === 'agent') {
          const {character, runtime} = entity;
          const agentEmote =
            activeEmotes.agent && activeEmotes.agent.characterId === character.id
              ? activeEmotes.agent.text
              : null;
          return (
            <WorkstationAndCharacter
              key={character.id}
              character={character}
              runtimePos={runtime}
              isSelected={character.id === activeCharacterId}
              isDivisionActive={character.division === activeAgentId}
              emoteText={agentEmote}
              onSelect={() => onSelectCharacter(character)}
            />
          );
        }

        const {spec, runtime} = entity;
        const npcEmote =
          activeEmotes.floor && activeEmotes.floor.characterId === spec.id
            ? activeEmotes.floor.text
            : null;
        return (
          <WalkingFloorNpc
            key={spec.id}
            spec={spec}
            runtime={runtime}
            emoteText={npcEmote}
          />
        );
      })}
    </svg>
  );
}
