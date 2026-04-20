// Shared UI components, themed via prop `t` (THEMES.paper or THEMES.cinema)

const SwatchChip = ({ color, label, sub, t }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    <div style={{
      width: '100%', aspectRatio: '1.6', borderRadius: 10,
      background: color, border: `1px solid ${t.hair}`,
    }} />
    <div style={{ fontFamily: TYPE.ui, fontSize: 11, color: t.ink, letterSpacing: -0.1 }}>{label}</div>
    <div style={{ fontFamily: TYPE.mono, fontSize: 10, color: t.inkMute, marginTop: -6, textTransform: 'uppercase' }}>{sub}</div>
  </div>
);

const TypeSample = ({ family, size, weight, label, sample, t, italic }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 18, borderBottom: `1px solid ${t.hair}` }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
      <span style={{ fontFamily: TYPE.mono, fontSize: 10, color: t.inkMute, textTransform: 'uppercase', letterSpacing: 0.4 }}>{label}</span>
      <span style={{ fontFamily: TYPE.mono, fontSize: 10, color: t.inkMute }}>{size}/{weight}</span>
    </div>
    <div style={{
      fontFamily: family, fontSize: size, fontWeight: weight,
      color: t.ink, lineHeight: 1.1, letterSpacing: size > 40 ? -0.5 : -0.2,
      fontStyle: italic ? 'italic' : 'normal',
    }}>{sample}</div>
  </div>
);

// Word tile — the atomic unit of Codenames-style grid
const WordTile = ({ word, state = 'unrevealed', team, t, dark = false, size = 'md' }) => {
  const isSm = size === 'sm';
  const base = {
    aspectRatio: isSm ? '1.4' : '1.5',
    borderRadius: isSm ? 6 : 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: TYPE.ui, fontSize: isSm ? 9 : 13, fontWeight: 500,
    letterSpacing: 0.3, textTransform: 'uppercase',
    position: 'relative', overflow: 'hidden',
    transition: 'all 0.2s',
  };
  let bg = t.surface, color = t.ink, border = `1px solid ${t.hair}`, marker = null;
  const tileInk = '#15121B';
  if (state === 'teamA') { bg = t.teamA; color = tileInk; border = 'none'; }
  if (state === 'teamB') { bg = t.teamB; color = tileInk; border = 'none'; }
  if (state === 'bystander') { bg = t.bystander; color = t.inkSoft; border = 'none'; }
  if (state === 'assassin') { bg = t.assassin || '#050307'; color = t.inkSoft; border = `1px solid ${t.hairStrong || t.hair}`; }
  // Add subtle marker for accessibility (shape, not just color)
  if (state === 'teamA') marker = <div style={{ position: 'absolute', top: 6, left: 6 }}>{PRIMITIVES.circle(8, tileInk)}</div>;
  if (state === 'teamB') marker = <div style={{ position: 'absolute', top: 6, left: 6 }}>{PRIMITIVES.square(8, tileInk)}</div>;
  if (state === 'assassin') marker = <div style={{ position: 'absolute', top: 6, left: 6 }}>{PRIMITIVES.cross(8, t.inkSoft)}</div>;
  if (state === 'bystander') marker = <div style={{ position: 'absolute', top: 6, left: 6 }}>{PRIMITIVES.line(8, t.inkSoft)}</div>;
  return (
    <div style={{ ...base, background: bg, color, border }}>
      {marker}
      <span>{word}</span>
    </div>
  );
};

// Pill button
const Pill = ({ children, variant = 'primary', t, dark = false, onClick, style = {} }) => {
  const styles = {
    primary: { bg: t.ink, color: t.bg, border: 'none' },
    secondary: { bg: 'transparent', color: t.ink, border: `1px solid ${t.hair}` },
    ghost: { bg: t.surface, color: t.ink, border: `1px solid ${t.hair}` },
  }[variant];
  return (
    <button onClick={onClick} style={{
      height: 48, padding: '0 24px', borderRadius: 999,
      background: styles.bg, color: styles.color, border: styles.border,
      fontFamily: TYPE.ui, fontSize: 14, fontWeight: 500, letterSpacing: -0.1,
      cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 10,
      ...style,
    }}>{children}</button>
  );
};

// Team badge — non-text identifier
const TeamBadge = ({ team, t, size = 24 }) => {
  const color = team === 'A' ? t.teamA : t.teamB;
  return (
    <div style={{
      width: size, height: size, borderRadius: team === 'A' ? '50%' : 4,
      background: color, display: 'inline-block', flexShrink: 0,
    }} />
  );
};

// Player chip
const PlayerChip = ({ name, team, role, t, dark }) => (
  <div style={{
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '10px 14px', borderRadius: 12,
    background: t.surface, border: `1px solid ${t.hair}`,
  }}>
    <TeamBadge team={team} t={t} size={22} />
    <div style={{ flex: 1, fontFamily: TYPE.ui, fontSize: 14, color: t.ink, fontWeight: 500 }}>{name}</div>
    {role && (
      <div style={{ fontFamily: TYPE.mono, fontSize: 9, color: t.inkMute, textTransform: 'uppercase', letterSpacing: 0.5 }}>{role}</div>
    )}
  </div>
);

// Code digit box (Decrypto)
const CodeDigit = ({ digit, t, active = false, revealed = false, dark }) => (
  <div style={{
    width: 56, height: 72, borderRadius: 8,
    background: revealed ? t.teamA : active ? t.surface : 'transparent',
    border: `1.5px solid ${active ? t.inkSoft : t.hair}`,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: TYPE.display, fontSize: 36, fontWeight: 400,
    color: revealed ? '#15121B' : active ? t.ink : t.inkMute,
    fontStyle: 'italic',
  }}>{digit ?? '—'}</div>
);

// Section heading
const SectionLabel = ({ children, t, num }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
    {num && (
      <span style={{ fontFamily: TYPE.mono, fontSize: 10, color: t.inkMute, letterSpacing: 1 }}>
        {String(num).padStart(2, '0')}
      </span>
    )}
    <span style={{ fontFamily: TYPE.mono, fontSize: 11, color: t.ink, textTransform: 'uppercase', letterSpacing: 1 }}>
      {children}
    </span>
    <div style={{ flex: 1, height: 1, background: t.hair }} />
  </div>
);

Object.assign(window, {
  SwatchChip, TypeSample, WordTile, Pill, TeamBadge, PlayerChip, CodeDigit, SectionLabel,
});
