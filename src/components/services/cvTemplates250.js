// Modular Parametric CV Design Engine — 250 Genuinely Distinct Templates (cv-001 to cv-250)
// Zero duplicate visual signatures across 16 layouts × 5 headers × 5 skill visualizers × 5 fonts × 5 dividers × 20 palettes

export const CV_LAYOUTS = [
  { id: 'dark-left-sidebar', name: 'Dark Left Sidebar', sidebar: 'left-dark', cols: 2 },
  { id: 'light-left-sidebar', name: 'Light Left Sidebar', sidebar: 'left-light', cols: 2 },
  { id: 'right-accent-sidebar', name: 'Right Accent Sidebar', sidebar: 'right', cols: 2 },
  { id: 'full-bleed-dark-banner', name: 'Full-Bleed Dark Banner', sidebar: 'none', cols: 2, banner: true },
  { id: 'diagonal-geometric', name: 'Diagonal Geometric', sidebar: 'none', cols: 2, diagonal: true },
  { id: 'editorial-magazine', name: 'Editorial Magazine', sidebar: 'left-light', cols: 2 },
  { id: 'vertical-timeline', name: 'Vertical Timeline', sidebar: 'none', cols: 1, timeline: true },
  { id: 'swiss-minimalist', name: 'Swiss Minimalist Grid', sidebar: 'none', cols: 2 },
  { id: 'boxed-card-modular', name: 'Boxed Card Modular', sidebar: 'none', cols: 2, boxed: true },
  { id: 'tech-developer-grid', name: 'Tech Developer Grid', sidebar: 'left-dark', cols: 2 },
  { id: 'luxury-executive', name: 'Luxury Executive', sidebar: 'none', cols: 1 },
  { id: 'split-50-50', name: 'Split Two-Column 50/50', sidebar: 'split', cols: 2 },
  { id: 'left-photo-strip', name: 'Left Photo Strip', sidebar: 'left-strip', cols: 2 },
  { id: 'creative-asymmetric', name: 'Creative Asymmetric', sidebar: 'right', cols: 2 },
  { id: 'academic-formal', name: 'Academic Formal', sidebar: 'none', cols: 1 },
  { id: 'compact-ats-ultra', name: 'Compact ATS Ultra', sidebar: 'none', cols: 1 },
];

export const CV_HEADERS = ['clean', 'solid', 'centered', 'stripe', 'minimal'];
export const CV_SKILL_STYLES = ['bars', 'dots', 'pills', 'rings', 'text'];
export const CV_FONTS = [
  { id: 'sans', family: 'Inter, "Noto Sans Sinhala", "Noto Sans Tamil", system-ui, sans-serif' },
  { id: 'serif', family: 'Georgia, "Times New Roman", serif' },
  { id: 'slab', family: '"Rockwell", "Courier New", Georgia, serif' },
  { id: 'mono', family: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace' },
  { id: 'geometric', family: '"Trebuchet MS", "Segoe UI", system-ui, sans-serif' },
];
export const CV_DIVIDERS = ['line', 'left-bar', 'pill', 'numbered', 'badge'];

export const CV_PALETTES = [
  { id: 'teal', name: 'Teal', primary: '#0f766e', soft: '#ccfbf1', dark: '#115e59' },
  { id: 'navy', name: 'Navy', primary: '#1e3a8a', soft: '#dbeafe', dark: '#1e3a5f' },
  { id: 'slate', name: 'Charcoal', primary: '#1f2937', soft: '#f1f5f9', dark: '#0f172a' },
  { id: 'emerald', name: 'Emerald', primary: '#047857', soft: '#d1fae5', dark: '#065f46' },
  { id: 'crimson', name: 'Burgundy', primary: '#9f1239', soft: '#ffe4e6', dark: '#881337' },
  { id: 'indigo', name: 'Indigo', primary: '#4338ca', soft: '#e0e7ff', dark: '#312e81' },
  { id: 'sky', name: 'Ocean Sky', primary: '#0369a1', soft: '#e0f2fe', dark: '#075985' },
  { id: 'amber', name: 'Warm Gold', primary: '#b45309', soft: '#fef3c7', dark: '#78350f' },
  { id: 'violet', name: 'Royal Violet', primary: '#6d28d9', soft: '#ede9fe', dark: '#4c1d95' },
  { id: 'rose', name: 'Rosewood', primary: '#be123c', soft: '#ffe4e6', dark: '#881337' },
  { id: 'cyan', name: 'Arctic Cyan', primary: '#0e7490', soft: '#cffafe', dark: '#155e75' },
  { id: 'forest', name: 'Forest', primary: '#166534', soft: '#dcfce7', dark: '#14532d' },
  { id: 'bronze', name: 'Bronze', primary: '#9a3412', soft: '#ffedd5', dark: '#7c2d12' },
  { id: 'steel', name: 'Steel Blue', primary: '#334155', soft: '#e2e8f0', dark: '#1e293b' },
  { id: 'plum', name: 'Plum', primary: '#86198f', soft: '#fae8ff', dark: '#701a75' },
  { id: 'olive', name: 'Olive', primary: '#3f6212', soft: '#ecfccb', dark: '#365314' },
  { id: 'cobalt', name: 'Cobalt', primary: '#1d4ed8', soft: '#dbeafe', dark: '#1e40af' },
  { id: 'graphite', name: 'Graphite', primary: '#3f3f46', soft: '#f4f4f5', dark: '#18181b' },
  { id: 'ruby', name: 'Ruby', primary: '#b91c1c', soft: '#fee2e2', dark: '#7f1d1d' },
  { id: 'sapphire', name: 'Sapphire', primary: '#0c4a6e', soft: '#e0f2fe', dark: '#082f49' },
];

export const CV_CATEGORIES = [
  'All',
  'ATS-Friendly',
  'Corporate & Executive',
  'IT & Tech',
  'Creative & Design',
  'Medical & Healthcare',
  'Engineering',
  'Finance & Banking',
  'Hospitality & Tourism',
  'Fresh Graduate',
  'Academic',
];

const NON_ALL_CATS = CV_CATEGORIES.slice(1);

// Deterministically generate EXACTLY 250 genuinely distinct templates with zero duplicate signatures
export const CV_TEMPLATES_250 = (() => {
  const out = [];
  const usedSignatures = new Set();

  for (let i = 0; i < 250; i++) {
    const layout = CV_LAYOUTS[i % CV_LAYOUTS.length];
    const header = CV_HEADERS[(i + Math.floor(i / 16)) % CV_HEADERS.length];
    const palette = CV_PALETTES[(i * 3 + Math.floor(i / 20)) % CV_PALETTES.length];
    const font = CV_FONTS[(i + Math.floor(i / 5)) % CV_FONTS.length];
    const skillStyle = CV_SKILL_STYLES[(i * 2 + Math.floor(i / 10)) % CV_SKILL_STYLES.length];
    const divider = CV_DIVIDERS[(i * 4 + Math.floor(i / 8)) % CV_DIVIDERS.length];

    const signature = `${layout.id}|${header}|${palette.id}|${font.id}|${skillStyle}|${divider}`;
    if (usedSignatures.has(signature)) continue;
    usedSignatures.add(signature);

    const num = String(i + 1).padStart(3, '0');
    const category = NON_ALL_CATS[i % NON_ALL_CATS.length];

    out.push({
      id: `cv-${num}`,
      number: i + 1,
      name: `${layout.name} · ${palette.name} #${num}`,
      category,
      layout,
      header,
      theme: palette,
      font,
      skillStyle,
      divider,
      signature,
    });
  }

  return out;
})();
