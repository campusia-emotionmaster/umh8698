/* Pruebas de los retos (generación y corrección por código), de las láminas y del panel del profesorado:  node tests/retos_test.cjs
   Carga curriculum.js, labs.js, nucleo.js y retos.js en un mismo contexto, como hace el navegador. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['curriculum.js', 'labs.js', 'nucleo.js', 'retos.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n;\n');
const ctx = vm.createContext({module: {exports: {}}, Math, Number, String, JSON, Object, Array, Set, Date, isFinite, Infinity, NaN, parseFloat, Error});
vm.runInContext(src + '\n;globalThis.X = {LABS, MISIONES, TEMAS, RA, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, agrega, validaLabs, validaRegistro, DICCIONARIO, ESQUEMA, fracAcidoIon, fracBaseProt, insaturacion, formulaValida, factorTemp, pctExtraido};', ctx);
const X = ctx.X;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };

/* rellena una plantilla como lo hará la interfaz (para comprobar que no quedan huecos sin rellenar) */
const rt = (x, l) => x === null || x === undefined ? '' : typeof x === 'number' ? String(x) : typeof x === 'string' ? x : Array.isArray(x) ? x.map(y => rt(y, l)).join(' · ')
  : x.j ? x.j.map(y => rt(y, l)).join('; ') : x.t ? fill(x.t[l], x.a, l) : x[l] !== undefined ? x[l] : JSON.stringify(x);
const fill = (s, a, l) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);

