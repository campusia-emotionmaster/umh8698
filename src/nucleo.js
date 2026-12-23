/* ══ Núcleo de umh8698: lógica pura, sin DOM. Se prueba en Node (tests/nucleo_test.cjs).
   Todo lo que la app afirma con números sale de aquí, no de la IA. Los datos de los ejemplos son SIMULADOS y los modelos, simplificaciones
   docentes; la app lo dice en pantalla. ══ */

/* PRNG reproducible (mulberry32): misma semilla → mismos datos, mismos ensayos, mismos retos */
function prng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const redondea = (x, d = 2) => { const f = 10 ** d; return Math.round(x * f) / f; };

/* ── 1. Distribuciones: normal, t de Student y ji cuadrado (sin librerías; precisión ≈ 1e-12) ── */
const _LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
function lgamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
  x -= 1; let a = _LG[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += _LG[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
function gammp(a, x) {                                   // gamma incompleta regularizada inferior P(a, x)
  if (x <= 0) return 0;
  const g = Math.exp(-x + a * Math.log(x) - lgamma(a));
  if (x < a + 1) { let ap = a, sum = 1 / a, del = sum; for (let n = 0; n < 1000; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-16) break; } return sum * g; }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 1000; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-16) break; }
  return 1 - g * h;
}
const erf = x => x < 0 ? -gammp(0.5, x * x) : gammp(0.5, x * x);
const normCdf = z => 0.5 * (1 + erf(z / Math.SQRT2));
function normInv(p) {                                    // bisección sobre normCdf
  if (!(p > 0 && p < 1)) return p <= 0 ? -Infinity : Infinity;
  let lo = -12, hi = 12; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (normCdf(m) < p) lo = m; else hi = m; } return (lo + hi) / 2;
}
function betacf(a, b, x) {
  const FP = 1e-300; let c = 1, d = 1 - (a + b) * x / (a + 1); if (Math.abs(d) < FP) d = FP; d = 1 / d; let h = d;
  for (let m = 1; m <= 500; m++) {
    const m2 = 2 * m; let aa = m * (b - m) * x / ((a - 1 + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; h *= d * c;
    aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + 1 + m2));
    d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-16) break;
  }
  return h;
}
function betai(x, a, b) {                                // beta incompleta regularizada I_x(a, b)
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
}
const tCdf = (t, df) => { const p = 0.5 * betai(df / (df + t * t), df / 2, 0.5); return t > 0 ? 1 - p : p; };
const pT2 = (t, df) => betai(df / (df + t * t), df / 2, 0.5);        // p-valor bilateral
function tInv(p, df) { let lo = -1e5, hi = 1e5; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (tCdf(m, df) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
const tCrit = (df, nivel = 0.95) => tInv(1 - (1 - nivel) / 2, df);
const chi2Cdf = (x, df) => gammp(df / 2, x / 2);

/* ── 2. Estadística descriptiva (cuantiles como el tipo 7 de R, que es el valor por defecto de quantile()) ── */
const suma = a => a.reduce((x, y) => x + y, 0);
const media = a => a.length ? suma(a) / a.length : NaN;
const varianza = a => { const m = media(a); return a.length > 1 ? suma(a.map(x => (x - m) ** 2)) / (a.length - 1) : NaN; };
const dt = a => Math.sqrt(varianza(a));
function cuantil(a, p) { const b = a.slice().sort((x, y) => x - y), h = (b.length - 1) * p, i = Math.floor(h); return b[i] + (h - i) * ((i + 1 < b.length ? b[i + 1] : b[i]) - b[i]); }
const mediana = a => cuantil(a, 0.5);
const iqr = a => cuantil(a, 0.75) - cuantil(a, 0.25);
function resumen(a) {
  const m = media(a), s = dt(a), n = a.length;
  return {n, media: m, mediana: mediana(a), dt: s, q1: cuantil(a, 0.25), q3: cuantil(a, 0.75), iqr: iqr(a), min: Math.min(...a), max: Math.max(...a),
    sesgo: s > 0 ? suma(a.map(x => ((x - m) / s) ** 3)) * n / ((n - 1) * (n - 2)) : 0};
}
function normal(r) { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }

/* regresión lineal por mínimos cuadrados (con error estándar de la regresión) */
function regresion(x, y) {
  const n = x.length, mx = media(x), my = media(y); let sxx = 0, sxy = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); syy += (y[i] - my) ** 2; }
  const b = sxy / sxx, a = my - b * mx, sse = Math.max(0, syy - b * sxy), s = n > 2 ? Math.sqrt(sse / (n - 2)) : NaN;
  return {n, a, b, r2: syy ? 1 - sse / syy : 1, s, sb: s / Math.sqrt(sxx), sa: s * Math.sqrt(1 / n + mx * mx / sxx)};
}

