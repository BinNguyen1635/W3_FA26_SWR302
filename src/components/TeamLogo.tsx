import type { Team } from '../types/tournament';

interface TeamLogoProps {
  team?: Pick<Team, 'id' | 'tag' | 'name'> | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const PALETTES = [
  ['#06b6d4', '#2563eb'], // cyan -> blue
  ['#f43f5e', '#9333ea'], // rose -> purple
  ['#10b981', '#0284c7'], // emerald -> sky
  ['#f59e0b', '#ea580c'], // amber -> orange
  ['#8b5cf6', '#ec4899'], // violet -> pink
  ['#3b82f6', '#1d4ed8'], // blue -> indigo
  ['#14b8a6', '#0f766e'], // teal
  ['#eab308', '#ca8a04'], // gold
];

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

const SIZE_CLS: Record<NonNullable<TeamLogoProps['size']>, string> = {
  xs: 'h-5 w-5 text-[8px]',
  sm: 'h-6 w-6 text-[9px]',
  md: 'h-8 w-8 text-[10px]',
  lg: 'h-11 w-11 text-xs',
};

export function TeamLogo({ team, size = 'sm' }: TeamLogoProps) {
  if (!team) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-md border border-white/10 bg-slate-800/80 font-mono font-bold text-slate-500 ${SIZE_CLS[size]}`}
      >
        ?
      </span>
    );
  }

  const idx = hashString(team.id || team.tag) % PALETTES.length;
  const [c1, c2] = PALETTES[idx];
  const label = team.tag.slice(0, 3).toUpperCase();

  return (
    <span
      title={team.name}
      style={{
        background: `linear-gradient(135deg, ${c1}, ${c2})`,
      }}
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-white/25 font-mono font-extrabold tracking-tighter text-white shadow-sm ${SIZE_CLS[size]}`}
    >
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/20 to-transparent" />
      <span className="relative drop-shadow">{label}</span>
    </span>
  );
}

