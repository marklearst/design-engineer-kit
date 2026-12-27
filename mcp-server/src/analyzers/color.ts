export interface RGBA {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
  a: number; // 0-1
}

export type ContrastContext = "body" | "large-text" | "ui-control" | "surface-elevation";

export interface ColorAuditInput {
  foreground: string;
  background: string;
  context?: ContrastContext;
  surfaceBase?: string;
}

export interface ColorFinding {
  rule: string;
  severity: "error" | "warning" | "info";
  message: string;
  fix: string;
}

export interface ColorAuditResult {
  passed: boolean;
  context: ContrastContext;
  foreground: { input: string; hex: string; rgba: RGBA };
  background: { input: string; hex: string; rgba: RGBA };
  compositedForegroundHex: string;
  wcag: {
    contrastRatio: number;
    aaNormal: boolean;
    aaLarge: boolean;
    aaUi: boolean;
    aaaNormal: boolean;
    aaaLarge: boolean;
  };
  apca: {
    lc: number;
    absLc: number;
    polarity: "dark-on-light" | "light-on-dark" | "neutral";
    passesBody: boolean;
    passesContent: boolean;
    passesLargeOrUi: boolean;
    passesMinimum: boolean;
  };
  surfaceElevation?: {
    surfaceBase: string;
    contrastRatio: number;
    apcaAbsLc: number;
    distinct: boolean;
  };
  findings: ColorFinding[];
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function parseAlpha(raw: string | undefined): number {
  if (!raw) return 1;
  const trimmed = raw.trim();
  if (trimmed.endsWith("%")) {
    return clamp(Number.parseFloat(trimmed.slice(0, -1)) / 100, 0, 1);
  }
  const n = Number.parseFloat(trimmed);
  return Number.isNaN(n) ? 1 : clamp(n, 0, 1);
}

function linearToSrgbChannel(c: number): number {
  const clamped = clamp(c, 0, 1);
  return clamped <= 0.0031308
    ? 12.92 * clamped
    : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
}

function oklchToRgba(L: number, C: number, Hdeg: number, a: number): RGBA {
  const hRad = (Hdeg * Math.PI) / 180;
  const okA = C * Math.cos(hRad);
  const okB = C * Math.sin(hRad);

  const l_ = L + 0.3963377774 * okA + 0.2158037573 * okB;
  const m_ = L - 0.1055613458 * okA - 0.0638541728 * okB;
  const s_ = L - 0.0894841775 * okA - 1.2914855480 * okB;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const linR = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const linG = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const linB = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

  return {
    r: Math.round(linearToSrgbChannel(linR) * 255),
    g: Math.round(linearToSrgbChannel(linG) * 255),
    b: Math.round(linearToSrgbChannel(linB) * 255),
    a
  };
}

export function parseColor(input: string): RGBA {
  const raw = input.trim().toLowerCase();

  // Hex: #rgb, #rgba, #rrggbb, #rrggbbaa
  if (raw.startsWith("#")) {
    const hex = raw.slice(1);
    if (/^[0-9a-f]{3}$/.test(hex)) {
      return {
        r: Number.parseInt(hex[0] + hex[0], 16),
        g: Number.parseInt(hex[1] + hex[1], 16),
        b: Number.parseInt(hex[2] + hex[2], 16),
        a: 1
      };
    }
    if (/^[0-9a-f]{4}$/.test(hex)) {
      return {
        r: Number.parseInt(hex[0] + hex[0], 16),
        g: Number.parseInt(hex[1] + hex[1], 16),
        b: Number.parseInt(hex[2] + hex[2], 16),
        a: Number.parseInt(hex[3] + hex[3], 16) / 255
      };
    }
    if (/^[0-9a-f]{6}$/.test(hex)) {
      return {
        r: Number.parseInt(hex.slice(0, 2), 16),
        g: Number.parseInt(hex.slice(2, 4), 16),
        b: Number.parseInt(hex.slice(4, 6), 16),
        a: 1
      };
    }
    if (/^[0-9a-f]{8}$/.test(hex)) {
      return {
        r: Number.parseInt(hex.slice(0, 2), 16),
        g: Number.parseInt(hex.slice(2, 4), 16),
        b: Number.parseInt(hex.slice(4, 6), 16),
        a: Number.parseInt(hex.slice(6, 8), 16) / 255
      };
    }
    throw new Error(`Invalid hex color: ${input}`);
  }

  // rgb(...) or rgba(...)
  const rgbMatch = /^rgba?\(([^)]+)\)$/.exec(raw);
  if (rgbMatch) {
    const inner = rgbMatch[1].trim();
    const slashSplit = inner.split("/");
    const channelsPart = slashSplit[0].trim();
    const alphaFromSlash = slashSplit[1];
    const tokens = channelsPart.includes(",")
      ? channelsPart.split(",").map((s) => s.trim())
      : channelsPart.split(/\s+/).map((s) => s.trim());

    if (tokens.length < 3) {
      throw new Error(`Invalid rgb/rgba color: ${input}`);
    }
    const parseChannel = (tok: string) => {
      if (tok.endsWith("%")) return clamp(Math.round((Number.parseFloat(tok) / 100) * 255), 0, 255);
      return clamp(Math.round(Number.parseFloat(tok)), 0, 255);
    };
    const alphaToken = alphaFromSlash ?? tokens[3];
    return {
      r: parseChannel(tokens[0]),
      g: parseChannel(tokens[1]),
      b: parseChannel(tokens[2]),
      a: parseAlpha(alphaToken)
    };
  }