const labs = Object.keys(X.PLANTILLAS);
ok(labs.length === 6 && labs.every(l => X.MISIONES.some(m => m.id === l)), '6 laboratorios, uno por misión');
const temas = new Set(X.TEMAS.map(t => t.id));
let estructura = true, huecos = [], deterministas = true, unica = true, correctaPasa = true, malaFalla = true, total = 0;
for (const lab of labs) for (const pl of ['pre', ...X.PLANTILLAS[lab]]) {
  const T = X.LABS[lab].retos[pl];
  if (!T || !T.enun || !T.sol || !Array.isArray(T.pistas) || !T.pistas.length) { estructura = false; console.log('  falta texto', lab, pl); continue; }
  for (let s = 1; s <= 150; s++) {
    total++;
    const r = X.nuevoReto(lab, pl, s * 7919);
    if (JSON.stringify(r) !== JSON.stringify(X.nuevoReto(lab, pl, s * 7919))) deterministas = false;
    if (!temas.has(r.tema)) { estructura = false; console.log('  tema desconocido', lab, pl, r.tema); }
    for (const l of ['es', 'en', 'pt']) {
      const textos = [fill(T.enun[l], r.a, l), fill(T.sol[l], r.solA, l), ...T.pistas.map(p => fill(p[l], r.pistaA, l)), ...(r.opc || []).map(o => rt(o, l))];
      textos.forEach(t => { if (/\{\d+\}|undefined|NaN|\[object/.test(t)) huecos.push(`${lab}.${pl} ${l}: ${t.slice(0, 90)}`); });
    }
    if (r.tipo === 'om') {
      const ops = r.opc.map(o => rt(o, 'es'));
      if (new Set(ops).size !== ops.length || r.ok < 0 || r.ok >= ops.length) { unica = false; console.log('  opciones repetidas o sin correcta', lab, pl, ops); }
      if (!X.corrige(r, r.ok).ok) correctaPasa = false;
      if (X.corrige(r, (r.ok + 1) % ops.length).ok) { malaFalla = false; console.log("  acepta mal om", lab, pl); }
    } else if (r.tipo === 'num') {
      if (!X.corrige(r, r.ok).ok || !X.corrige(r, String(r.ok).replace('.', ',')).ok) correctaPasa = false;
      if (X.corrige(r, r.ok + Math.max(Math.abs(r.ok), 1) * 0.6 + 1).ok) { malaFalla = false; console.log("  acepta mal", lab, pl, r.ok); }
    } else if (r.tipo === 'vf') { if (!X.corrige(r, r.ok).ok || X.corrige(r, !r.ok).ok) correctaPasa = false; }
    else if (r.tipo === 'pos') { if (!X.corrige(r, r.ok).ok || X.corrige(r, 'nada').ok) correctaPasa = false; }
    else if (r.tipo === 'emp') { if (!X.corrige(r, r.pares.map((_x, i) => i)).ok || X.corrige(r, [1, 0, 2, 3]).ok) correctaPasa = false; }
  }
}
ok(estructura, 'cada plantilla tiene enunciado, solución y pistas, y su tema existe');
ok(!huecos.length, `${total} retos × 3 idiomas sin huecos sin rellenar` + (huecos.length ? '\n   ' + huecos.slice(0, 6).join('\n   ') : ''));
ok(deterministas, 'misma semilla → mismo reto');
ok(unica, 'opción múltiple: opciones distintas y una correcta');
ok(correctaPasa, 'la respuesta correcta se acepta (también con coma decimal)');
ok(malaFalla, 'una respuesta incorrecta se rechaza');


/* verdades de dominio que el generador debe respetar */
const bucle = (n, f) => { for (let sd = 1; sd <= n; sd++) if (!f(sd)) return false; return true; };
const gen = (lab, pl, sd) => X.nuevoReto(lab, pl, sd);
const cerca = (a, b, t) => Math.abs(a - b) <= t;
/* 1 · fórmula */
ok(bucle(150, sd => { const r = gen('formula', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'It falls by k units' && d.k >= 1; }), 'fórmula: cada H₂ baja el grado de insaturación en una unidad');
ok(bucle(200, sd => { const r = gen('formula', 'dbe', sd), d = r.data; return r.ok === (2 * d.c + 2 + d.n - d.h) / 2 && Number.isInteger(r.ok) && r.ok >= 2 && d.h > 0; }), 'fórmula: insaturación entera y positiva');
ok(bucle(200, sd => { const r = gen('formula', 'masa', sd), d = r.data; return cerca(r.ok, 12.011 * d.c + 1.008 * d.h + 15.999 * d.o, 1e-9); }) && bucle(200, sd => { const r = gen('formula', 'pctc', sd), d = r.data, M = 12.011 * d.c + 1.008 * d.h + 15.999 * d.o; return cerca(r.ok, 12.011 * d.c / M * 100, 1e-9) && r.ok > 40 && r.ok < 90; }), 'fórmula: masa molar y % de carbono');
ok(bucle(200, sd => { const r = gen('formula', 'hdesde', sd), d = r.data; return r.ok === 2 * d.c + 2 + d.n - 2 * d.dbe && X.insaturacion({C: d.c, H: r.ok, N: d.n}) === d.dbe; }), 'fórmula: H desde la insaturación (ida y vuelta)');
ok(X.formulaValida({C: 6, H: 6}) && !X.formulaValida({C: 6, H: 15}) && !X.formulaValida({C: 2, H: 8}), 'fórmula: validez de la fórmula');
/* 2 · acidez */
ok(bucle(150, sd => { const r = gen('acidez', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'Almost all ionised (as the anion)' && X.fracAcidoIon(d.pKa, d.pKa + d.dd) > 98; }), 'acidez: con el pH dos unidades sobre el pKa el ácido está casi todo ionizado');
ok(bucle(200, sd => { const r = gen('acidez', 'frac', sd), d = r.data; return cerca(r.ok, 100 / (1 + 10 ** (d.pKa - d.pH)), 1e-9); }), 'acidez: % ionizado del ácido');
ok(bucle(200, sd => { const r = gen('acidez', 'ph', sd), d = r.data; return cerca(r.ok, d.pKa + Math.log10(d.q), 1e-9); }), 'acidez: pH a partir del cociente');
ok(bucle(200, sd => { const r = gen('acidez', 'base', sd), d = r.data; return cerca(r.ok, 100 / (1 + 10 ** (d.pH - d.pKaH)), 1e-9); }) && bucle(200, sd => { const r = gen('acidez', 'razon', sd), d = r.data; return cerca(r.ok, 10 ** (d.pH - d.pKa), 1e-6) && r.ok >= 10; }), 'acidez: amina protonada y cociente de formas');
ok(cerca(X.fracAcidoIon(5, 5), 50, 1e-9) && cerca(X.fracBaseProt(9, 9), 50, 1e-9) && cerca(X.fracAcidoIon(4, 6) + X.fracAcidoIon(4, 2), 100, 1e-6 * 100 + 1.1), 'acidez: simetría alrededor del pKa');
/* 3 · cinética */
ok(bucle(150, sd => { const r = gen('cinetica', 'pre', sd), d = r.data, f = X.factorTemp(d.Ea, d.T1, d.T2); return r.opc[r.ok].en === 'It rises about 1.5 to 3 times' && f > 1.5 && f < 3; }), 'cinética: 10 °C de más multiplican la velocidad por 1,5 a 3');
ok(bucle(200, sd => { const r = gen('cinetica', 'queda', sd), d = r.data; return cerca(r.ok, 100 / 2 ** d.n, 1e-9); }), 'cinética: tras n vidas medias queda 1/2ⁿ');
ok(bucle(200, sd => { const r = gen('cinetica', 't12', sd), d = r.data; return cerca(r.ok, Math.LN2 / d.k, 1e-9); }) && bucle(200, sd => { const r = gen('cinetica', 'tconv', sd), d = r.data; return cerca(r.ok, Math.log(10) / d.k, 1e-9); }), 'cinética: vida media y tiempo al 90 %');
ok(bucle(200, sd => { const r = gen('cinetica', 'arr', sd), d = r.data; return cerca(r.ok, Math.exp(d.Ea * 1000 / 8.314 * (1 / (d.T1 + 273.15) - 1 / (d.T2 + 273.15))), 1e-9) && r.ok > 1; }), 'cinética: Arrhenius');
/* 4 · rendimiento */
ok(bucle(150, sd => { const r = gen('rendim', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'The reagent with fewer moles (according to its coefficient)' && d.nA !== d.nB; }), 'rendimiento: limita el reactivo con menos moles');
ok(bucle(200, sd => { const r = gen('rendim', 'limita', sd), d = r.data; return cerca(r.ok, Math.min(d.nA, d.nB / 2), 1e-9) && d.nA !== d.nB / 2; }), 'rendimiento: limitante con coeficiente 2');
ok(bucle(200, sd => { const r = gen('rendim', 'teor', sd), d = r.data; return cerca(r.ok, d.m / d.MA * d.MP, 1e-9); }) && bucle(200, sd => { const r = gen('rendim', 'rend', sd), d = r.data; return cerca(r.ok, d.obt / d.teo * 100, 1e-9) && r.ok < 100; }), 'rendimiento: teórico y porcentaje');
ok(bucle(200, sd => { const r = gen('rendim', 'equiv', sd), d = r.data; return cerca(r.ok, d.mg / d.M / d.s, 1e-9) && Number.isInteger(d.mg) && r.ok > 1; }), 'rendimiento: equivalentes');
/* 5 · cromatografía */
ok(bucle(150, sd => { const r = gen('cromato', 'pre', sd); return r.opc[r.ok].en === 'It rises (the Rf increases)'; }), 'cromatografía: un eluyente más polar sube el Rf');
ok(bucle(200, sd => { const r = gen('cromato', 'rf', sd), d = r.data; return cerca(r.ok, d.d / d.fr, 1e-9) && r.ok > 0 && r.ok < 1; }) && bucle(200, sd => { const r = gen('cromato', 'dist', sd), d = r.data; return cerca(r.ok, d.rfv * d.fr, 1e-9); }), 'cromatografía: Rf y distancia');
ok(bucle(200, sd => { const r = gen('cromato', 'mezcla', sd), d = r.data; return cerca(r.ok, d.V * d.b / (d.a + d.b), 1e-9) && Number.isInteger(r.ok); }) && bucle(200, sd => { const r = gen('cromato', 'silice', sd), d = r.data; return cerca(r.ok, d.m * d.f, 1e-9); }), 'cromatografía: mezcla de eluyentes (volúmenes enteros) y sílice');
/* 6 · extracción */
ok(bucle(150, sd => { const r = gen('extrac', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'Several small portions extract more' && X.pctExtraido(d.K, d.Vt, d.Vw, d.n) > X.pctExtraido(d.K, d.Vt, d.Vw, 1); }), 'extracción: varias porciones extraen más que una');
ok(bucle(200, sd => { const r = gen('extrac', 'una', sd), d = r.data; return cerca(r.ok, (1 - d.Vw / (d.Vw + d.K * d.Vo)) * 100, 1e-9); }), 'extracción: % extraído con una porción');
ok(bucle(200, sd => { const r = gen('extrac', 'multi', sd), d = r.data; return cerca(r.ok, (d.Vw / (d.Vw + d.K * d.Vp)) ** d.n * 100, 1e-9); }) && bucle(200, sd => { const r = gen('extrac', 'extraido', sd), d = r.data; return cerca(r.ok, 100 - (d.Vw / (d.Vw + d.K * d.Vp)) ** d.n * 100, 1e-9); }), 'extracción: queda y extraído tras n porciones');
ok(bucle(200, sd => { const r = gen('extrac', 'recr', sd), d = r.data; return cerca(r.ok, d.m - d.s * d.V / 100, 1e-9) && r.ok > 0; }), 'extracción: recuperación en la recristalización');
ok(Object.keys(X.PLANTILLAS).every(l => X.PLANTILLAS[l].length >= 4), 'cada laboratorio tiene al menos 4 plantillas de práctica');
ok(X.MISIONES.every(m => X.TEMA_PL[m.id].pre && m.temas.every(t => X.TEMAS.some(x => x.id === t))) && X.TEMAS.every(t => t.ra.every(a => X.RA.some(r => r.id === a))), 'currículo coherente: misiones, temas y objetivos existen');

/* ruta dentro del laboratorio (Leitner + intercalado) */
const ahora = Date.UTC(2026, 11, 15);
const e1 = X.eligePlantilla('formula', {}, null, ahora); ok(e1.pl === 'dbe' && e1.motivo === 'nueva', 'primera plantilla: la primera nueva');
const caj = {'formula.dbe': {caja: 3, ts: ahora}, 'formula.masa': {caja: 1, ts: ahora - 2 * 864e5}};
ok(X.eligePlantilla('formula', caj, 'masa', ahora).pl !== 'proy', 'intercalado: no repite la plantilla anterior');
ok(X.eligePlantilla('formula', {'formula.dbe': {caja: 2, ts: ahora}, 'formula.masa': {caja: 2, ts: ahora}, 'formula.pctc': {caja: 2, ts: ahora}, 'formula.hdesde': {caja: 2, ts: ahora}, 'formula.hdesde': {caja: 1, ts: ahora - 3 * 864e5}}, 'dbe', ahora).motivo === 'toca_repaso', 'Leitner: elige la que toca repasar');
ok(X.pendientesRepaso(caj, ahora).join() === 'formula.masa', 'repasos pendientes');

/* pre/post y ganancia */
const pp = X.prePost({formula: {pre: {ok: false}, post: [{ok: true}, {ok: true}, {ok: false}, {ok: false}]}, acidez: {pre: {ok: true}, post: [{ok: true}]}, extrac: {pre: {ok: false}}});
ok(pp.n === 2 && pp.pre === 50 && pp.post === 83 && pp.g === 0.67, `pre/post solo con laboratorios completos (pre ${pp.pre}, post ${pp.post}, g ${pp.g})`);

/* panel del profesorado: dificultad, discriminación y propuestas */
const reg = (pid, aciertos) => ({esquema: 'umh8698-registro', version: 1, pid, eventos: aciertos.map(([pl, o]) => ({v: 'respuesta', lab: 'formula', pl, ok: o})), resumen: {pre: 50, post: 80, g: 0.6, dominio: {A1: 0.3, A2: 0.8}}});
const regs = [reg('a', [['dbe', 1], ['masa', 1], ['pctc', 0]]), reg('b', [['dbe', 1], ['masa', 0], ['pctc', 0]]), reg('c', [['dbe', 0], ['masa', 0], ['pctc', 0]]), {basura: true}];
const ag = X.agrega(regs);
ok(ag.n === 3 && ag.descartados === 1, 'agregado: 3 registros válidos, 1 descartado');
ok(ag.items['formula.pctc'].p === 0 && ag.items['formula.dbe'].p === 0.67, 'agregado: dificultad por plantilla');
ok(ag.propuestas.some(p => p.tipo === 'dificil' && p.k === 'formula.pctc') && ag.propuestas.some(p => p.tipo === 'tema' && p.k === 'A1'), 'agregado: propone revisar el ítem difícil y el tema con dominio bajo');
ok(X.agrega([]).n === 0, 'agregado vacío');

/* labs.json del profesorado: validación */
const copia = JSON.parse(JSON.stringify(X.LABS));
ok(X.validaLabs(copia).length === 0, 'labs.json: la copia exacta es válida');
copia.formula.retos.dbe.enun.pt = ''; copia.acidez.retos.frac.enun.en = 'No placeholders here';
const err = X.validaLabs(copia); ok(err.length === 2 && err.some(e => e.includes('dbe.enun.pt')) && err.some(e => e.includes('{n}')), 'labs.json: detecta traducción vacía y huecos perdidos (' + err.join('; ') + ')');
ok(X.validaLabs({}).length > 0, 'labs.json: rechaza un fichero vacío');
ok(X.DICCIONARIO.length > 15, 'diccionario de datos');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
