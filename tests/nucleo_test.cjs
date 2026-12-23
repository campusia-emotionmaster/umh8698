/* Pruebas de la lógica pura de umh8698:  node tests/nucleo_test.cjs
   Valores de referencia: cálculos a mano y fórmulas habituales (masa molar e insaturación, Henderson-Hasselbalch, cinética de primer orden y Arrhenius, moles, limitante y rendimiento, Rf y eluyentes, extracción y recristalización). */
const fs = require('fs'), vm = require('vm'), path = require('path');
const _m = {exports: {}}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/nucleo.js'), 'utf8'), {module: _m, Math, Number, String, isFinite, Infinity, Date, NaN, Array, Object, Set});
const N = _m.exports;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };
const cerca = (a, b, tol) => Math.abs(a - b) <= tol;



/* 1 · fórmula */
ok(cerca(N.masaMolar({C: 6, H: 12, O: 6}), 180.156, 0.01) && cerca(N.masaMolar({C: 2, H: 6, O: 1}), 46.069, 0.01), 'fórmula: masa molar de la glucosa y del etanol');
ok(N.insaturacion({C: 6, H: 6}) === 4 && N.insaturacion({C: 6, H: 14}) === 0 && N.insaturacion({C: 8, H: 10, N: 4, O: 2}) === 6 && N.insaturacion({C: 6, H: 5, Cl: 1}) === 4, 'fórmula: benceno 4, hexano 0, cafeína 6, clorobenceno 4');
ok(cerca(N.pctMasa({C: 2, H: 6, O: 1}, 'C'), 52.14, 0.05) && N.hDesdeInsat(6, 0, 4) === 6 && N.formulaValida({C: 6, H: 6}) && !N.formulaValida({C: 6, H: 7}), 'fórmula: % de C del etanol, H desde la insaturación y validez');
/* 2 · acidez */
ok(cerca(N.fracAcidoIon(4.76, 4.76), 50, 1e-9) && cerca(N.fracAcidoIon(4, 6), 99.0099, 1e-3) && cerca(N.fracAcidoIon(4, 2), 0.990, 1e-3), 'acidez: Henderson-Hasselbalch (50 %, 99 % y 1 %)');
ok(cerca(N.fracBaseProt(10, 8), 99.0099, 1e-3) && cerca(N.razonIon(4, 6), 100, 1e-9) && cerca(N.pHDeRazon(4.5, 100), 6.5, 1e-9), 'acidez: amina protonada, cociente y pH');
/* 3 · cinética */
ok(cerca(N.kDeT12(30), 0.023105, 1e-5) && cerca(N.t12De(N.kDeT12(30)), 30, 1e-9) && cerca(N.quedaPct(N.kDeT12(20), 60), 12.5, 1e-9) && cerca(N.tConversion(0.1, 90), 23.0259, 1e-3), 'cinética: k, vida media, 1/2ⁿ y tiempo al 90 %');
ok(cerca(N.factorTemp(50, 25, 35), 1.9, 0.1) && cerca(N.factorTemp(50, 25, 25), 1, 1e-9) && N.factorTemp(100, 25, 35) > N.factorTemp(50, 25, 35), 'cinética: Arrhenius (≈ 2 con 10 °C, más con mayor Ea)');
/* 4 · rendimiento */
ok(cerca(N.mmolDe(500, 125), 4, 1e-9) && N.limitante(3, 8, 2) === 3 && N.limitante(5, 8, 2) === 4 && cerca(N.masaProd(4, 180), 720, 1e-9), 'rendimiento: moles, limitante y masa de producto');
ok(cerca(N.rendimientoPct(3, 4), 75, 1e-9) && cerca(N.equivalentes(300, 100, 2), 1.5, 1e-9), 'rendimiento: porcentaje y equivalentes');
/* 5 · cromatografía */
ok(cerca(N.rfDe(15, 50), 0.3, 1e-9) && cerca(N.distSpot(0.3, 50), 15, 1e-9) && cerca(N.volComponente(200, 4, 1), 40, 1e-9) && cerca(N.volComponente(100, 7, 3), 30, 1e-9) && cerca(N.masaSilice(2, 50), 100, 1e-9), 'cromatografía: Rf, distancia, mezcla y sílice');
ok(N.separaBien(0.3, 0.45) && !N.separaBien(0.3, 0.35), 'cromatografía: criterio ΔRf ≥ 0,1');
/* 6 · extracción */
ok(cerca(N.quedaAcuosa(3, 50, 100), 0.4, 1e-9) && cerca(N.pctExtraido(3, 90, 100, 1), 72.973, 1e-3) && cerca(N.pctQueda(3, 90, 100, 3), (100 / 190) ** 3 * 100, 1e-9), 'extracción: fracción que queda y porcentaje extraído');
ok(N.pctExtraido(3, 90, 100, 3) > N.pctExtraido(3, 90, 100, 1) && N.pctExtraido(3, 90, 100, 6) > N.pctExtraido(3, 90, 100, 3) && cerca(N.recuperaCristal(5, 30, 1), 4.7, 1e-9) && N.recuperaCristal(1, 100, 5) === 0, 'extracción: más porciones extraen más; recristalización');

