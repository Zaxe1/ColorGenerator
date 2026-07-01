export type RGB = { r: number; g: number; b: number };
export type HSL = { h: number; s: number; l: number };
export type HSV = { h: number; s: number; v: number };
export type CMYK = { c: number; m: number; y: number; k: number };

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function randomColor(): string {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
}

export function randomPalette(count: number = 5): string[] {
  const palette: string[] = [];
  for (let i = 0; i < count; i++) {
    palette.push(randomColor());
  }
  return palette;
}

export function generateHarmonPalette(baseHex?: string): string[] {
  const base = baseHex ? hexToHsl(baseHex) : { h: Math.random() * 360, s: 60, l: 50 };
  const offsets = [0, 30, -30, 60, -60, 180];
  const palette = offsets.slice(0, 5).map((offset) => {
    let h = (base.h + offset) % 360;
    if (h < 0) h += 360;
    const s = clamp(base.s + (Math.random() * 20 - 10), 30, 90);
    const l = clamp(base.l + (Math.random() * 20 - 10), 25, 75);
    return hslToHex({ h, s, l });
  });
  return palette;
}

export function generateAnalogous(baseHex?: string): string[] {
  const base = baseHex ? hexToHsl(baseHex) : { h: Math.random() * 360, s: 60, l: 50 };
  const palette: string[] = [];
  for (let i = -2; i <= 2; i++) {
    let h = (base.h + i * 30) % 360;
    if (h < 0) h += 360;
    palette.push(hslToHex({ h, s: base.s, l: clamp(base.l + i * 5, 20, 80) }));
  }
  return palette;
}

export function generateComplementary(baseHex?: string): string[] {
  const base = baseHex ? hexToHsl(baseHex) : { h: Math.random() * 360, s: 60, l: 50 };
  const comp = (base.h + 180) % 360;
  return [
    hslToHex({ h: base.h, s: base.s, l: clamp(base.l - 20, 20, 80) }),
    hslToHex({ h: base.h, s: base.s, l: base.l }),
    hslToHex({ h: base.h, s: base.s, l: clamp(base.l + 20, 20, 80) }),
    hslToHex({ h: comp, s: base.s, l: clamp(base.l - 20, 20, 80) }),
    hslToHex({ h: comp, s: base.s, l: base.l }),
  ];
}

export function generateTriadic(baseHex?: string): string[] {
  const base = baseHex ? hexToHsl(baseHex) : { h: Math.random() * 360, s: 60, l: 50 };
  return [
    hslToHex(base),
    hslToHex({ h: (base.h + 120) % 360, s: base.s, l: base.l }),
    hslToHex({ h: (base.h + 240) % 360, s: base.s, l: base.l }),
    hslToHex({ h: (base.h + 60) % 360, s: base.s * 0.7, l: clamp(base.l + 15, 20, 80) }),
    hslToHex({ h: (base.h + 180) % 360, s: base.s * 0.8, l: clamp(base.l - 10, 20, 80) }),
  ];
}

export function generateMonochromatic(baseHex?: string): string[] {
  const base = baseHex ? hexToHsl(baseHex) : { h: Math.random() * 360, s: 60, l: 50 };
  const lightnesses = [20, 35, 50, 65, 80];
  return lightnesses.map((l) => hslToHex({ h: base.h, s: base.s, l }));
}

export function isValidHex(hex: string): boolean {
  return /^#?([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(hex);
}

export function normalizeHex(hex: string): string {
  let h = hex.startsWith('#') ? hex : '#' + hex;
  if (/^#[A-Fa-f0-9]{3}$/.test(h)) {
    h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
  }
  return h.toUpperCase();
}

export function hexToRgb(hex: string): RGB {
  const normalized = normalizeHex(hex).replace('#', '');
  return {
    r: parseInt(normalized.substring(0, 2), 16),
    g: parseInt(normalized.substring(2, 4), 16),
    b: parseInt(normalized.substring(4, 6), 16),
  };
}

