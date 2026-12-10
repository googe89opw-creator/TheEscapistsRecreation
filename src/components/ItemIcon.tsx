import { ITEMS } from '../data/items';
import { ItemDef } from '../types/game';

export function ItemIcon({
  itemId,
  size = 24,
  customItems,
}: {
  itemId: string;
  size?: number;
  customItems?: ItemDef[];
}) {
  const def = customItems?.find((i) => i.id === itemId) ?? ITEMS[itemId];
  if (!def) return null;
  const c = def.color;
  const ac = def.accentColor ?? '#ffffff';

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0 drop-shadow-sm">
      {def.iconType === 'spoon' && (
        <g>
          <ellipse cx="16" cy="7" rx="4" ry="5" fill={c} stroke="#0f172a" strokeWidth="1.5" />
          <path d="M13 11L6 20" stroke={c} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'shovel' && (
        <g>
          <path d="M14 4L20 10L16 14L10 8Z" fill={c} stroke="#0f172a" strokeWidth="1.5" />
          <path d="M12 12L5 19" stroke={ac} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'pickaxe' && (
        <g>
          <path d="M6 7C10 4 16 5 19 10" stroke={c} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M13 8L5 20" stroke={ac} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'crowbar' && (
        <path d="M17 4C19 4 20 6 18 8L7 19L5 17L15 7" stroke={c} strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
      {def.iconType === 'cutter' && (
        <g>
          <path d="M7 5L14 13M17 5L10 13" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M10 13L7 20M14 13L17 20" stroke={c} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'baton' && (
        <g>
          <path d="M6 18L18 6" stroke={c} strokeWidth="4" strokeLinecap="round" />
          <path d="M15 9L19 5" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'bone_blade' && (
        <g>
          <path d="M5 19L19 5" stroke={c} strokeWidth="4" strokeLinecap="round" />
          <circle cx="6" cy="18" r="2.5" fill={ac} />
          <path d="M15 5L19 5L19 9" stroke={ac} strokeWidth="2" fill="none" />
        </g>
      )}
      {def.iconType === 'key' && (
        <g>
          <circle cx="8" cy="15" r="4" fill="none" stroke={c} strokeWidth="2.5" />
          <path d="M11 12L19 4M16 7L19 10" stroke={c} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'keycard' && (
        <g>
          <rect x="3" y="6" width="18" height="12" rx="2" fill={c} stroke="#0f172a" strokeWidth="1.5" />
          <rect x="3" y="9" width="18" height="3" fill="#0f172a" />
          <rect x="6" y="14" width="5" height="2" fill="#ffffff" />
        </g>
      )}
      {def.iconType === 'tape' && (
        <g>
          <circle cx="12" cy="12" r="7" fill={c} stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="3" fill="#0f172a" />
        </g>
      )}
      {def.iconType === 'timber' && (
        <rect x="4" y="8" width="16" height="8" rx="1" fill={c} stroke="#0f172a" strokeWidth="1.5" />
      )}
      {def.iconType === 'metal' && (
        <polygon points="5,6 19,5 20,18 4,19" fill={c} stroke="#0f172a" strokeWidth="1.5" />
      )}
      {def.iconType === 'file' && (
        <path d="M5 19L19 5" stroke={c} strokeWidth="4" strokeDasharray="2 1" />
      )}
      {def.iconType === 'soap' && (
        <rect x="5" y="7" width="14" height="10" rx="4" fill={c} stroke="#0f172a" strokeWidth="1.5" />
      )}
      {def.iconType === 'sock' && (
        <path d="M9 4H14V14L18 18C18 20 15 21 12 20L8 15V4Z" fill={c} stroke="#0f172a" strokeWidth="1.5" />
      )}
      {def.iconType === 'food' && (
        <g>
          <rect x="3" y="6" width="18" height="12" rx="2" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.5" />
          <rect x="5" y="8" width="6" height="8" fill={c} />
          <rect x="13" y="8" width="6" height="4" fill="#22c55e" />
        </g>
      )}
      {def.iconType === 'medkit' && (
        <g>
          <rect x="4" y="6" width="16" height="13" rx="2" fill={ac} stroke="#0f172a" strokeWidth="1.5" />
          <path d="M12 9V16M8.5 12.5H15.5" stroke={c} strokeWidth="3" />
        </g>
      )}
      {def.iconType === 'ketchup' && (
        <g>
          <rect x="8" y="7" width="8" height="13" rx="2" fill={c} stroke="#0f172a" strokeWidth="1.5" />
          <path d="M10 7L12 3L14 7Z" fill="#facc15" />
        </g>
      )}
      {def.iconType === 'energy' && (
        <g>
          <rect x="7" y="5" width="10" height="14" rx="2" fill={c} stroke="#0f172a" strokeWidth="1.5" />
          <path d="M13 8L10 12H13L11 16" stroke="#facc15" strokeWidth="2" fill="none" />
        </g>
      )}
      {def.iconType === 'outfit' && (
        <path d="M6 6L10 4H14L18 6L20 11L17 12V20H7V12L4 11Z" fill={c} stroke="#0f172a" strokeWidth="1.5" />
      )}
      {def.iconType === 'bone' && (
        <g>
          <path d="M7 17L17 7" stroke={c} strokeWidth="4" strokeLinecap="round" />
          <circle cx="6" cy="16" r="2.2" fill={c} />
          <circle cx="8" cy="18" r="2.2" fill={c} />
          <circle cx="16" cy="6" r="2.2" fill={c} />
          <circle cx="18" cy="8" r="2.2" fill={c} />
        </g>
      )}
      {def.iconType === 'soul' && (
        <path
          d="M12 20L5 13C3 10 4 6 8 6C10 6 11.5 7.5 12 9C12.5 7.5 14 6 16 6C20 6 21 10 19 13L12 20Z"
          fill={c}
          stroke="#ffffff"
          strokeWidth="1.5"
        />
      )}
      {def.iconType === 'lockpick' && (
        <g>
          <path d="M5 19L15 9L18 6L20 8L17 11" stroke={c} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M14 10L17 13" stroke={ac} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'note' && (
        <g>
          <rect x="5" y="4" width="14" height="16" rx="1" fill="#fef3c7" stroke="#78350f" strokeWidth="1.5" />
          <path d="M8 9H16M8 12H16M8 15H13" stroke="#92400e" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'smoke_bomb' && (
        <g>
          <circle cx="12" cy="14" r="6" fill={c} stroke="#0f172a" strokeWidth="1.5" />
          <path d="M12 8V4M12 4L15 3" stroke={ac} strokeWidth="2" strokeLinecap="round" />
          <circle cx="10" cy="12" r="1.5" fill="#ffffff" />
        </g>
      )}
      {def.iconType === 'emp' && (
        <g>
          <rect x="5" y="6" width="14" height="12" rx="2" fill={c} stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="3.5" fill={ac} />
          <path d="M3 10V14M21 10V14" stroke="#facc15" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'shield' && (
        <g>
          <path d="M5 5H19V12C19 16.5 12 20 12 20C12 20 5 16.5 5 12V5Z" fill={c} stroke="#0f172a" strokeWidth="1.5" />
          <path d="M12 8V16M8.5 12H15.5" stroke={ac} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'taser' && (
        <g>
          <path d="M6 16L13 9L17 13L10 20Z" fill={c} stroke="#0f172a" strokeWidth="1.5" />
          <path d="M15 7L19 3M17 11L21 8" stroke={ac} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'wire_coil' && (
        <g>
          <circle cx="12" cy="12" r="6" fill="none" stroke={c} strokeWidth="3" />
          <circle cx="12" cy="12" r="3" fill="none" stroke="#facc15" strokeWidth="1.5" />
          <path d="M16 17L20 20" stroke={c} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'battery' && (
        <g>
          <rect x="7" y="6" width="10" height="14" rx="1.5" fill={c} stroke="#0f172a" strokeWidth="1.5" />
          <rect x="9.5" y="3.5" width="5" height="2.5" fill={ac} />
          <path d="M13 9L10 13H13L11 17" stroke={ac} strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'charcoal' && (
        <g>
          <path d="M5 18L9 10L15 9L19 18Z" fill={c} stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="12" cy="13" r="1.5" fill={ac} />
          <circle cx="15" cy="15" r="1.2" fill={ac} />
        </g>
      )}
      {def.iconType === 'adrenaline' && (
        <g>
          <path d="M6 18L16 8" stroke={c} strokeWidth="4" strokeLinecap="round" />
          <path d="M15 9L19 5M4 20L7 17" stroke={ac} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'knuckles' && (
        <g>
          <rect x="4" y="8" width="16" height="8" rx="4" fill="none" stroke={c} strokeWidth="3" />
          <circle cx="8" cy="12" r="1.5" fill={ac} />
          <circle cx="12" cy="12" r="1.5" fill={ac} />
          <circle cx="16" cy="12" r="1.5" fill={ac} />
        </g>
      )}
      {def.iconType === 'grapple' && (
        <g>
          <path d="M6 18L16 8" stroke={c} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M12 6L18 6L18 12" stroke={ac} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M11 8L16 13" stroke={ac} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'flashbang' && (
        <g>
          <rect x="7" y="7" width="10" height="12" rx="2" fill={c} stroke="#0f172a" strokeWidth="1.5" />
          <path d="M10 4H14V7H10Z" fill="#94a3b8" />
          <path d="M12 9L9 13H12L10 17L15 12H12Z" fill={ac} />
        </g>
      )}
      {def.iconType === 'master_key' && (
        <g>
          <circle cx="8" cy="15" r="4" fill="none" stroke={c} strokeWidth="2.5" />
          <path d="M11 12L19 4M15 8L18 11M17 6L20 9" stroke={ac} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {def.iconType === 'heavy_vest' && (
        <g>
          <path d="M6 6L10 4H14L18 6L20 11L17 12V20H7V12L4 11Z" fill={c} stroke="#0f172a" strokeWidth="1.5" />
          <rect x="8" y="9" width="8" height="7" rx="1" fill={ac} />
        </g>
      )}
      {def.iconType === 'tesla_rod' && (
        <g>
          <path d="M5 19L17 7" stroke={c} strokeWidth="4" strokeLinecap="round" />
          <path d="M14 6L19 3L17 8L21 9" stroke={ac} strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
