export interface PresetLogo {
  id: string;
  name: string;
  svgDataUrl: string;
}

// Custom inline Base64 or XML-encoded SVGs that look incredibly modern and clean as default logos
export const PRESET_LOGOS: PresetLogo[] = [
  {
    id: "space",
    name: "Cosmic Apex",
    svgDataUrl: `data:image/svg+xml;utf8,<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%236366f1"/><stop offset="100%" stop-color="%23ec4899"/></linearGradient></defs><circle cx="50" cy="50" r="40" fill="none" stroke="url(%23g1)" stroke-width="6"/><path d="M 30 70 L 50 30 L 70 70 Z" fill="url(%23g1)" opacity="0.85"/><circle cx="50" cy="48" r="8" fill="%23ffffff"/></svg>`
  },
  {
    id: "lotus",
    name: "Zen Lotus",
    svgDataUrl: `data:image/svg+xml;utf8,<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M 50 20 C 35 45, 50 80, 50 80 C 50 80, 65 45, 50 20 Z" fill="%2310b981"/><path d="M 50 35 C 20 50, 50 80, 50 80 C 50 80, 80 50, 50 35 Z" fill="%2334d399" opacity="0.8"/><path d="M 50 50 C 10 55, 50 80, 50 80 C 50 80, 90 55, 50 50 Z" fill="%23059669" opacity="0.9"/></svg>`
  },
  {
    id: "neon_tech",
    name: "Cyber Grid",
    svgDataUrl: `data:image/svg+xml;utf8,<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="20" y="20" width="60" height="60" rx="10" fill="none" stroke="%2306b6d4" stroke-width="5"/><circle cx="50" cy="50" r="18" fill="none" stroke="%23ec4899" stroke-width="4"/><line x1="20" y1="50" x2="80" y2="50" stroke="%2306b6d4" stroke-width="1.5" stroke-dasharray="2,2"/><line x1="50" y1="20" x2="50" y2="80" stroke="%2306b6d4" stroke-width="1.5" stroke-dasharray="2,2"/></svg>`
  },
  {
    id: "crest",
    name: "Royal Crest",
    svgDataUrl: `data:image/svg+xml;utf8,<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M 50 15 L 20 30 L 20 60 C 20 80, 50 90, 50 90 C 50 90, 80 80, 80 60 L 80 30 Z" fill="none" stroke="%23f59e0b" stroke-width="5"/><path d="M 35 45 L 50 30 L 65 45 L 58 65 L 42 65 Z" fill="%23f59e0b" opacity="0.9"/><circle cx="50" cy="53" r="5" fill="%23ffffff"/></svg>`
  }
];