export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return '#' + toHex(rgb.r) + toHex(rgb.g) + toHex(rgb.b);
}

export function rgbToCss(rgb: RGB): string {
  return `rgb(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)})`;
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const sn = s / 100;
  const ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) {
    [r, g, b] = [c, x, 0];
  } else if (h < 120) {
    [r, g, b] = [x, c, 0];
  } else if (h < 180) {
    [r, g, b] = [0, c, x];
  } else if (h < 240) {
    [r, g, b] = [0, x, c];
  } else if (h < 300) {
    [r, g, b] = [x, 0, c];
  } else {
    [r, g, b] = [c, 0, x];
  }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

export function hslToCss({ h, s, l }: HSL): string {
  return `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`;
}

export function rgbToHsv({ r, g, b }: RGB): HSV {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;

  if (d !== 0) {
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h: Math.round(h), s: Math.round(s * 100), v: Math.round(v * 100) };
}

export function hsvToRgb({ h, s, v }: HSV): RGB {
  const sn = s / 100;
  const vn = v / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = vn - c;
  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) {
    [r, g, b] = [c, x, 0];
  } else if (h < 120) {
    [r, g, b] = [x, c, 0];
  } else if (h < 180) {
    [r, g, b] = [0, c, x];
  } else if (h < 240) {
    [r, g, b] = [0, x, c];
  } else if (h < 300) {
    [r, g, b] = [x, 0, c];
  } else {
    [r, g, b] = [c, 0, x];
  }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

export function hexToHsv(hex: string): HSV {
  return rgbToHsv(hexToRgb(hex));
}

export function hsvToHex(hsv: HSV): string {
  return rgbToHex(hsvToRgb(hsv));
}

export function rgbToCmyk({ r, g, b }: RGB): CMYK {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);

  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };

  const c = (1 - rn - k) / (1 - k);
  const m = (1 - gn - k) / (1 - k);
  const y = (1 - bn - k) / (1 - k);

  return {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100),
  };
}

export function cmykToCss({ c, m, y, k }: CMYK): string {
  return `cmyk(${c}%, ${m}%, ${y}%, ${k}%)`;
}

export type HarmonyType =
  | 'complementary'
  | 'split-complementary'
  | 'analogous'
  | 'triadic'
  | 'tetradic'
  | 'square'
  | 'monochromatic';

export type HarmonyDef = {
  type: HarmonyType;
  label: string;
  description: string;
  angles: number[];
};

export const HARMONY_RULES: HarmonyDef[] = [
  { type: 'complementary', label: 'Complementary', description: 'Two colors directly opposite', angles: [0, 180] },
  { type: 'split-complementary', label: 'Split-Complementary', description: 'Base + two adjacent to opposite', angles: [0, 150, 210] },
  { type: 'analogous', label: 'Analogous', description: 'Colors next to each other', angles: [-30, 0, 30] },
  { type: 'triadic', label: 'Triadic', description: 'Three evenly spaced', angles: [0, 120, 240] },
  { type: 'tetradic', label: 'Tetradic (Rectangle)', description: 'Four colors in rectangle', angles: [0, 60, 180, 240] },
  { type: 'square', label: 'Square', description: 'Four colors evenly spaced', angles: [0, 90, 180, 270] },
  { type: 'monochromatic', label: 'Monochromatic', description: 'Single hue variations', angles: [0] },
];

export function getHarmonyColors(baseHex: string, harmony: HarmonyType): string[] {
  const hsl = hexToHsl(baseHex);

  if (harmony === 'monochromatic') {
    return [20, 35, 50, 65, 80].map((l) =>
      hslToHex({ h: hsl.h, s: hsl.s, l })
    );
  }

  const rule = HARMONY_RULES.find((r) => r.type === harmony)!;
  const lightnesses = [50, 40, 55, 45, 60];
  return rule.angles.map((offset, i) => {
    let h = (hsl.h + offset) % 360;
    if (h < 0) h += 360;
    return hslToHex({
      h,
      s: clamp(hsl.s + (i % 2 === 0 ? 0 : -10), 20, 95),
      l: lightnesses[i] ?? 50,
    });
  });
}

