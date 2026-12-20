import React from 'react';

// Exact A4 dimensions at 96 DPI (210:297 ratio)
export const A4_W = 794;
export const A4_H = 1123;

function SkillList({ skills, styleType, primary, soft, onDark = false }) {
  const txtColor = onDark ? '#f8fafc' : '#1e293b';
  const trackBg = onDark ? 'rgba(255,255,255,0.22)' : soft;
  const fillBg = onDark ? '#ffffff' : primary;

  if (styleType === 'pills') {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {skills.map((s, i) => (
          <span
            key={i}
            style={{
              fontSize: '10.5px',
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: '999px',
              background: onDark ? 'rgba(255,255,255,0.18)' : soft,
              color: onDark ? '#fff' : primary,
              border: onDark ? '1px solid rgba(255,255,255,0.3)' : `1px solid ${primary}33`,
            }}
          >
            {s}
          </span>
        ))}
      </div>
    );
  }
  if (styleType === 'dots') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
        {skills.map((s, i) => {
          const level = 3 + ((i + 1) % 3);
          return (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: txtColor }}>
              <span style={{ fontWeight: 600 }}>{s}</span>
              <span style={{ display: 'flex', gap: '3px' }}>
                {[1, 2, 3, 4, 5].map((d) => (
                  <span key={d} style={{ width: '7px', height: '7px', borderRadius: '50%', background: d <= level ? fillBg : trackBg }} />
                ))}
              </span>
            </div>
          );
        })}
      </div>
    );
  }
  if (styleType === 'rings') {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {skills.map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10.5px', fontWeight: 700, color: txtColor }}>
            <span style={{ width: '16px', height: '16px', borderRadius: '50%', border: `3px solid ${fillBg}`, display: 'inline-block', opacity: 0.9 - (i % 3) * 0.12 }} />
            <span>{s}</span>
          </div>
        ))}
      </div>
    );
  }
  if (styleType === 'text') {
    return (
      <div style={{ fontSize: '11px', lineHeight: 1.6, color: txtColor, fontWeight: 600 }}>
        {skills.join('  •  ')}
      </div>
    );
  }
  // Default: progress bars
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {skills.map((s, i) => {
        const pct = Math.min(96, 70 + ((i * 7) % 28));
        return (
          <div key={i}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 700, color: txtColor, marginBottom: '4px' }}>
              <span style={{ flex: 1, minWidth: 0, overflowWrap: 'break-word' }}>{s}</span>
              <span style={{ flexShrink: 0, opacity: 0.85, fontVariantNumeric: 'tabular-nums' }}>{pct}%</span>
            </div>
            <div style={{ height: '6px', borderRadius: '999px', background: trackBg, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${pct}%`, background: fillBg, borderRadius: '999px' }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Avatar({ photo, name, size = 112, border = '#fff', square = false }) {
  const initials = String(name || 'CV')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: square ? '14px' : '50%',
        overflow: 'hidden',
        border: `3px solid ${border}`,
        background: 'rgba(255,255,255,0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: `${Math.round(size * 0.34)}px`,
        fontWeight: 800,
        color: '#ffffff',
        flexShrink: 0,
      }}
    >
      {photo ? (
        <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      ) : (
        initials
      )}
    </div>
  );
}

function SectionHeading({ title, primary, soft, divider = 'line', onDark = false, idx = 1 }) {
  const color = onDark ? '#ffffff' : primary;
  if (divider === 'pill') {
    return (
      <div style={{ marginBottom: '10px' }}>
        <span style={{ display: 'inline-block', fontSize: '10.5px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.09em', padding: '4px 10px', borderRadius: '999px', background: onDark ? 'rgba(255,255,255,0.2)' : soft, color }}>
          {title}
        </span>
      </div>
    );
  }
  if (divider === 'left-bar') {
    return (
      <h4 style={{ fontSize: '13.5px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color, borderLeft: `4px solid ${color}`, paddingLeft: '9px', marginBottom: '10px' }}>
        {title}
      </h4>
    );
  }
  if (divider === 'numbered') {
    return (
      <h4 style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color, marginBottom: '9px', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span style={{ fontSize: '10px', background: onDark ? 'rgba(255,255,255,0.22)' : soft, padding: '2px 6px', borderRadius: '4px' }}>0{idx}</span>
        <span>{title}</span>
      </h4>
    );
  }
  return (
    <h4 style={{ fontSize: '13.5px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.09em', color, paddingBottom: '6px', marginBottom: '10px', borderBottom: `2px solid ${onDark ? 'rgba(255,255,255,0.28)' : soft}` }}>
      {title}
    </h4>
  );
}

const bodyTxt = (onDark = false) => ({
  fontSize: '13.5px',
  lineHeight: 1.6,
  color: onDark ? 'rgba(248,250,252,0.94)' : '#334155',
  whiteSpace: 'pre-line',
  wordBreak: 'normal',
  overflowWrap: 'break-word',
});

function CvTemplateRendererInner({ template, data }) {
  const layoutId = template?.layout?.id || 'dark-left-sidebar';
  const theme = template?.theme || { primary: '#0f766e', soft: '#ccfbf1', dark: '#115e59' };
  const fontFamily = template?.font?.family || 'Inter, "Noto Sans Sinhala", system-ui, sans-serif';
  const skillStyle = template?.skillStyle || 'bars';
  const divider = template?.divider || 'line';
  const skills = String(data?.skills || '')
    .split(/[,|;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const baseStyle = {
    width: `${A4_W}px`,
    height: `${A4_H}px`,
    boxSizing: 'border-box',
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    fontFamily,
    position: 'relative',
  };

  // 1. DARK LEFT SIDEBAR / TECH DEVELOPER GRID / LEFT PHOTO STRIP
  if (layoutId === 'dark-left-sidebar' || layoutId === 'tech-developer-grid' || layoutId === 'left-photo-strip') {
    const isTech = layoutId === 'tech-developer-grid';
    const isStrip = layoutId === 'left-photo-strip';
    const sideW = isStrip ? '224px' : '270px';
    const sideBg = isTech ? '#0f172a' : theme.dark;
    return (
      <div data-layout={layoutId} style={{ ...baseStyle, display: 'flex', flexDirection: 'row' }}>
        <aside style={{ width: sideW, background: sideBg, color: '#fff', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '24px', boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', textAlign: 'center' }}>
            <Avatar photo={data.photo} name={data.fullName} size={isStrip ? 124 : 108} border={theme.soft} square={isStrip || isTech} />
            {isTech && <span style={{ fontSize: '9.5px', fontFamily: 'monospace', background: theme.primary, padding: '2px 8px', borderRadius: '4px' }}>DEVELOPER</span>}
          </div>
          <div>
            <SectionHeading title="Contact" primary={theme.primary} soft={theme.soft} divider={divider} onDark idx={1} />
            <div style={{ ...bodyTxt(true), fontSize: '10.5px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div>📞 {data.phone}</div>
              <div>✉ {data.email}</div>
              <div>📍 {data.address}</div>
            </div>
          </div>
          <div>
            <SectionHeading title="Skills" primary={theme.primary} soft={theme.soft} divider={divider} onDark idx={2} />
            <SkillList skills={skills} styleType={isTech ? 'dots' : skillStyle} primary={theme.primary} soft={theme.soft} onDark />
          </div>
          <div>
            <SectionHeading title="Languages" primary={theme.primary} soft={theme.soft} divider={divider} onDark idx={3} />
            <div style={bodyTxt(true)}>{data.languages}</div>
          </div>
        </aside>
        <main style={{ flex: 1, padding: '40px 36px', display: 'flex', flexDirection: 'column', gap: '24px', boxSizing: 'border-box' }}>
          <header style={{ borderBottom: `3px solid ${theme.primary}`, paddingBottom: '16px' }}>
            <h1 style={{ fontSize: '30px', fontWeight: 900, color: '#0f172a', margin: 0, lineHeight: 1.15 }}>{data.fullName}</h1>
            <div style={{ fontSize: '14px', fontWeight: 700, color: theme.primary, marginTop: '6px', letterSpacing: '0.04em' }}>{data.role}</div>
          </header>
          <section>
            <SectionHeading title="Profile Summary" primary={theme.primary} soft={theme.soft} divider={divider} idx={1} />
            <div style={bodyTxt()}>{data.summary}</div>
          </section>
          <section>
            <SectionHeading title="Experience" primary={theme.primary} soft={theme.soft} divider={divider} idx={2} />
            <div style={bodyTxt()}>{data.experience}</div>
          </section>
          <section>
            <SectionHeading title="Education" primary={theme.primary} soft={theme.soft} divider={divider} idx={3} />
            <div style={bodyTxt()}>{data.education}</div>
          </section>
          <section>
            <SectionHeading title="Referees" primary={theme.primary} soft={theme.soft} divider={divider} idx={4} />
            <div style={bodyTxt()}>{data.referees}</div>
          </section>
        </main>
      </div>
    );
  }

  // 2. LIGHT LEFT SIDEBAR / EDITORIAL MAGAZINE
  if (layoutId === 'light-left-sidebar' || layoutId === 'editorial-magazine') {
    const isEd = layoutId === 'editorial-magazine';
    return (
      <div data-layout={layoutId} style={{ ...baseStyle, display: 'flex', flexDirection: 'row' }}>
        <aside style={{ width: '266px', background: theme.soft, padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '22px', boxSizing: 'border-box', borderRight: `3px solid ${theme.primary}22` }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Avatar photo={data.photo} name={data.fullName} size={112} border={theme.primary} square={isEd} />
          </div>
          <div>
            <SectionHeading title="Contact" primary={theme.primary} soft="#ffffff" divider={divider} idx={1} />
            <div style={{ ...bodyTxt(), fontSize: '10.5px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <div>📞 {data.phone}</div>
              <div>✉ {data.email}</div>
              <div>📍 {data.address}</div>
            </div>
          </div>
          <div>
            <SectionHeading title="Skills" primary={theme.primary} soft="#ffffff" divider={divider} idx={2} />
            <SkillList skills={skills} styleType={skillStyle} primary={theme.primary} soft="#ffffff" />
          </div>
          <div>
            <SectionHeading title="Languages" primary={theme.primary} soft="#ffffff" divider={divider} idx={3} />
            <div style={bodyTxt()}>{data.languages}</div>
          </div>
        </aside>
        <main style={{ flex: 1, padding: '40px 36px', display: 'flex', flexDirection: 'column', gap: '22px', boxSizing: 'border-box' }}>
          <header style={isEd ? { borderLeft: `6px solid ${theme.primary}`, paddingLeft: '16px' } : {}}>
            <h1 style={{ fontSize: isEd ? '36px' : '28px', fontWeight: 900, color: theme.dark, margin: 0, lineHeight: 1.08 }}>{data.fullName}</h1>
            <div style={{ fontSize: '13px', fontWeight: 700, color: theme.primary, marginTop: '6px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{data.role}</div>
          </header>
          <section><SectionHeading title="Summary" primary={theme.primary} soft={theme.soft} divider={divider} idx={1} /><div style={bodyTxt()}>{data.summary}</div></section>
          <section><SectionHeading title="Experience" primary={theme.primary} soft={theme.soft} divider={divider} idx={2} /><div style={bodyTxt()}>{data.experience}</div></section>
          <section><SectionHeading title="Education" primary={theme.primary} soft={theme.soft} divider={divider} idx={3} /><div style={bodyTxt()}>{data.education}</div></section>
          <section><SectionHeading title="Referees" primary={theme.primary} soft={theme.soft} divider={divider} idx={4} /><div style={bodyTxt()}>{data.referees}</div></section>
        </main>
      </div>
    );
  }

  // 3. RIGHT ACCENT SIDEBAR / CREATIVE ASYMMETRIC
  if (layoutId === 'right-accent-sidebar' || layoutId === 'creative-asymmetric') {
    return (
      <div data-layout={layoutId} style={{ ...baseStyle, display: 'flex', flexDirection: 'row' }}>
        <main style={{ flex: 1, padding: '40px 34px', display: 'flex', flexDirection: 'column', gap: '22px', boxSizing: 'border-box' }}>
          <header>
            <h1 style={{ fontSize: '30px', fontWeight: 900, color: '#0f172a', margin: 0 }}>{data.fullName}</h1>
            <div style={{ fontSize: '13px', fontWeight: 800, color: theme.primary, marginTop: '4px' }}>{data.role}</div>
          </header>
          <section><SectionHeading title="About Me" primary={theme.primary} soft={theme.soft} divider={divider} idx={1} /><div style={bodyTxt()}>{data.summary}</div></section>
          <section><SectionHeading title="Work Experience" primary={theme.primary} soft={theme.soft} divider={divider} idx={2} /><div style={bodyTxt()}>{data.experience}</div></section>
          <section><SectionHeading title="Education" primary={theme.primary} soft={theme.soft} divider={divider} idx={3} /><div style={bodyTxt()}>{data.education}</div></section>
        </main>
        <aside style={{ width: '274px', background: theme.primary, color: '#fff', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '22px', boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Avatar photo={data.photo} name={data.fullName} size={114} border="#fff" square={layoutId === 'creative-asymmetric'} />
          </div>
          <div>
            <SectionHeading title="Contact" primary={theme.primary} soft={theme.soft} divider={divider} onDark idx={1} />
            <div style={{ ...bodyTxt(true), fontSize: '10.5px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div>📞 {data.phone}</div><div>✉ {data.email}</div><div>📍 {data.address}</div>
            </div>
          </div>
          <div>
            <SectionHeading title="Skills" primary={theme.primary} soft={theme.soft} divider={divider} onDark idx={2} />
            <SkillList skills={skills} styleType={layoutId === 'creative-asymmetric' ? 'pills' : skillStyle} primary={theme.primary} soft={theme.soft} onDark />
          </div>
          <div>
            <SectionHeading title="Languages" primary={theme.primary} soft={theme.soft} divider={divider} onDark idx={3} />
            <div style={bodyTxt(true)}>{data.languages}</div>
          </div>
          <div>
            <SectionHeading title="Referees" primary={theme.primary} soft={theme.soft} divider={divider} onDark idx={4} />
            <div style={{ ...bodyTxt(true), fontSize: '10.5px' }}>{data.referees}</div>
          </div>
        </aside>
      </div>
    );
  }

  // 4. FULL-BLEED DARK BANNER & DIAGONAL GEOMETRIC
  if (layoutId === 'full-bleed-dark-banner' || layoutId === 'diagonal-geometric') {
    const isDiag = layoutId === 'diagonal-geometric';
    return (
      <div data-layout={layoutId} style={{ ...baseStyle, display: 'flex', flexDirection: 'column' }}>
        <header style={{ background: `linear-gradient(135deg, ${theme.dark}, ${theme.primary})`, color: '#fff', padding: '38px 40px 44px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px', clipPath: isDiag ? 'polygon(0 0, 100% 0, 100% 78%, 0 100%)' : 'none' }}>
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: 900, margin: 0 }}>{data.fullName}</h1>
            <div style={{ fontSize: '14px', fontWeight: 700, opacity: 0.92, marginTop: '6px' }}>{data.role}</div>
            <div style={{ fontSize: '11px', opacity: 0.85, marginTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
              <span>📞 {data.phone}</span><span>✉ {data.email}</span><span>📍 {data.address}</span>
            </div>
          </div>
          <Avatar photo={data.photo} name={data.fullName} size={108} border={theme.soft} />
        </header>
        <div style={{ flex: 1, padding: '32px 40px', display: 'grid', gridTemplateColumns: '1.55fr 1fr', gap: '28px', boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <section><SectionHeading title="Profile Summary" primary={theme.primary} soft={theme.soft} divider={divider} idx={1} /><div style={bodyTxt()}>{data.summary}</div></section>
            <section><SectionHeading title="Work Experience" primary={theme.primary} soft={theme.soft} divider={divider} idx={2} /><div style={bodyTxt()}>{data.experience}</div></section>
            <section><SectionHeading title="Education" primary={theme.primary} soft={theme.soft} divider={divider} idx={3} /><div style={bodyTxt()}>{data.education}</div></section>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', background: `${theme.soft}66`, padding: '20px', borderRadius: '14px', height: 'fit-content' }}>
            <section><SectionHeading title="Skills" primary={theme.primary} soft="#fff" divider={divider} idx={1} /><SkillList skills={skills} styleType={skillStyle} primary={theme.primary} soft="#fff" /></section>
            <section><SectionHeading title="Languages" primary={theme.primary} soft="#fff" divider={divider} idx={2} /><div style={bodyTxt()}>{data.languages}</div></section>
            <section><SectionHeading title="Referees" primary={theme.primary} soft="#fff" divider={divider} idx={3} /><div style={bodyTxt()}>{data.referees}</div></section>
          </div>
        </div>
      </div>
    );
  }

  // 5. LUXURY EXECUTIVE (Double-Border Frame + Serif Centered)
  if (layoutId === 'luxury-executive') {
    return (
      <div data-layout={layoutId} style={{ ...baseStyle, background: '#fdfbf7', padding: '26px' }}>
        <div style={{ height: '100%', border: `2px solid ${theme.dark}`, padding: '6px', boxSizing: 'border-box' }}>
          <div style={{ height: '100%', border: `1px solid ${theme.primary}`, padding: '32px 38px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <header style={{ textAlign: 'center', borderBottom: `1.5px solid ${theme.primary}`, paddingBottom: '18px' }}>
              <h1 style={{ fontSize: '30px', fontWeight: 700, fontFamily: 'Georgia, serif', color: theme.dark, margin: 0, letterSpacing: '0.06em' }}>{data.fullName}</h1>
              <div style={{ fontSize: '12px', fontWeight: 700, color: theme.primary, textTransform: 'uppercase', letterSpacing: '0.2em', marginTop: '6px' }}>{data.role}</div>
              <div style={{ fontSize: '10.5px', color: '#475569', marginTop: '10px' }}>{data.phone}  |  {data.email}  |  {data.address}</div>
            </header>
            <section><SectionHeading title="Executive Summary" primary={theme.dark} soft={theme.soft} divider="line" /><div style={bodyTxt()}>{data.summary}</div></section>
            <section><SectionHeading title="Career History" primary={theme.dark} soft={theme.soft} divider="line" /><div style={bodyTxt()}>{data.experience}</div></section>
            <section><SectionHeading title="Academic Credentials" primary={theme.dark} soft={theme.soft} divider="line" /><div style={bodyTxt()}>{data.education}</div></section>
            <section><SectionHeading title="Core Competencies" primary={theme.dark} soft={theme.soft} divider="line" /><SkillList skills={skills} styleType="pills" primary={theme.dark} soft={theme.soft} /></section>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: 'auto' }}>
              <section><SectionHeading title="Languages" primary={theme.dark} soft={theme.soft} divider="line" /><div style={bodyTxt()}>{data.languages}</div></section>
              <section><SectionHeading title="Referees" primary={theme.dark} soft={theme.soft} divider="line" /><div style={bodyTxt()}>{data.referees}</div></section>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 6. BOXED CARD MODULAR
  if (layoutId === 'boxed-card-modular') {
    const card = { background: '#fff', borderRadius: '14px', padding: '18px 20px', boxShadow: '0 4px 16px rgba(15,23,42,0.06)', border: `1px solid ${theme.soft}` };
    return (
      <div data-layout={layoutId} style={{ ...baseStyle, background: theme.soft, padding: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <header style={{ ...card, background: theme.dark, color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: 900, margin: 0 }}>{data.fullName}</h1>
            <div style={{ fontSize: '12.5px', opacity: 0.9, marginTop: '4px' }}>{data.role}</div>
            <div style={{ fontSize: '10.5px', opacity: 0.85, marginTop: '8px' }}>📞 {data.phone} • ✉ {data.email} • 📍 {data.address}</div>
          </div>
          <Avatar photo={data.photo} name={data.fullName} size={86} border="#fff" />
        </header>
        <div style={{ ...card }}><SectionHeading title="Summary" primary={theme.primary} soft={theme.soft} divider={divider} /><div style={bodyTxt()}>{data.summary}</div></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: '16px', flex: 1 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={card}><SectionHeading title="Experience" primary={theme.primary} soft={theme.soft} divider={divider} /><div style={bodyTxt()}>{data.experience}</div></div>
            <div style={card}><SectionHeading title="Education" primary={theme.primary} soft={theme.soft} divider={divider} /><div style={bodyTxt()}>{data.education}</div></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={card}><SectionHeading title="Skills" primary={theme.primary} soft={theme.soft} divider={divider} /><SkillList skills={skills} styleType={skillStyle} primary={theme.primary} soft={theme.soft} /></div>
            <div style={card}><SectionHeading title="Languages" primary={theme.primary} soft={theme.soft} divider={divider} /><div style={bodyTxt()}>{data.languages}</div></div>
            <div style={card}><SectionHeading title="Referees" primary={theme.primary} soft={theme.soft} divider={divider} /><div style={bodyTxt()}>{data.referees}</div></div>
          </div>
        </div>
      </div>
    );
  }

  // 7. VERTICAL TIMELINE
  if (layoutId === 'vertical-timeline') {
    return (
      <div data-layout={layoutId} style={{ ...baseStyle, padding: '40px 42px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <header style={{ display: 'flex', alignItems: 'center', gap: '20px', borderBottom: `2px solid ${theme.primary}`, paddingBottom: '18px' }}>
          <Avatar photo={data.photo} name={data.fullName} size={90} border={theme.primary} />
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 900, margin: 0 }}>{data.fullName}</h1>
            <div style={{ fontSize: '13px', fontWeight: 700, color: theme.primary, marginTop: '4px' }}>{data.role}</div>
            <div style={{ fontSize: '10.5px', color: '#475569', marginTop: '6px' }}>{data.phone} • {data.email} • {data.address}</div>
          </div>
        </header>
        {[
          { t: 'Profile Summary', body: data.summary },
          { t: 'Experience', body: data.experience },
          { t: 'Education', body: data.education },
        ].map((sec, i) => (
          <section key={i} style={{ display: 'flex', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '3px' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: theme.primary, flexShrink: 0 }} />
              <span style={{ width: '2px', flex: 1, background: theme.soft, marginTop: '4px' }} />
            </div>
            <div style={{ flex: 1 }}>
              <h4 style={{ fontSize: '12.5px', fontWeight: 800, color: theme.primary, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 6px' }}>{sec.t}</h4>
              <div style={bodyTxt()}>{sec.body}</div>
            </div>
          </section>
        ))}
        <section><SectionHeading title="Skills" primary={theme.primary} soft={theme.soft} divider="pill" /><SkillList skills={skills} styleType={skillStyle} primary={theme.primary} soft={theme.soft} /></section>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <section><SectionHeading title="Languages" primary={theme.primary} soft={theme.soft} divider={divider} /><div style={bodyTxt()}>{data.languages}</div></section>
          <section><SectionHeading title="Referees" primary={theme.primary} soft={theme.soft} divider={divider} /><div style={bodyTxt()}>{data.referees}</div></section>
        </div>
      </div>
    );
  }

  // 8. SWISS MINIMALIST, SPLIT 50/50, ACADEMIC FORMAL & COMPACT ATS ULTRA
  const isSplit = layoutId === 'split-50-50';
  const isSwiss = layoutId === 'swiss-minimalist';
  const isAts = layoutId === 'compact-ats-ultra';
  return (
    <div data-layout={layoutId} style={{ ...baseStyle, padding: isSplit ? '0' : '38px 42px', display: 'flex', flexDirection: 'column', gap: isSplit ? '0' : '20px', borderTop: isSwiss ? `14px solid ${theme.primary}` : 'none' }}>
      <header style={isSplit ? { background: theme.primary, color: '#fff', padding: '32px 42px' } : { borderBottom: `2px solid ${isAts ? '#0f172a' : theme.primary}`, paddingBottom: '14px' }}>
        <h1 style={{ fontSize: isAts ? '26px' : '30px', fontWeight: 900, margin: 0, color: isSplit ? '#fff' : '#0f172a' }}>{data.fullName}</h1>
        <div style={{ fontSize: '13px', fontWeight: 700, marginTop: '4px', color: isSplit ? theme.soft : theme.primary }}>{data.role}</div>
        <div style={{ fontSize: '10.5px', marginTop: '8px', color: isSplit ? 'rgba(255,255,255,0.9)' : '#475569' }}>{data.phone}  |  {data.email}  |  {data.address}</div>
      </header>
      <div style={isSplit ? { padding: '30px 42px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px', flex: 1 } : { display: 'flex', flexDirection: 'column', gap: '18px', flex: 1 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <section><SectionHeading title="Profile Summary" primary={theme.primary} soft={theme.soft} divider={divider} idx={1} /><div style={bodyTxt()}>{data.summary}</div></section>
          <section><SectionHeading title="Experience" primary={theme.primary} soft={theme.soft} divider={divider} idx={2} /><div style={bodyTxt()}>{data.experience}</div></section>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <section><SectionHeading title="Education" primary={theme.primary} soft={theme.soft} divider={divider} idx={3} /><div style={bodyTxt()}>{data.education}</div></section>
          <section><SectionHeading title="Skills" primary={theme.primary} soft={theme.soft} divider={divider} idx={4} /><SkillList skills={skills} styleType={isAts ? 'text' : skillStyle} primary={theme.primary} soft={theme.soft} /></section>
          <section><SectionHeading title="Languages & Referees" primary={theme.primary} soft={theme.soft} divider={divider} idx={5} /><div style={bodyTxt()}>{data.languages}{'\n\n'}{data.referees}</div></section>
        </div>
      </div>
    </div>
  );
}

export const CvTemplateRenderer = React.memo(CvTemplateRendererInner);
export default CvTemplateRenderer;
