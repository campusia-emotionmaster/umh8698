/* ══ Retos de los 6 laboratorios de umh8698: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const lst = (arr, d = 0) => { const f = x => Number(x).toFixed(d); return {es: arr.map(x => f(x).replace('.', ',')).join('; '), en: arr.map(f).join(', '), pt: arr.map(x => f(x).replace('.', ',')).join('; ')}; };
const lstPc = arr => { const f = x => String(x); return {es: arr.map(x => f(x).replace('.', ',') + ' %').join('; '), en: arr.map(x => f(x) + ' %').join(', '), pt: arr.map(x => f(x).replace('.', ',') + ' %').join('; ')}; };
const pcn = (x, d = null) => { const f = fx(x, d === null ? (Number.isInteger(x) ? 0 : 1) : d); return {es: f.es + ' %', en: f.en + ' %', pt: f.pt + ' %'}; };
const mulx = x => { const f = fx(x, 1); return {es: '×' + f.es, en: '×' + f.en, pt: '×' + f.pt}; };
const letras = ['A', 'B', 'C'];


/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {formula: ['dbe', 'masa', 'pctc', 'hdesde'], acidez: ['frac', 'ph', 'base', 'razon'], cinetica: ['queda', 't12', 'tconv', 'arr'],
  rendim: ['limita', 'teor', 'rend', 'equiv'], cromato: ['rf', 'dist', 'mezcla', 'silice'], extrac: ['una', 'multi', 'extraido', 'recr']};
/* tema del programa que trabaja cada plantilla */
const _tm = (t, pl) => Object.fromEntries(['pre', ...pl].map(p => [p, t]));
const TEMA_PL = {formula: _tm('A1', PLANTILLAS.formula), acidez: _tm('A2', PLANTILLAS.acidez), cinetica: _tm('A3', PLANTILLAS.cinetica), rendim: _tm('B1', PLANTILLAS.rendim), cromato: _tm('B2', PLANTILLAS.cromato), extrac: _tm('B3', PLANTILLAS.extrac)};