  // oklch(L C H [/ alpha])
  const oklchMatch = /^oklch\(([^)]+)\)$/.exec(raw);
  if (oklchMatch) {
    const inner = oklchMatch[1].trim();
    const [lchPart, alphaPart] = inner.split("/");
    const tokens = lchPart.trim().split(/\s+/);
    if (tokens.length < 3) {
      throw new Error(`Invalid oklch color: ${input}`);
    }
    const rawL = tokens[0];
    const L = rawL.endsWith("%") ? Number.parseFloat(rawL) / 100 : Number.parseFloat(rawL);
    const C = Number.parseFloat(tokens[1]);
    const rawH = tokens[2];
    const H = rawH.endsWith("deg")
      ? Number.parseFloat(rawH)
      : rawH.endsWith("rad")
        ? (Number.parseFloat(rawH) * 180) / Math.PI
        : rawH.endsWith("turn")
          ? Number.parseFloat(rawH) * 360
          : Number.parseFloat(rawH);
    if ([L, C, H].some((n) => Number.isNaN(n))) {
      throw new Error(`Invalid oklch numeric values: ${input}`);
    }
    return oklchToRgba(clamp(L, 0, 1), Math.max(0, C), H, parseAlpha(alphaPart));
  }

  throw new Error(`Unsupported color format (use hex, rgb/rgba, or oklch): ${input}`);
}

export function rgbaToHex(c: RGBA): string {
  const hex2 = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  const base = `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}`;
  if (c.a < 1) {
    return `${base}${hex2(c.a * 255)}`;
  }
  return base;
}

export function compositeOver(fg: RGBA, bg: RGBA): RGBA {
  const a = clamp(fg.a, 0, 1);
  return {
    r: Math.round(fg.r * a + bg.r * (1 - a)),
    g: Math.round(fg.g * a + bg.g * (1 - a)),
    b: Math.round(fg.b * a + bg.b * (1 - a)),
    a: 1
  };
}