/* puntuación, dominio, ruta adaptativa, repaso espaciado y filtro del tutor (genéricos) */
ok(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 1) === 1 && cerca(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 0), -1 / 3, 1e-12) && N.puntuaItem({tipo: 'vf', ok: true}, false) === -1, 'puntuación con penalización (opción múltiple y V/F)');
ok(N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '16,3') === 1 && N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '17') === 0 && N.puntuaItem({tipo: 'num', ok: 100, tolRel: 0.05}, 104) === 1, 'respuesta numérica con tolerancia absoluta o relativa y coma decimal');
let p = N.BKT.p0; for (let i = 0; i < 5; i++) p = N.bkt(p, true, 0.25);
ok(p > 0.8 && N.bkt(0.5, false, 0.25) < 0.5 && N.conOlvido(0.9, 14) < 0.9 && cerca(N.conOlvido(0.9, 14), 0.2 + 0.7 / 2, 1e-12), 'BKT sube con aciertos, baja con fallos y se olvida con semivida de 14 días');
const dom = N.dominios([{tema: 'S1', ok: true, G: 0.25, ts: 1e9}, {tema: 'S1', ok: true, G: 0.25, ts: 1e9 + 1}], ['S1', 'S2'], 1e9 + 2);
ok(dom.S1.p > dom.S2.p && dom.S2.p === 0.2, 'dominio por tema');
const ms = [{id: 'a', temas: ['S1']}, {id: 'b', temas: ['S2']}], sm = N.siguienteMision(ms, dom, []);
ok(sm.id === 'b' && sm.motivo === 'pendiente_menor_dominio' && N.siguienteMision(ms, dom, ['a', 'b']).motivo === 'repaso_menor_dominio', 'ruta adaptativa: el tema menos dominado y su motivo');
ok(N.cajaNueva(1, true) === 2 && N.cajaNueva(5, true) === 5 && N.cajaNueva(4, false) === 1 && N.tocaRepasar({caja: 2, ts: 0}, 3 * 864e5) === true && N.tocaRepasar({caja: 3, ts: 0}, 3 * 864e5) === false, 'cajas de Leitner');
const f = N.filtraChivatazo('Piensa en el error estándar. La respuesta es 4,2. El valor 4.2 sale de dividir. ¿Qué pasa con n?', ['error estándar'], [4.2]);
ok(f.quitadas === 3 && f.texto === '¿Qué pasa con n?', 'el filtro quita las frases que revelan la respuesta (término, cifra y «la respuesta es»)');
ok(N.gananciaNorm(1, 2, 2) === 1 && N.gananciaNorm(2, 2, 2) === null && N.gananciaNorm(0, 1, 2) === 0.5, 'ganancia normalizada de Hake');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