/* ── 3. Curvas dosis–respuesta: Hill, inversa, IC50 por interpolación, viabilidad y progresión geométrica de concentraciones ── */
const inhibicion = (A0, A) => (A0 - A) / A0 * 100;
const hill = (c, ic50, h = 1, emax = 100) => emax * c ** h / (ic50 ** h + c ** h);    // % de efecto a la concentración c
const hillInv = (e, ic50, h = 1, emax = 100) => ic50 * (e / (emax - e)) ** (1 / h);   // concentración que da el efecto e
function ic50Interp(conc, efecto) {                                                  // interpolación lineal en log(c) entre los dos puntos que rodean el 50 %
  for (let i = 1; i < conc.length; i++) {
    const e0 = efecto[i - 1], e1 = efecto[i];
    if ((e0 - 50) * (e1 - 50) <= 0 && e0 !== e1) { const f = (50 - e0) / (e1 - e0); return 10 ** (Math.log10(conc[i - 1]) + f * (Math.log10(conc[i]) - Math.log10(conc[i - 1]))); }
  }
  return null;
}
const viabHill = (c, cc50, h = 1) => 100 - hill(c, cc50, h);
const concsLog = (c0, n = 6, f = 2) => Array.from({length: n}, (_, i) => c0 * f ** i);


/* ── 1. Fórmula molecular: masa molar, composición y grados de insaturación ── */
const MASAS_AT = {C: 12.011, H: 1.008, N: 14.007, O: 15.999, S: 32.06, F: 18.998, Cl: 35.45, Br: 79.904};
const masaMolar = f => Object.entries(f).reduce((a, [el, n]) => a + n * MASAS_AT[el], 0);
const pctMasa = (f, el) => (f[el] || 0) * MASAS_AT[el] / masaMolar(f) * 100;
const insaturacion = f => (2 * (f.C || 0) + 2 + (f.N || 0) - (f.H || 0) - (f.F || 0) - (f.Cl || 0) - (f.Br || 0)) / 2;   // anillos + dobles enlaces + 2 × triples
const hDesdeInsat = (c, n, dbe) => 2 * c + 2 + n - 2 * dbe;
const formulaValida = f => Number.isInteger(insaturacion(f)) && insaturacion(f) >= 0;
/* ── 2. Acidez: ionización de ácidos y aminas según el pH ── */
const fracAcidoIon = (pKa, pH) => 1 / (1 + 10 ** (pKa - pH)) * 100;                    // % como anión (A⁻)
const fracBaseProt = (pKaH, pH) => 1 / (1 + 10 ** (pH - pKaH)) * 100;                  // % como catión (BH⁺)
const razonIon = (pKa, pH) => 10 ** (pH - pKa);                                         // [A⁻]/[HA]
const pHDeRazon = (pKa, razon) => pKa + Math.log10(razon);
/* ── 3. Reactividad en el tiempo: cinética de primer orden y temperatura ── */
const R_GAS = 8.314;
const kDeT12 = t12 => Math.LN2 / t12;
const t12De = k => Math.LN2 / k;
const quedaPct = (k, t) => 100 * Math.exp(-k * t);
const tConversion = (k, conv) => -Math.log(1 - conv / 100) / k;
const factorTemp = (EakJ, T1C, T2C) => Math.exp(EakJ * 1000 / R_GAS * (1 / (T1C + 273.15) - 1 / (T2C + 273.15)));
/* ── 4. Rendimiento: moles, reactivo limitante, rendimiento teórico y porcentaje ── */
const mmolDe = (mg, M) => mg / M;
const limitante = (nA, nB, coefB = 1) => Math.min(nA, nB / coefB);                      // mmol de producto (A + coefB·B → P)
const masaProd = (nmmol, MP) => nmmol * MP;                                             // mg
const rendimientoPct = (obt, teo) => obt / teo * 100;
const equivalentes = (mgReact, Mreact, mmolSustrato) => mgReact / Mreact / mmolSustrato;
/* ── 5. Cromatografía en capa fina y en columna ── */
const rfDe = (dSpot, dFrente) => dSpot / dFrente;
const distSpot = (rf, dFrente) => rf * dFrente;
const volComponente = (Vtot, a, b) => Vtot * b / (a + b);                               // mL del componente b en una mezcla a:b
const masaSilice = (mCrudo, factor) => mCrudo * factor;
const separaBien = (rf1, rf2) => Math.abs(rf1 - rf2) >= 0.1;                            // criterio docente
/* ── 6. Extracción líquido-líquido y recristalización ── */
const quedaAcuosa = (K, Vo, Vw) => Vw / (Vw + K * Vo);                                  // fracción que queda en el agua tras una extracción (K = Corg/Cagua)
const pctExtraido = (K, Vtot, Vw, n) => (1 - quedaAcuosa(K, Vtot / n, Vw) ** n) * 100;
const pctQueda = (K, Vtot, Vw, n) => quedaAcuosa(K, Vtot / n, Vw) ** n * 100;
const recuperaCristal = (m, V, sFria) => Math.max(0, m - sFria * V / 100);              // g recuperados (sFria en g por 100 mL)