export type ColorExport = {
  hex: string;
  rgb: string;
  hsl: string;
  cmyk: string;
  photoshop: string;
  figma: string;
  css: string;
};

export function getColorExports(hex: string): ColorExport {
  const normalized = normalizeHex(hex);
  const rgb = hexToRgb(normalized);
  const hsl = rgbToHsl(rgb);
  const cmyk = rgbToCmyk(rgb);

  return {
    hex: normalized,
    rgb: rgbToCss(rgb),
    hsl: hslToCss(hsl),
    cmyk: cmykToCss(cmyk),
    photoshop: `R:${rgb.r} G:${rgb.g} B:${rgb.b}`,
    figma: `R=${rgb.r} G=${rgb.g} B=${rgb.b}`,
    css: `--color: ${normalized};\n  background-color: ${normalized};\n  color: ${normalized};`,
  };
}

export function angleToHexOnWheel(angle: number, saturation: number): string {
  return hslToHex({ h: angle, s: saturation, l: 50 });
}

export function polarToAngle(x: number, y: number, cx: number, cy: number): number {
  const dx = x - cx;
  const dy = y - cy;
  let angle = Math.atan2(dy, dx) * (180 / Math.PI);
  if (angle < 0) angle += 360;
  return angle;
}

export function polarToSaturation(x: number, y: number, cx: number, cy: number, radius: number): number {
  const dx = x - cx;
  const dy = y - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  return clamp((dist / radius) * 100, 0, 100);
}

export function getTextColorFor(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? '#0A0A0B' : '#FFFFFF';
}

function getRelativeLuminance({ r, g, b }: RGB): number {
  const toLin = (c: number) => {
    const cs = c / 255;
    return cs <= 0.03928 ? cs / 12.92 : Math.pow((cs + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

export type ContrastResult = {
  ratio: number;
  ratioFormatted: string;
  AA_large: boolean;
  AA_normal: boolean;
  AAA_large: boolean;
  AAA_normal: boolean;
  passes: { aa: boolean; aaa: boolean };
  luminance1: number;
  luminance2: number;
};

export function getContrast(hex1: string, hex2: string): ContrastResult {
  const lum1 = getRelativeLuminance(hexToRgb(hex1));
  const lum2 = getRelativeLuminance(hexToRgb(hex2));
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  const ratio = (lighter + 0.05) / (darker + 0.05);

  return {
    ratio,
    ratioFormatted: ratio.toFixed(2) + ':1',
    AA_large: ratio >= 3,
    AA_normal: ratio >= 4.5,
    AAA_large: ratio >= 4.5,
    AAA_normal: ratio >= 7,
    passes: { aa: ratio >= 4.5, aaa: ratio >= 7 },
    luminance1: lum1,
    luminance2: lum2,
  };
}

export type ColorInfo = {
  hex: string;
  rgb: RGB;
  hsl: HSL;
  hsv: HSV;
  cmyk: CMYK;
  hexString: string;
  rgbString: string;
  hslString: string;
  cmykString: string;
  textColor: string;
};

export function getColorInfo(hex: string): ColorInfo {
  const normalized = normalizeHex(hex);
  const rgb = hexToRgb(normalized);
  const hsl = rgbToHsl(rgb);
  const hsv = rgbToHsv(rgb);
  const cmyk = rgbToCmyk(rgb);
  return {
    hex: normalized,
    rgb,
    hsl,
    hsv,
    cmyk,
    hexString: normalized,
    rgbString: rgbToCss(rgb),
    hslString: hslToCss(hsl),
    cmykString: cmykToCss(cmyk),
    textColor: getTextColorFor(normalized),
  };
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textArea);
    return success;
  } catch {
    return false;
  }
}
