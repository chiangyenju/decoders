// Design system documentation card for one theme

const ThemeSheet = ({ theme }) => {
  const t = theme;
  const dark = t.name === 'Cinema';

  return (
    <div style={{
      background: t.bg, color: t.ink, padding: 48,
      fontFamily: TYPE.ui, minHeight: '100%',
      backgroundImage: dark ? 'radial-gradient(ellipse at top, rgba(232,168,74,0.04), transparent 60%)' : 'none',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 64 }}>
        <div>
          <div style={{ fontFamily: TYPE.mono, fontSize: 10, color: t.inkMute, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 14 }}>
            Decoders · Design System · v0.1
          </div>
          <div style={{ fontFamily: TYPE.display, fontSize: 72, fontWeight: 400, letterSpacing: -1, lineHeight: 0.95, color: t.ink }}>
            {t.name}<span style={{ fontStyle: 'italic', color: t.inkSoft }}>.</span>
          </div>
          <div style={{ fontFamily: TYPE.ui, fontSize: 14, color: t.inkSoft, marginTop: 14, letterSpacing: -0.1 }}>
            {t.tag}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {PRIMITIVES.circle(12, t.teamA)}
          {PRIMITIVES.square(12, t.teamB)}
          {PRIMITIVES.triangle(12, t.signal)}
          {PRIMITIVES.line(12, t.inkMute)}
        </div>
      </div>

      {/* Color */}
      <SectionLabel num={1} t={t}>Color</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16, marginBottom: 28 }}>
        <SwatchChip color={t.bg} label="Background" sub={t.bg} t={t} />
        <SwatchChip color={t.surface} label="Surface" sub={t.surface} t={t} />
        <SwatchChip color={t.surfaceAlt} label="Surface Alt" sub={t.surfaceAlt} t={t} />
        <SwatchChip color={t.ink} label="Ink" sub={t.ink} t={t} />
        <SwatchChip color={t.inkSoft} label="Ink Soft" sub={t.inkSoft} t={t} />
        <SwatchChip color={t.inkMute} label="Ink Mute" sub={t.inkMute} t={t} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16, marginBottom: 56 }}>
        <SwatchChip color={t.teamA} label="Team A · Circle" sub={t.teamA} t={t} />
        <SwatchChip color={t.teamB} label="Team B · Square" sub={t.teamB} t={t} />
        <SwatchChip color={t.signal} label="Signal · Triangle" sub={t.signal} t={t} />
        <SwatchChip color={t.bystander} label="Bystander" sub={t.bystander} t={t} />
        <SwatchChip color={t.neutral} label="Neutral" sub={t.neutral} t={t} />
        <div />
      </div>

      {/* Typography */}
      <SectionLabel num={2} t={t}>Typography</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginBottom: 56 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <TypeSample family={TYPE.display} size={64} weight={400} label="Display · Instrument Serif" sample="Decode the signal." t={t} italic />
          <TypeSample family={TYPE.display} size={32} weight={400} label="Display Small" sample="Round 3 of 8" t={t} />
          <TypeSample family={TYPE.ui} size={22} weight={500} label="Title · Geist Medium" sample="Give your team a clue" t={t} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <TypeSample family={TYPE.ui} size={15} weight={400} label="Body · Geist Regular" sample="Your encryptor is choosing three words that hint at a secret code." t={t} />
          <TypeSample family={TYPE.mono} size={13} weight={400} label="Mono · JetBrains" sample="4 · 2 · 1   ROUND 03" t={t} />
          <TypeSample family={TYPE.mono} size={10} weight={400} label="Caption · Mono Upper" sample="ENCRYPTOR · TURN 2 · 00:42" t={t} />
        </div>
      </div>

      {/* Shapes */}
      <SectionLabel num={3} t={t}>Shape language</SectionLabel>
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16, marginBottom: 56,
      }}>
        {[
          { name: 'Circle', meaning: 'Team A · Open · Decode', el: PRIMITIVES.circle(28, t.teamA) },
          { name: 'Square', meaning: 'Team B · Word · Tile', el: PRIMITIVES.square(28, t.teamB) },
          { name: 'Triangle', meaning: 'Signal · Guess · Warn', el: PRIMITIVES.triangle(28, t.signal) },
          { name: 'Diamond', meaning: 'Code · Encrypted', el: PRIMITIVES.diamond(28, t.ink) },
          { name: 'Line', meaning: 'Divider · Neutral', el: PRIMITIVES.line(28, t.inkMute) },
          { name: 'Ring', meaning: 'Focus · Target', el: PRIMITIVES.ring(28, t.ink) },
        ].map(({ name, meaning, el }) => (
          <div key={name} style={{
            background: t.surface, border: `1px solid ${t.hair}`,
            borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start',
          }}>
            <div>{el}</div>
            <div>
              <div style={{ fontFamily: TYPE.ui, fontSize: 12, fontWeight: 500, color: t.ink }}>{name}</div>
              <div style={{ fontFamily: TYPE.mono, fontSize: 9, color: t.inkMute, marginTop: 3, textTransform: 'uppercase' }}>{meaning}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Components */}
      <SectionLabel num={4} t={t}>Components</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, marginBottom: 48 }}>
        {/* Word tiles */}
        <div style={{ background: t.surface, border: `1px solid ${t.hair}`, borderRadius: 14, padding: 24 }}>
          <div style={{ fontFamily: TYPE.mono, fontSize: 9, color: t.inkMute, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>Word tiles</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            <WordTile word="River" t={t} dark={dark} />
            <WordTile word="Compass" state="teamA" t={t} dark={dark} />
            <WordTile word="Lantern" state="teamB" t={t} dark={dark} />
            <WordTile word="Cat" state="bystander" t={t} dark={dark} />
            <WordTile word="Ghost" state="assassin" t={t} dark={dark} />
            <WordTile word="Bridge" t={t} dark={dark} />
          </div>
        </div>

        {/* Code digits */}
        <div style={{ background: t.surface, border: `1px solid ${t.hair}`, borderRadius: 14, padding: 24 }}>
          <div style={{ fontFamily: TYPE.mono, fontSize: 9, color: t.inkMute, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>Code digits · Decrypto</div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <CodeDigit digit="4" t={t} active dark={dark} />
            <CodeDigit digit="2" t={t} active dark={dark} />
            <CodeDigit digit="1" t={t} revealed dark={dark} />
          </div>
          <div style={{ fontFamily: TYPE.mono, fontSize: 10, color: t.inkMute, marginTop: 14, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            Secret sequence · 3 digits from 1–4
          </div>
        </div>

        {/* Buttons */}
        <div style={{ background: t.surface, border: `1px solid ${t.hair}`, borderRadius: 14, padding: 24 }}>
          <div style={{ fontFamily: TYPE.mono, fontSize: 9, color: t.inkMute, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>Buttons</div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Pill t={t} dark={dark} variant="primary">
              {PRIMITIVES.triangle(10, t.bg)} Submit clue
            </Pill>
            <Pill t={t} dark={dark} variant="secondary">Skip</Pill>
            <Pill t={t} dark={dark} variant="ghost">
              {PRIMITIVES.circle(10, t.teamA)} Team A
            </Pill>
          </div>
        </div>

        {/* Player chips */}
        <div style={{ background: t.surface, border: `1px solid ${t.hair}`, borderRadius: 14, padding: 24 }}>
          <div style={{ fontFamily: TYPE.mono, fontSize: 9, color: t.inkMute, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>Player chips</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <PlayerChip name="Mira" team="A" role="Encryptor" t={t} dark={dark} />
            <PlayerChip name="Jun" team="B" role="Guesser" t={t} dark={dark} />
          </div>
        </div>
      </div>

      {/* Spacing + radii */}
      <SectionLabel num={5} t={t}>Spacing · radii · motion</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
        <div style={{ background: t.surface, border: `1px solid ${t.hair}`, borderRadius: 14, padding: 24 }}>
          <div style={{ fontFamily: TYPE.mono, fontSize: 9, color: t.inkMute, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>Spacing · 4pt base</div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            {[4,8,16,24,32,48].map(s => (
              <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <div style={{ width: s, height: s, background: t.ink, borderRadius: 2 }} />
                <div style={{ fontFamily: TYPE.mono, fontSize: 9, color: t.inkMute }}>{s}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ background: t.surface, border: `1px solid ${t.hair}`, borderRadius: 14, padding: 24 }}>
          <div style={{ fontFamily: TYPE.mono, fontSize: 9, color: t.inkMute, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>Radii</div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {[6,10,14,20,999].map(r => (
              <div key={r} style={{ width: 40, height: 40, background: t.surfaceAlt, borderRadius: r, border: `1px solid ${t.hair}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TYPE.mono, fontSize: 9, color: t.inkMute }}>{r === 999 ? '∞' : r}</div>
            ))}
          </div>
        </div>
        <div style={{ background: t.surface, border: `1px solid ${t.hair}`, borderRadius: 14, padding: 24 }}>
          <div style={{ fontFamily: TYPE.mono, fontSize: 9, color: t.inkMute, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>Motion</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: TYPE.mono, fontSize: 11, color: t.inkSoft }}>
            <div>tap · <span style={{ color: t.ink }}>120ms ease-out</span></div>
            <div>reveal · <span style={{ color: t.ink }}>280ms spring(0.6,0.2)</span></div>
            <div>phase · <span style={{ color: t.ink }}>420ms ease-in-out</span></div>
            <div>haptic · <span style={{ color: t.ink }}>light · medium · success</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { ThemeSheet });