/* ── 12. Puntuación de los retos ──
   V/F: +1 acierto, −1 error, 0 sin responder. Opción múltiple con n opciones: +1, −1/(n−1), 0 (como los exámenes de opción múltiple con penalización).
   Emparejar: +1 / 0. «num» (respuesta numérica con tolerancia): +1 / 0. «pos»: +1 / 0. */
const nOpc = item => Array.isArray(item.opc) ? item.opc.length : item.opc && item.opc.es ? item.opc.es.length : 0;
function numOk(item, resp) {
  const v = typeof resp === 'number' ? resp : parseFloat(String(resp).replace(',', '.'));
  if (!isFinite(v)) return false;
  const tol = item.tolAbs !== undefined ? item.tolAbs : Math.abs(item.ok) * (item.tolRel !== undefined ? item.tolRel : 0.05);
  return Math.abs(v - item.ok) <= tol + 1e-9;
}
function puntuaItem(item, resp) {
  if (resp === null || resp === undefined || resp === '') return 0;
  if (item.tipo === 'vf') return resp === item.ok ? 1 : -1;
  if (item.tipo === 'om') return resp === item.ok ? 1 : -1 / (nOpc(item) - 1);
  if (item.tipo === 'emp') { const tot = item.pares.length, bien = item.pares.filter((p, i) => resp[i] === i).length; return bien === tot ? 1 : 0; }
  if (item.tipo === 'comp' || item.tipo === 'pos') return resp === item.ok ? 1 : 0;
  if (item.tipo === 'num') return numOk(item, resp) ? 1 : 0;
  return 0;
}
const esCorrecta = (item, resp) => puntuaItem(item, resp) === 1;

/* ── 13. Modelo de dominio por tema: BKT simplificado con olvido ──
   p = probabilidad de dominio. Acierto/fallo actualizan con deslizamiento (S) y adivinanza (G) del tipo de ítem; luego aprendizaje (T).
   Olvido: con el paso de los días p decae hacia el valor inicial (semivida de 14 días). */
const BKT = {p0: 0.2, T: 0.15, S: 0.1, semivida: 14};
const adivina = item => item.tipo === 'vf' ? 0.5 : item.tipo === 'om' ? 1 / nOpc(item) : item.tipo === 'pos' ? 1 / 8 : item.tipo === 'num' ? 0.02 : 0.1;
function bkt(p, ok, G) {
  const S = BKT.S, post = ok ? p * (1 - S) / (p * (1 - S) + (1 - p) * G) : p * S / (p * S + (1 - p) * (1 - G));
  return clamp(post + (1 - post) * BKT.T, 0.01, 0.99);
}
function conOlvido(p, dias) { if (!(dias > 0)) return p; const f = 0.5 ** (dias / BKT.semivida); return BKT.p0 + (p - BKT.p0) * f; }
/* dominio actual de cada tema a partir del historial de respuestas [{tema, ok, G, ts}] (ordenado por ts) */
function dominios(hist, temas, ahora = Date.now()) {
  const d = {}; temas.forEach(t => d[t] = {p: BKT.p0, n: 0, ultimo: 0});
  for (const h of hist) { const x = d[h.tema]; if (!x) continue; if (x.ultimo) x.p = conOlvido(x.p, (h.ts - x.ultimo) / 864e5); x.p = bkt(x.p, h.ok, h.G); x.n++; x.ultimo = h.ts; }
  for (const k in d) if (d[k].ultimo) d[k].p = conOlvido(d[k].p, (ahora - d[k].ultimo) / 864e5);
  return d;
}
/* siguiente misión: la del tema con menos dominio entre las no completadas; si todas están hechas, la de dominio más bajo (repaso espaciado).
   Devuelve el motivo para enseñárselo al estudiante. */