/* tres cifras significativas con coma o punto según el idioma */
const sig3 = x => { const s = String(+Number(x).toPrecision(3)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const veces = (k, mayor = true) => ({es: `${k} veces ${mayor ? 'mayor' : 'menor'}`, en: `${k} times ${mayor ? 'higher' : 'lower'}`, pt: `${k} vezes ${mayor ? 'maior' : 'menor'}`});
const por = k => ({es: '×' + k, en: '×' + k, pt: '×' + k});
const eligeN = (r, a, n) => mezcla(a, r).slice(0, n);
/* notación científica con coma o punto según el idioma */
const _sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const cient = x => { const [m, e] = Number(x).toExponential(2).split('e'), ms = String(+m), ex = _sup(+e); return {es: `${ms.replace('.', ',')}·10${ex}`, en: `${ms}×10${ex}`, pt: `${ms.replace('.', ',')}·10${ex}`}; };


/* generadores: cada uno recibe el PRNG de su semilla y devuelve el reto como datos (tipo, opciones, respuesta, huecos del enunciado y de la solución).
   Las cifras salen siempre de src/nucleo.js. «clave» y «numeros» son lo que el tutor no puede decir. */
const GEN = {
  /* ── 1 · fórmula molecular ── */
  formula: (() => {
    const O = LABS.formula.op;
    const comp = r => { const c = entre(r, 6, 12), n = elige(r, [1, 2]), dbe = entre(r, 2, 6), h = hDesdeInsat(c, n, dbe); return {c, n, dbe, h}; };
    return {
      pre: r => { const k = elige(r, [1, 2, 3]);
        return {tipo: 'om', ...om(r, O.baja, [O.igual, O.sube, O.doble]), a: [k], solA: [k], clave: [O.baja], numeros: [k], data: {k}}; },
      dbe: r => { const d = comp(r), v = insaturacion({C: d.c, H: d.h, N: d.n});
        return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [d.c, d.h, d.n], solA: [d.c, d.h, d.n, v], numeros: [v], data: d}; },
      masa: r => { const c = entre(r, 6, 12), h = entre(r, 8, 22), o = elige(r, [1, 2, 3]), v = masaMolar({C: c, H: h, O: o});
        return {tipo: 'num', ok: v, tolAbs: 0.6, unidad: '', a: [c, h, o], solA: [c, h, o, nfr(v, 1)], numeros: [v], data: {c, h, o}}; },
      pctc: r => { const c = entre(r, 6, 12), h = entre(r, 8, 22), o = elige(r, [1, 2, 3]), M = masaMolar({C: c, H: h, O: o}), v = pctMasa({C: c, H: h, O: o}, 'C');
        return {tipo: 'num', ok: v, tolAbs: 0.4, unidad: '%', a: [c, h, o], solA: [c, h, o, nfr(M, 1), nfr(c * 12.01, 1), nfr(v, 1)], numeros: [v], data: {c, h, o}}; },
      hdesde: r => { const d = comp(r);
        return {tipo: 'num', ok: d.h, tolAbs: 0, unidad: '', a: [d.c, d.n, d.dbe], solA: [d.c, d.n, d.dbe, d.h], numeros: [d.h], data: d}; }
    };
  })(),

  /* ── 2 · acidez ── */
  acidez: (() => {
    const O = LABS.acidez.op;
    return {
      pre: r => { const pKa = elige(r, [3.5, 4, 4.5, 5]), dd = elige(r, [2, 3]), pH = pKa + dd;
        return {tipo: 'om', ...om(r, O.ion, [O.neutro, O.mitad, O.nada]), a: [nfr(pKa, 1), nfr(pH, 1)], solA: [nfr(pKa, 1), nfr(pH, 1), dd, 10 ** dd], clave: [O.ion], numeros: [10 ** dd], data: {pKa, dd}}; },
      frac: r => { const pKa = elige(r, [3.5, 4, 4.5, 5]), dd = elige(r, [-2, -1, 0, 1, 2]), pH = pKa + dd, v = fracAcidoIon(pKa, pH);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: '%', a: [nfr(pKa, 1), nfr(pH, 1)], solA: [nfr(pKa, 1), nfr(pH, 1), nfr(v, 1)], numeros: [v], data: {pKa, pH}}; },
      ph: r => { const pKa = elige(r, [3.5, 4, 4.5, 5]), q = elige(r, [10, 100, 1000]), v = pHDeRazon(pKa, q);
        return {tipo: 'num', ok: v, tolAbs: 0.05, unidad: '', a: [nfr(pKa, 1), q], solA: [nfr(pKa, 1), q, nfr(v, 1)], numeros: [v], data: {pKa, q}}; },
      base: r => { const pKaH = elige(r, [9, 9.5, 10, 10.5]), dd = elige(r, [-2, -1, 0, 1, 2]), pH = pKaH + dd, v = fracBaseProt(pKaH, pH);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: '%', a: [nfr(pKaH, 1), nfr(pH, 1)], solA: [nfr(pKaH, 1), nfr(pH, 1), nfr(v, 1)], numeros: [v], data: {pKaH, pH}}; },
      razon: r => { const pKa = elige(r, [3.5, 4, 4.5, 5]), dd = elige(r, [1, 2, 3]), pH = pKa + dd, v = razonIon(pKa, pH);
        return {tipo: 'num', ok: v, tolRel: 0.01, tolAbs: 0.5, unidad: '', a: [nfr(pKa, 1), nfr(pH, 1)], solA: [nfr(pKa, 1), nfr(pH, 1), nfr(v, 0)], numeros: [v], data: {pKa, pH}}; }
    };
  })(),

  /* ── 3 · cinética y temperatura ── */
  cinetica: (() => {
    const O = LABS.cinetica.op;
    return {
      pre: r => { const Ea = elige(r, [40, 50, 60, 70]), T1 = elige(r, [20, 25, 30, 40, 50]), T2 = T1 + 10, f = factorTemp(Ea, T1, T2);
        return {tipo: 'om', ...om(r, O.sube, [O.igual, O.baja, O.cien]), a: [Ea, T1, T2], solA: [Ea, T1, T2, nfr(f, 2)], clave: [O.sube], numeros: [f], data: {Ea, T1, T2}}; },
      queda: r => { const t12 = elige(r, [10, 15, 20, 30, 60]), n = elige(r, [2, 3, 4]), v = quedaPct(kDeT12(t12), n * t12);
        return {tipo: 'num', ok: v, tolAbs: 0.1, unidad: '%', a: [t12, n * t12], solA: [t12, n * t12, n, nfr(v, 2)], numeros: [v], data: {t12, n}}; },
      t12: r => { const k = elige(r, [0.01, 0.02, 0.05, 0.1, 0.2]), v = t12De(k);
        return {tipo: 'num', ok: v, tolAbs: 0.15, unidad: 'min', a: [nfr(k, 2)], solA: [nfr(k, 2), nfr(v, 1)], numeros: [v], data: {k}}; },
      tconv: r => { const k = elige(r, [0.01, 0.02, 0.05, 0.1, 0.2]), v = tConversion(k, 90);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: 'min', a: [nfr(k, 2)], solA: [nfr(k, 2), nfr(v, 1)], numeros: [v], data: {k}}; },
      arr: r => { const Ea = elige(r, [40, 50, 60, 80, 100]), T1 = elige(r, [20, 25, 30]), T2 = T1 + elige(r, [10, 20, 30]), f = factorTemp(Ea, T1, T2);
        return {tipo: 'num', ok: f, tolAbs: 0.05, tolRel: 0.02, unidad: '', a: [Ea, T1, T2], solA: [Ea, T1, T2, nfr(T1 + 273.15, 2), nfr(T2 + 273.15, 2), nfr(f, 2)], numeros: [f], data: {Ea, T1, T2}}; }
    };
  })(),

  /* ── 4 · rendimiento ── */
  rendim: (() => {
    const O = LABS.rendim.op;
    return {
      pre: r => { const nA = elige(r, [2, 3, 5, 6]), nB = elige(r, [4, 7, 8, 10]), v = Math.min(nA, nB);
        return {tipo: 'om', ...om(r, O.menos, [O.mas, O.pesado, O.suma]), a: [nA, nB], solA: [nA, nB, v], clave: [O.menos], numeros: [v], data: {nA, nB}}; },
      limita: r => { let nA, nB; do { nA = elige(r, [2, 3, 4, 5]); nB = elige(r, [4, 6, 7, 8, 10]); } while (nA === nB / 2); const v = limitante(nA, nB, 2);
        return {tipo: 'num', ok: v, tolAbs: 0.05, unidad: 'mmol', a: [nA, nB], solA: [nA, nB, nfr(nB / 2, 1), nfr(v, 1)], numeros: [v], data: {nA, nB}}; },
      teor: r => { const m = elige(r, [5, 10, 20]), MA = elige(r, [100, 125, 200, 250]), MP = elige(r, [150, 180, 240, 300]), n = m / MA, v = n * MP;
        return {tipo: 'num', ok: v, tolAbs: 0.05, tolRel: 0.01, unidad: 'g', a: [m, MA, MP], solA: [m, MA, MP, nfr(n, 3), nfr(v, 2)], numeros: [v], data: {m, MA, MP}}; },
      rend: r => { const teo = elige(r, [2, 4, 5, 8, 10]), q = elige(r, [0.5, 0.6, 0.7, 0.8, 0.9]), obt = teo * q, v = rendimientoPct(obt, teo);
        return {tipo: 'num', ok: v, tolAbs: 0.3, unidad: '%', a: [nfr(teo, 1), nfr(obt, 1)], solA: [nfr(teo, 1), nfr(obt, 1), nfr(v, 0)], numeros: [v], data: {teo, obt}}; },
      equiv: r => { const s = elige(r, [2, 5, 10]), M = elige(r, [100, 120, 150, 200]), eq = elige(r, [1.1, 1.2, 1.5, 2]), mg = Math.round(eq * s * M), mm = mg / M, v = equivalentes(mg, M, s);
        return {tipo: 'num', ok: v, tolAbs: 0.02, unidad: '', a: [s, mg, M], solA: [s, mg, M, nfr(mm, 2), nfr(v, 2)], numeros: [v], data: {s, mg, M}}; }
    };
  })(),

  /* ── 5 · cromatografía ── */
  cromato: (() => {
    const O = LABS.cromato.op;
    return {
      pre: r => { const rf = elige(r, [0.2, 0.3, 0.4]), q = elige(r, [9, 4, 3]);
        return {tipo: 'om', ...om(r, O.sube, [O.baja, O.igual, O.cero]), a: [nfr(rf, 2), q], solA: [nfr(rf, 2), q], clave: [O.sube], numeros: [rf], data: {rf, q}}; },
      rf: r => { const fr = elige(r, [40, 50, 60, 80]), rfv = elige(r, [0.2, 0.3, 0.4, 0.5, 0.6, 0.7]), d = fr * rfv, v = rfDe(d, fr);
        return {tipo: 'num', ok: v, tolAbs: 0.01, unidad: '', a: [nfr(d, 0), fr], solA: [nfr(d, 0), fr, nfr(v, 2)], numeros: [v], data: {d, fr}}; },
      dist: r => { const fr = elige(r, [40, 50, 60, 80]), rfv = elige(r, [0.2, 0.3, 0.4, 0.5, 0.6, 0.7]), v = distSpot(rfv, fr);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: 'mm', a: [nfr(rfv, 2), fr], solA: [nfr(rfv, 2), fr, nfr(v, 0)], numeros: [v], data: {rfv, fr}}; },
      mezcla: r => { const [a, b] = elige(r, [[9, 1], [4, 1], [3, 1], [1, 1], [7, 3]]), V = elige(r, [100, 200, 500]), v = volComponente(V, a, b);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: 'mL', a: [V, a, b], solA: [V, a, b, nfr(v, 0), nfr(V - v, 0)], numeros: [v], data: {V, a, b}}; },
      silice: r => { const m = elige(r, [0.5, 1, 2, 3, 5]), f = elige(r, [30, 40, 50, 100]), v = masaSilice(m, f);
        return {tipo: 'num', ok: v, tolAbs: 0.5, unidad: 'g', a: [nfr(m, 1), f], solA: [nfr(m, 1), f, nfr(v, 0)], numeros: [v], data: {m, f}}; }
    };
  })(),

  /* ── 6 · extracción y recristalización ── */
  extrac: (() => {
    const O = LABS.extrac.op;
    return {
      pre: r => { const K = elige(r, [2, 3, 4, 5]), Vt = elige(r, [60, 90, 120]), n = elige(r, [2, 3]), Vw = 100, multi = pctQueda(K, Vt, Vw, n), una = pctQueda(K, Vt, Vw, 1);
        return {tipo: 'om', ...om(r, O.varias, [O.una, O.igual, O.nada]), a: [Vt, n], solA: [Vt, n, nfr(multi, 1), nfr(una, 1)], clave: [O.varias], numeros: [multi, una], data: {K, Vt, n, Vw}}; },
      una: r => { const K = elige(r, [2, 3, 4, 5]), Vo = elige(r, [25, 50, 100]), Vw = elige(r, [50, 100]), f = quedaAcuosa(K, Vo, Vw), v = (1 - f) * 100;
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: '%', a: [K, Vo, Vw], solA: [K, Vo, Vw, nfr(f, 3), nfr(v, 1)], numeros: [v], data: {K, Vo, Vw}}; },
      multi: r => { const K = elige(r, [2, 3, 4, 5]), n = elige(r, [2, 3, 4]), Vp = elige(r, [20, 25, 30, 50]), Vw = elige(r, [50, 100]), v = pctQueda(K, Vp * n, Vw, n);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: '%', a: [K, n, Vw, Vp], solA: [K, n, Vw, Vp, nfr(v, 1)], numeros: [v], data: {K, n, Vw, Vp}}; },
      extraido: r => { const K = elige(r, [2, 3, 4, 5]), n = elige(r, [2, 3, 4]), Vp = elige(r, [20, 25, 30, 50]), Vw = elige(r, [50, 100]), q = pctQueda(K, Vp * n, Vw, n), v = 100 - q;
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: '%', a: [K, n, Vw, Vp], solA: [K, n, Vw, Vp, nfr(q, 1), nfr(v, 1)], numeros: [v], data: {K, n, Vw, Vp}}; },
      recr: r => { const m = elige(r, [2, 5, 10]), V = elige(r, [20, 30, 40, 50]), s = elige(r, [0.5, 1, 1.5, 2]), p = s * V / 100, v = recuperaCristal(m, V, s);
        return {tipo: 'num', ok: v, tolAbs: 0.03, unidad: 'g', a: [m, V, nfr(s, 1)], solA: [m, V, nfr(s, 1), nfr(p, 2), nfr(v, 2)], numeros: [v], data: {m, V, s}}; }
    };
  })()
};

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh8698-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh8698-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh8698)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento'],
  ['eventos[].lab', 'texto', 'Laboratorio (formula, acidez, cinetica, rendim, cromato, extrac)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (A1, A2, A3, B1, B2, B3)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
