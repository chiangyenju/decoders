// iOS screen mockups — one theme at a time, several key screens
// Uses IOSDevice frame with our themed content inside

const ScreenHome = ({ t, dark }) => (
  <div style={{ background: t.bg, minHeight: '100%', padding: '70px 28px 0', boxSizing: 'border-box' }}>
    <div style={{ fontFamily: TYPE.mono, fontSize: 10, color: t.inkMute, letterSpacing: 2, textTransform: 'uppercase' }}>
      Decoders
    </div>
    <div style={{ fontFamily: TYPE.display, fontSize: 52, fontWeight: 400, color: t.ink, lineHeight: 1.0, marginTop: 18, letterSpacing: -1 }}>
      Two games.<br/><span style={{ fontStyle: 'italic', color: t.inkSoft }}>One deck.</span>
    </div>

    <div style={{ marginTop: 56, display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Game card — Grid */}
      <div style={{ background: t.surface, border: `1px solid ${t.hair}`, borderRadius: 20, padding: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
          <div>
            <div style={{ fontFamily: TYPE.display, fontSize: 28, color: t.ink, letterSpacing: -0.4 }}>Grid</div>
            <div style={{ fontFamily: TYPE.ui, fontSize: 13, color: t.inkSoft, marginTop: 2 }}>Hint a word. Find your agents.</div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {PRIMITIVES.circle(10, t.teamA)}
            {PRIMITIVES.square(10, t.teamB)}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4 }}>
          {['teamA','','','teamB','','','teamA','assassin','','teamB','teamA','','teamB','','teamA'].map((s, i) => (
            <div key={i} style={{
              aspectRatio: '1.4', borderRadius: 3,
              background: s === 'teamA' ? t.teamA : s === 'teamB' ? t.teamB : s === 'assassin' ? t.ink : t.surfaceAlt,
            }} />
          ))}
        </div>
      </div>

      {/* Game card — Code */}
      <div style={{ background: t.surface, border: `1px solid ${t.hair}`, borderRadius: 20, padding: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <div style={{ fontFamily: TYPE.display, fontSize: 28, color: t.ink, letterSpacing: -0.4 }}>Code</div>
            <div style={{ fontFamily: TYPE.ui, fontSize: 13, color: t.inkSoft, marginTop: 2 }}>Encrypt numbers. Out-decipher the other team.</div>
          </div>
          {PRIMITIVES.diamond(16, t.ink, false)}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <CodeDigit digit="4" t={t} active dark={dark} />
          <CodeDigit digit="2" t={t} active dark={dark} />
          <CodeDigit digit="1" t={t} active dark={dark} />
          <div style={{ flex: 1 }} />
          <div style={{ fontFamily: TYPE.mono, fontSize: 10, color: t.inkMute, letterSpacing: 1, textTransform: 'uppercase' }}>3 digits<br/>1–4</div>
        </div>
      </div>
    </div>

    <div style={{ position: 'absolute', bottom: 60, left: 28, right: 28, display: 'flex', gap: 10 }}>
      <Pill t={t} dark={dark} variant="primary" style={{ flex: 1, justifyContent: 'center' }}>
        {PRIMITIVES.triangle(10, t.bg)} Create room
      </Pill>
      <Pill t={t} dark={dark} variant="secondary">Join</Pill>
    </div>
  </div>
);

const ScreenLobby = ({ t, dark }) => (
  <div style={{ background: t.bg, minHeight: '100%', padding: '68px 24px 0', boxSizing: 'border-box' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ fontFamily: TYPE.mono, fontSize: 10, color: t.inkMute, letterSpacing: 2, textTransform: 'uppercase' }}>
        Room
      </div>
      <div style={{ fontFamily: TYPE.mono, fontSize: 13, color: t.ink, letterSpacing: 2 }}>KITE · 4208</div>
    </div>
    <div style={{ fontFamily: TYPE.display, fontSize: 40, color: t.ink, lineHeight: 1, marginTop: 12, letterSpacing: -0.6 }}>
      Waiting for <span style={{ fontStyle: 'italic', color: t.inkSoft }}>two more.</span>
    </div>

    <div style={{ marginTop: 36, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
      {/* Team A */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          {PRIMITIVES.circle(12, t.teamA)}
          <span style={{ fontFamily: TYPE.mono, fontSize: 10, color: t.inkMute, textTransform: 'uppercase', letterSpacing: 1.5 }}>Team A</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[['Mira', true], ['Jun', false], ['—', null]].map(([n, ready], i) => (
            <div key={i} style={{
              padding: '12px 14px', borderRadius: 12, background: t.surface,
              border: `1px solid ${t.hair}`, display: 'flex', alignItems: 'center', gap: 10,
              opacity: n === '—' ? 0.4 : 1,
            }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: ready ? t.teamB : ready === false ? t.inkMute : 'transparent', border: ready === null ? `1px dashed ${t.inkMute}` : 'none' }} />
              <div style={{ fontFamily: TYPE.ui, fontSize: 14, color: t.ink }}>{n}</div>
            </div>
          ))}
        </div>
      </div>
      {/* Team B */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          {PRIMITIVES.square(12, t.teamB)}
          <span style={{ fontFamily: TYPE.mono, fontSize: 10, color: t.inkMute, textTransform: 'uppercase', letterSpacing: 1.5 }}>Team B</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[['Ash', true], ['Remy', true], ['—', null]].map(([n, ready], i) => (
            <div key={i} style={{
              padding: '12px 14px', borderRadius: 12, background: t.surface,
              border: `1px solid ${t.hair}`, display: 'flex', alignItems: 'center', gap: 10,
              opacity: n === '—' ? 0.4 : 1,
            }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: ready ? t.teamB : ready === false ? t.inkMute : 'transparent', border: ready === null ? `1px dashed ${t.inkMute}` : 'none' }} />
              <div style={{ fontFamily: TYPE.ui, fontSize: 14, color: t.ink }}>{n}</div>
            </div>
          ))}
        </div>
      </div>
    </div>

    <div style={{ marginTop: 32, padding: 18, borderRadius: 14, background: t.surface, border: `1px solid ${t.hair}` }}>
      <div style={{ fontFamily: TYPE.mono, fontSize: 9, color: t.inkMute, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Game</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: TYPE.display, fontSize: 22, color: t.ink }}>Grid · Standard</div>
        {PRIMITIVES.line(14, t.inkMute)}
      </div>
    </div>

    <div style={{ position: 'absolute', bottom: 60, left: 24, right: 24 }}>
      <Pill t={t} dark={dark} variant="primary" style={{ width: '100%', justifyContent: 'center' }}>
        Ready {PRIMITIVES.circle(8, t.bg)}
      </Pill>
    </div>
  </div>
);

const ScreenGrid = ({ t, dark }) => {
  const tiles = [
    { w: 'RIVER', s: '' },
    { w: 'COMPASS', s: 'teamA' },
    { w: 'LANTERN', s: '' },
    { w: 'CROWN', s: 'teamB' },
    { w: 'ECHO', s: '' },
    { w: 'MOON', s: 'teamA' },
    { w: 'STONE', s: '' },
    { w: 'NEEDLE', s: 'bystander' },
    { w: 'FOX', s: '' },
    { w: 'TIDE', s: 'teamB' },
    { w: 'KITE', s: 'teamA' },
    { w: 'WOLF', s: '' },
    { w: 'NORTH', s: '' },
    { w: 'EMBER', s: '' },
    { w: 'GHOST', s: 'assassin' },
    { w: 'BRIDGE', s: '' },
    { w: 'CINDER', s: 'teamB' },
    { w: 'GLASS', s: '' },
    { w: 'QUILL', s: 'teamA' },
    { w: 'ANCHOR', s: '' },
    { w: 'ORBIT', s: '' },
    { w: 'MARBLE', s: 'teamB' },
    { w: 'SHADOW', s: '' },
    { w: 'CLOCK', s: '' },
    { w: 'PEARL', s: 'teamA' },
  ];
  return (
    <div style={{ background: t.bg, minHeight: '100%', padding: '60px 14px 0', boxSizing: 'border-box' }}>
      {/* turn strip */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 10px', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {PRIMITIVES.circle(12, t.teamA)}
          <div style={{ fontFamily: TYPE.mono, fontSize: 11, color: t.ink, letterSpacing: 1, textTransform: 'uppercase' }}>Mira's turn</div>
        </div>
        <div style={{ fontFamily: TYPE.mono, fontSize: 11, color: t.inkMute, letterSpacing: 1 }}>00:42</div>
      </div>

      {/* clue */}
      <div style={{
        padding: '18px 20px', borderRadius: 16,
        background: t.surface, border: `1px solid ${t.hair}`,
        marginBottom: 14, display: 'flex', alignItems: 'center', gap: 14,
      }}>
        <div style={{ width: 32, height: 32, borderRadius: '50%', background: t.teamA, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TYPE.mono, fontWeight: 600, color: dark ? '#0E0B09' : '#fff', fontSize: 14 }}>3</div>
        <div>
          <div style={{ fontFamily: TYPE.display, fontSize: 26, color: t.ink, lineHeight: 1, fontStyle: 'italic' }}>Voyage</div>
          <div style={{ fontFamily: TYPE.mono, fontSize: 9, color: t.inkMute, textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>Clue · pick 3</div>
        </div>
      </div>

      {/* grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
        {tiles.map((tile, i) => (
          <WordTile key={i} word={tile.w} state={tile.s} t={t} dark={dark} size="sm" />
        ))}
      </div>

      {/* team strip */}
      <div style={{ marginTop: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {PRIMITIVES.circle(10, t.teamA)}
          <span style={{ fontFamily: TYPE.mono, fontSize: 11, color: t.ink }}>5 left</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontFamily: TYPE.mono, fontSize: 11, color: t.inkSoft }}>4 left</span>
          {PRIMITIVES.square(10, t.teamB)}
        </div>
      </div>
    </div>
  );
};

const ScreenCode = ({ t, dark }) => (
  <div style={{ background: t.bg, minHeight: '100%', padding: '68px 28px 0', boxSizing: 'border-box' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ fontFamily: TYPE.mono, fontSize: 10, color: t.inkMute, letterSpacing: 2, textTransform: 'uppercase' }}>
        Encryptor · Round 3
      </div>
      {PRIMITIVES.diamond(14, t.ink, false)}
    </div>

    <div style={{ fontFamily: TYPE.display, fontSize: 40, color: t.ink, lineHeight: 1.0, marginTop: 18, letterSpacing: -0.6 }}>
      Your secret<br/><span style={{ fontStyle: 'italic', color: t.inkSoft }}>sequence.</span>
    </div>

    <div style={{ display: 'flex', gap: 14, marginTop: 36, justifyContent: 'center' }}>
      <CodeDigit digit="4" t={t} active dark={dark} />
      <CodeDigit digit="2" t={t} active dark={dark} />
      <CodeDigit digit="1" t={t} active dark={dark} />
    </div>

    <div style={{ marginTop: 42, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ fontFamily: TYPE.mono, fontSize: 10, color: t.inkMute, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 4 }}>Your team's words</div>
      {[
        { n: 1, w: 'GLACIER' },
        { n: 2, w: 'LANTERN' },
        { n: 3, w: 'ORCHARD' },
        { n: 4, w: 'SIGNAL' },
      ].map(({ n, w }) => (
        <div key={n} style={{
          display: 'flex', alignItems: 'center', gap: 16,
          padding: '14px 18px', borderRadius: 12, background: t.surface, border: `1px solid ${t.hair}`,
        }}>
          <div style={{ fontFamily: TYPE.display, fontSize: 22, color: t.teamA, fontStyle: 'italic', width: 18 }}>{n}</div>
          <div style={{ fontFamily: TYPE.ui, fontSize: 16, color: t.ink, letterSpacing: 0.5, flex: 1 }}>{w}</div>
          <input placeholder="hint…" style={{
            background: 'transparent', border: 'none', outline: 'none',
            fontFamily: TYPE.ui, fontSize: 14, color: t.ink, textAlign: 'right',
            width: 100,
          }} />
        </div>
      ))}
    </div>

    <div style={{ position: 'absolute', bottom: 60, left: 28, right: 28 }}>
      <Pill t={t} dark={dark} variant="primary" style={{ width: '100%', justifyContent: 'center' }}>
        Send to team {PRIMITIVES.triangle(10, t.bg)}
      </Pill>
    </div>
  </div>
);

const ScreenReveal = ({ t, dark }) => (
  <div style={{ background: t.bg, minHeight: '100%', padding: '90px 28px 0', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
    <div style={{ fontFamily: TYPE.mono, fontSize: 10, color: t.inkMute, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 36 }}>
      For your eyes
    </div>

    <div style={{
      width: 200, height: 200, borderRadius: '50%',
      border: `1px solid ${t.hair}`, background: t.surface,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative',
      boxShadow: dark ? `0 0 60px ${t.teamA}33` : 'none',
    }}>
      <div style={{
        position: 'absolute', inset: 18, borderRadius: '50%',
        border: `1px dashed ${t.inkMute}`,
      }} />
      {PRIMITIVES.circle(48, t.teamA)}
    </div>

    <div style={{ fontFamily: TYPE.display, fontSize: 42, color: t.ink, marginTop: 40, letterSpacing: -0.6 }}>
      You're <span style={{ fontStyle: 'italic', color: t.teamA }}>Team A.</span>
    </div>
    <div style={{ fontFamily: TYPE.ui, fontSize: 15, color: t.inkSoft, marginTop: 8, textAlign: 'center', maxWidth: 260, lineHeight: 1.4 }}>
      You're the encryptor this round. Four words, only you can see them.
    </div>

    <div style={{ marginTop: 36, display: 'flex', gap: 18, alignItems: 'center' }}>
      {PRIMITIVES.circle(10, t.inkMute, false)}
      {PRIMITIVES.circle(10, t.ink)}
      {PRIMITIVES.circle(10, t.inkMute, false)}
      {PRIMITIVES.circle(10, t.inkMute, false)}
    </div>

    <div style={{ position: 'absolute', bottom: 60, left: 28, right: 28 }}>
      <Pill t={t} dark={dark} variant="primary" style={{ width: '100%', justifyContent: 'center' }}>
        Hold to reveal words
      </Pill>
    </div>
  </div>
);

Object.assign(window, { ScreenHome, ScreenLobby, ScreenGrid, ScreenCode, ScreenReveal });