export function wcagLuminance(c: RGBA): number {
  const lin = (channel: number) => {
    const s = clamp(channel, 0, 255) / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
}

export function wcagContrastRatio(fg: RGBA, bg: RGBA): number {
  const l1 = wcagLuminance(fg);
  const l2 = wcagLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

/**
 * APCA-W3 (0.0.98G-4g) perceptual lightness contrast (Lc).
 * Positive Lc = dark text on light background (BoW).
 * Negative Lc = light text on dark background (WoB).
 */
export function apcaContrast(fg: RGBA, bg: RGBA): number {
  const sRco = 0.2126729;
  const sGco = 0.7151522;
  const sBco = 0.0721750;
  const blkThrs = 0.022;
  const blkClmp = 1.414;
  const deltaYmin = 0.0005;

  const normBG = 0.56;
  const normTXT = 0.57;
  const revBG = 0.65;
  const revTXT = 0.62;
  const scaleBoW = 1.14;
  const scaleWoB = 1.14;
  const loBoWoffset = 0.027;
  const loWoBoffset = 0.027;
  const loClip = 0.1;

  const toY = (c: RGBA) => {
    const rawY =
      Math.pow(clamp(c.r, 0, 255) / 255, 2.4) * sRco +
      Math.pow(clamp(c.g, 0, 255) / 255, 2.4) * sGco +
      Math.pow(clamp(c.b, 0, 255) / 255, 2.4) * sBco;
    return rawY > blkThrs ? rawY : rawY + Math.pow(blkThrs - rawY, blkClmp);
  };

  const txtY = toY(fg);
  const bgY = toY(bg);

  if (Math.abs(bgY - txtY) < deltaYmin) return 0;

  if (bgY > txtY) {
    const sapc = (Math.pow(bgY, normBG) - Math.pow(txtY, normTXT)) * scaleBoW;
    const lc = sapc < loClip ? 0 : (sapc - loBoWoffset) * 100;
    return Number(lc.toFixed(1));
  } else {
    const sapc = (Math.pow(bgY, revBG) - Math.pow(txtY, revTXT)) * scaleWoB;
    const lc = sapc > -loClip ? 0 : (sapc + loWoBoffset) * 100;
    return Number(lc.toFixed(1));
  }
}

export function auditColorAndContrast(input: ColorAuditInput): ColorAuditResult {
  const context: ContrastContext = input.context ?? "body";
  const rawFg = parseColor(input.foreground);
  const rawBg = parseColor(input.background);
  const effectiveBg: RGBA = rawBg.a < 1 ? compositeOver(rawBg, { r: 255, g: 255, b: 255, a: 1 }) : rawBg;
  const effectiveFg: RGBA = rawFg.a < 1 ? compositeOver(rawFg, effectiveBg) : rawFg;

  const cr = wcagContrastRatio(effectiveFg, effectiveBg);
  const lc = apcaContrast(effectiveFg, effectiveBg);
  const absLc = Number(Math.abs(lc).toFixed(1));
  const polarity = lc > 0 ? "dark-on-light" : lc < 0 ? "light-on-dark" : "neutral";

  const wcag = {
    contrastRatio: cr,
    aaNormal: cr >= 4.5,
    aaLarge: cr >= 3.0,
    aaUi: cr >= 3.0,
    aaaNormal: cr >= 7.0,
    aaaLarge: cr >= 4.5
  };

  const apca = {
    lc,
    absLc,
    polarity: polarity as "dark-on-light" | "light-on-dark" | "neutral",
    passesBody: absLc >= 75,
    passesContent: absLc >= 60,
    passesLargeOrUi: absLc >= 45,
    passesMinimum: absLc >= 30
  };

  const findings: ColorFinding[] = [];
  let passed = true;

  const bgLum = wcagLuminance(effectiveBg);
  const isDarkBg = bgLum < 0.2;
  const directionHint = isDarkBg
    ? "Increase foreground OKLCH lightness (L) toward 0.78–0.92 or darken the surface."
    : "Decrease foreground OKLCH lightness (L) toward 0.20–0.42 or lighten the surface.";

  if (context === "body") {
    if (!wcag.aaNormal) {
      passed = false;
      findings.push({
        rule: "wcag-aa-body",
        severity: "error",
        message: `Body text WCAG contrast is ${cr}:1 (requires >= 4.5:1 for AA).`,
        fix: directionHint
      });
    }
    if (!apca.passesContent) {
      passed = false;
      findings.push({
        rule: "apca-body-contrast",
        severity: "error",
        message: `APCA perceptual contrast is Lc ${lc} (|Lc| ${absLc} < 60 minimum for readable content; fluent body targets >= 75).`,
        fix: directionHint
      });
    } else if (!apca.passesBody) {
      findings.push({
        rule: "apca-fluent-body",
        severity: "warning",
        message: `APCA contrast is Lc ${lc} (|Lc| ${absLc} passes 60 content floor but sits below 75 fluent body target).`,
        fix: `Nudge foreground lightness slightly further from background to reach |Lc| >= 75.`
      });
    }
  } else if (context === "large-text") {
    if (!wcag.aaLarge) {
      passed = false;
      findings.push({
        rule: "wcag-aa-large",
        severity: "error",
        message: `Large text WCAG contrast is ${cr}:1 (requires >= 3.0:1 for AA).`,
        fix: directionHint
      });
    }
    if (!apca.passesLargeOrUi) {
      passed = false;
      findings.push({
        rule: "apca-large-text",
        severity: "error",
        message: `APCA perceptual contrast is Lc ${lc} (|Lc| ${absLc} < 45 for large display text).`,
        fix: directionHint
      });
    }
  } else if (context === "ui-control") {
    if (!wcag.aaUi) {
      passed = false;
      findings.push({
        rule: "wcag-aa-ui",
        severity: "error",
        message: `UI control WCAG contrast is ${cr}:1 (requires >= 3.0:1 for WCAG 2.2 non-text contrast).`,
        fix: directionHint
      });
    }
    if (!apca.passesLargeOrUi) {
      passed = false;
      findings.push({
        rule: "apca-ui-control",
        severity: "error",
        message: `APCA contrast is Lc ${lc} (|Lc| ${absLc} < 45 recommended for interactive UI control legibility).`,
        fix: directionHint
      });
    }
  }

  let surfaceElevation: ColorAuditResult["surfaceElevation"];
  if (input.surfaceBase) {
    const baseColor = parseColor(input.surfaceBase);
    const elevCr = wcagContrastRatio(effectiveBg, baseColor);
    const elevLc = Number(Math.abs(apcaContrast(effectiveBg, baseColor)).toFixed(1));
    const distinct = elevCr >= 1.15 || elevLc >= 5;
    surfaceElevation = {
      surfaceBase: input.surfaceBase,
      contrastRatio: elevCr,
      apcaAbsLc: elevLc,
      distinct
    };
    if (!distinct) {
      if (context === "surface-elevation") passed = false;
      findings.push({
        rule: "surface-elevation-separation",
        severity: context === "surface-elevation" ? "error" : "warning",
        message: `Elevated surface (${input.background}) barely separates from base (${input.surfaceBase}): CR ${elevCr}:1, APCA |Lc| ${elevLc}.`,
        fix: "Step elevated surface up by +0.04 to +0.06 OKLCH lightness and add a 1px translucent hairline border (rgba(255,255,255,0.08) in dark mode)."
      });
    }
  } else if (context === "surface-elevation") {
    const distinct = cr >= 1.15 || absLc >= 5;
    if (!distinct) {
      passed = false;
      findings.push({
        rule: "surface-elevation-separation",
        severity: "error",
        message: `Surface pair (${input.foreground} vs ${input.background}) has insufficient tonal separation: CR ${cr}:1, APCA |Lc| ${absLc}.`,
        fix: "Increase OKLCH lightness step between adjacent surfaces by at least 0.04 and pair with a 1px hairline border."
      });
    }
  }

  if (rawFg.a < 1) {
    findings.push({
      rule: "alpha-composited-foreground",
      severity: "info",
      message: `Foreground includes alpha (${Number(rawFg.a.toFixed(2))}); evaluated as composited ${rgbaToHex(effectiveFg)} over ${rgbaToHex(effectiveBg)}.`,
      fix: "Verify translucent text remains legible across every surface elevation it can sit on."
    });
  }

  return {
    passed,
    context,
    foreground: { input: input.foreground, hex: rgbaToHex(rawFg), rgba: rawFg },
    background: { input: input.background, hex: rgbaToHex(rawBg), rgba: rawBg },
    compositedForegroundHex: rgbaToHex(effectiveFg),
    wcag,
    apca,
    ...(surfaceElevation ? { surfaceElevation } : {}),
    findings
  };
}