function siguienteMision(misiones, dom, hechas) {
  const pend = misiones.filter(m => !hechas.includes(m.id)), base = pend.length ? pend : misiones;
  const conP = base.map(m => ({m, p: Math.min(...m.temas.map(t => dom[t] ? dom[t].p : BKT.p0))})).sort((a, b) => a.p - b.p || misiones.indexOf(a.m) - misiones.indexOf(b.m));
  if (!conP.length) return null;
  return {id: conP[0].m.id, p: conP[0].p, motivo: pend.length ? 'pendiente_menor_dominio' : 'repaso_menor_dominio'};
}
/* reparto Leitner para el entrenador: caja 1..5, intervalos en días */
const LEITNER = [0, 1, 2, 4, 8, 16];
function cajaNueva(caja, ok) { return ok ? Math.min(5, (caja || 1) + 1) : 1; }
function tocaRepasar(c, ahora = Date.now()) { return !c || (ahora - c.ts) / 864e5 >= LEITNER[c.caja]; }

/* ── 14. Tutor: filtro de chivatazos. Se eliminan las frases que contengan la respuesta (término o cifra) ── */
const _n = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function filtraChivatazo(texto, prohibidos = [], numeros = []) {
  const frases = String(texto || '').split(/(?<=[.!?¿¡\n])\s+/);
  let quitadas = 0;
  const ok = frases.filter(f => {
    const nf = _n(f);
    const malT = prohibidos.some(p => p && _n(p).length > 2 && nf.includes(_n(p)));
    const malN = numeros.some(x => { const v = Number(x); if (!isFinite(v) || v === 0) return false; return (f.match(/\d+(?:[.,]\d+)?/g) || []).some(m => Math.abs(parseFloat(m.replace(',', '.')) - v) / Math.abs(v) < 0.02); });
    const malO = /\b(opci[oó]n|option|op[cç][aã]o)\s*[a-e1-5]\b|\b(la|the|a)\s+respuesta\s+(correcta\s+)?es\b|\bthe\s+(correct\s+)?answer\s+is\b|\ba\s+resposta\s+(correta\s+)?[eé]\b/i.test(f);
    if (malT || malN || malO) { quitadas++; return false; } return true;
  });
  return {texto: ok.join(' ').trim(), quitadas};
}

/* ── 15. Ganancia de aprendizaje normalizada (Hake): g = (post − pre) / (máx − pre) ── */
function gananciaNorm(pre, post, max) { if (max - pre <= 0) return null; return redondea((post - pre) / (max - pre), 2); }


if (typeof module !== 'undefined') module.exports = {prng, clamp, redondea, lgamma, gammp, erf, normCdf, normInv, betai, tCdf, pT2, tInv, tCrit, chi2Cdf, suma, media, varianza, dt, cuantil, mediana, iqr, resumen, normal,
  regresion, inhibicion, hill, hillInv, ic50Interp, viabHill, concsLog,
  MASAS_AT, masaMolar, pctMasa, insaturacion, hDesdeInsat, formulaValida,
  fracAcidoIon, fracBaseProt, razonIon, pHDeRazon,
  R_GAS, kDeT12, t12De, quedaPct, tConversion, factorTemp,
  mmolDe, limitante, masaProd, rendimientoPct, equivalentes,
  rfDe, distSpot, volComponente, masaSilice, separaBien,
  quedaAcuosa, pctExtraido, pctQueda, recuperaCristal,
  nOpc, numOk, puntuaItem, esCorrecta, BKT, adivina, bkt, conOlvido, dominios, siguienteMision, LEITNER, cajaNueva, tocaRepasar, filtraChivatazo, gananciaNorm};
