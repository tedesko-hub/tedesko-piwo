import type { LMSPoint } from '../data/whoGrowthData';

/**
 * Linear interpolation between two LMS points
 */
function interpolateLMS(a: LMSPoint, b: LMSPoint, age: number): LMSPoint {
  const t = (age - a.age) / (b.age - a.age);
  return {
    age,
    L: a.L + t * (b.L - a.L),
    M: a.M + t * (b.M - a.M),
    S: a.S + t * (b.S - a.S),
  };
}

/**
 * Get interpolated LMS values for a given age (in months)
 */
export function getLMS(table: LMSPoint[], ageMonths: number): LMSPoint | null {
  if (table.length === 0) return null;

  // Exact match
  const exact = table.find((p) => p.age === Math.round(ageMonths));
  if (exact && Math.abs(exact.age - ageMonths) < 0.5) {
    // Use exact if close enough, but prefer interpolation for precision
  }

  // Out of range
  if (ageMonths < table[0].age) return null;
  if (ageMonths > table[table.length - 1].age) return null;

  // Find surrounding points
  let lo = table[0];
  let hi = table[table.length - 1];
  for (let i = 0; i < table.length - 1; i++) {
    if (table[i].age <= ageMonths && table[i + 1].age >= ageMonths) {
      lo = table[i];
      hi = table[i + 1];
      break;
    }
  }

  if (lo.age === hi.age) return lo;
  return interpolateLMS(lo, hi, ageMonths);
}

/**
 * Calculate Z-score using the LMS method
 * Z = ((X/M)^L - 1) / (L*S)   when |L| >= 0.01
 * Z = ln(X/M) / S              when |L| <  0.01
 */
export function calculateZScore(value: number, lms: LMSPoint): number {
  const { L, M, S } = lms;
  if (Math.abs(L) < 0.01) {
    return Math.log(value / M) / S;
  }
  return (Math.pow(value / M, L) - 1) / (L * S);
}

/**
 * Calculate value from Z-score using LMS
 * X = M * (1 + L*S*Z)^(1/L)   when |L| >= 0.01
 * X = M * exp(S*Z)             when |L| <  0.01
 */
export function valueFromZScore(z: number, lms: LMSPoint): number {
  const { L, M, S } = lms;
  if (Math.abs(L) < 0.01) {
    return M * Math.exp(S * z);
  }
  return M * Math.pow(1 + L * S * z, 1 / L);
}

/**
 * Standard Normal CDF (approximation – Horner's method)
 */
export function normCDF(z: number): number {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.sqrt(2);
  const t = 1 / (1 + p * x);
  const y =
    1 -
    ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
  return 0.5 * (1 + sign * y);
}

/**
 * Convert Z-score to percentile (%)
 */
export function zToPercentile(z: number): number {
  return normCDF(z) * 100;
}

/**
 * Standard Normal inverse CDF (percent-point function)
 * Uses rational approximation (Abramowitz & Stegun)
 */
export function normInvCDF(p: number): number {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  if (p === 0.5) return 0;

  const q = p < 0.5 ? p : 1 - p;
  const t = Math.sqrt(-2 * Math.log(q));
  const c0 = 2.515517, c1 = 0.802853, c2 = 0.010328;
  const d1 = 1.432788, d2 = 0.189269, d3 = 0.001308;
  const x =
    t - (c0 + c1 * t + c2 * t * t) / (1 + d1 * t + d2 * t * t + d3 * t * t * t);
  return p < 0.5 ? -x : x;
}

/**
 * Get SD lines for plotting (−3, −2, −1, 0, +1, +2, +3)
 */
export function getSDLines(table: LMSPoint[]): Record<string, { age: number; value: number }[]> {
  const lines: Record<string, { age: number; value: number }[]> = {
    sd3neg: [], sd2neg: [], sd1neg: [], p50: [], sd1pos: [], sd2pos: [], sd3pos: [],
  };

  table.forEach((lms) => {
    const keys = ['sd3neg', 'sd2neg', 'sd1neg', 'p50', 'sd1pos', 'sd2pos', 'sd3pos'];
    const zValues = [-3, -2, -1, 0, 1, 2, 3];
    keys.forEach((key, i) => {
      lines[key].push({ age: lms.age, value: valueFromZScore(zValues[i], lms) });
    });
  });

  return lines;
}

/**
 * Format Z-score for display
 */
export function formatZScore(z: number): string {
  if (isNaN(z)) return '—';
  const sign = z >= 0 ? '+' : '';
  return `${sign}${z.toFixed(2)}`;
}

/**
 * Z-score classification
 */
export function classifyZScore(z: number, type: 'height' | 'weight' | 'bmi' | 'hc' = 'height'): {
  label: string;
  color: string;
} {
  if (type === 'bmi') {
    if (z > 2)  return { label: 'Obesidade', color: '#ef4444' };
    if (z > 1)  return { label: 'Sobrepeso', color: '#f97316' };
    if (z >= -2) return { label: 'Normal', color: '#22c55e' };
    if (z >= -3) return { label: 'Magreza', color: '#eab308' };
    return { label: 'Magreza acentuada', color: '#ef4444' };
  }
  if (z > 3)  return { label: 'Muito acima do esperado', color: '#ef4444' };
  if (z > 2)  return { label: 'Acima do esperado', color: '#f97316' };
  if (z >= -2) return { label: 'Normal', color: '#22c55e' };
  if (z >= -3) return { label: 'Abaixo do esperado', color: '#eab308' };
  return { label: 'Muito abaixo do esperado', color: '#ef4444' };
}
