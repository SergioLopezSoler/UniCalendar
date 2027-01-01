'use strict';

// Pruebas de «Mi jardín»: liquidación semanal, especies por esfuerzo, fases,
// persistencia, API, marchitamiento recuperable y renderizado del cliente.

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

const RAIZ = path.join(__dirname, '..');
const jardin = require('../server/jardin');
const { Store } = require('../server/store');
const { crearServidor } = require('../server/app');
const FUENTE = fs.readFileSync(path.join(RAIZ, 'public', 'app.js'), 'utf8');

const LUNES = '2026-11-16'; // lunes
const MAR = '2026-11-23';
const MIER = '2026-11-30';
const JUE = '2026-12-07';
const VIE = '2026-12-14';
const HOY_LUNES = '2026-12-21';
const FIJO = Date.parse('2026-11-20T17:00:00Z'); // viernes 18:00 en Madrid

function elementoSavano(sel) {
  return {
    _sel: sel,
    innerHTML: '',
    outerHTML: '',
    textContent: '',
    value: '',
    hidden: false,
    disabled: false,
    checked: false,
    dataset: {},
    style: {},
    children: [],
    classList: {
      _clases: new Set(),
      add(c) { this._clases.add(c); },
      remove(c) { this._clases.delete(c); },
      toggle(c, f) { const on = f === undefined ? !this._clases.has(c) : f; if (on) this._clases.add(c); else this._clases.delete(c); return on; },
      contains(c) { return this._clases.has(c); },
    },
    appendChild(x) { this.children.push(x); return x; },
    removeChild() {},
    remove() {},
    addEventListener() {},
    removeEventListener() {},
    setAttribute() {},
    getAttribute() { return null; },
    removeAttribute() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    closest() { return null; },
    contains() { return false; },
    focus() {},
    blur() {},
    reset() {},
    submit() {},
    click() {},
    files: [],
  };
}

function montarCliente(datos, opciones = {}) {
  const cache = new Map();
  const document = {
    hidden: false,
    body: elementoSavano('body'),
    activeElement: null,
    querySelector(sel) {
      if (!cache.has(sel)) cache.set(sel, elementoSavano(sel));
      return cache.get(sel);
    },
    querySelectorAll() { return []; },
    getElementById(id) { return this.querySelector(`#${id}`); },
    createElement() { return elementoSavano('creado'); },
    addEventListener() {},
    removeEventListener() {},
  };
  class FechaFija extends Date {
    constructor(...args) { if (args.length === 0) super(FIJO); else super(...args); }
    static now() { return FIJO; }
  }
  const ctx = vm.createContext({
    document,
    console,
    Date: opciones.relojReal ? Date : FechaFija,
    addEventListener() {},
    removeEventListener() {},
    fetch: async () => ({ ok: true, status: 200, text: async () => JSON.stringify(datos) }),
    setTimeout,
    clearTimeout,
    setInterval: () => 0,
    clearInterval,
    confirm: () => true,
    FormData: class {},
    File: class {},
    Blob: class {},
    URL,
    Intl,
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInContext(FUENTE, ctx, { filename: 'app.js' });
  vm.runInContext(
    'globalThis.__t = { estado, aplicarDatos, pintar, pintarHoy, pintarJardin, horasPorSemana,' +
      ' aportesDeEstudio, semanasParaJardin, diasSinAportesJardin, marchitamientoJardin,' +
      ' sincronizarJardin, plantaProtagonistaHoyHtml, jardinColeccionHtml, barritaHorasAsignaturaLateral,' +
      ' abrirFichaJardin, plantaSvg, especieBaseJardin, faseJardin,' +
      ' floracionJardin, datosJardin, losDatos: () => estado.datos }',
    ctx,
  );
  ctx.__t.aplicarDatos(datos);
  ctx.__t.doc = document;
  return ctx.__t;
}

function datosBase(extra = {}) {
  return {
    ahora: new Date(FIJO).toISOString(),
    tipos: [{ id: 'clase', nombre: 'Clase', icono: '◉' }],
    config: { asignaturas: [{ id: 'arq', nombre: 'Arquitectura', corto: 'Arq', color: '#7c9cff', activa: true }] },
    objetivos: [],
    metas: [],
    miniObjetivos: [],
    tareas: [],
    eventos: [],
    eventosActualizados: new Date(FIJO).toISOString(),
    fuentes: { ual: { ok: true, usados: 0 }, google: { sinConfigurar: true } },
    progreso: { global: { total: 0, hechas: 0, porcentaje: 0 }, asignaturas: [], objetivos: [], sinAsignatura: {} },
    catalogoJardin: jardin.catalogo(),
    jardin: jardin.jardinVacio(),
    ...extra,
  };
}

/** Tareas hechas de 1 h repartidas en una semana (lunes a domingo). */
function horasEnSemana(lunes, total) {
  const tareas = [];
  let resto = total;
  let dia = 0;
  while (resto > 0) {
    const dur = Math.min(resto, 1);
    tareas.push({
      id: `t-${lunes}-${dia}`,
      titulo: `Estudio ${dia}`,
      tipo: 'personal',
      fecha: sumarDia(lunes, dia % 7),
      duracionMin: Math.round(dur * 60),
      hecha: true,
      completada: new Date(FIJO).toISOString(),
      prioridad: 3,
    });
    resto -= dur;
    dia++;
  }
  return tareas;
}

function sumarDia(clave, dias) {
  const [a, m, d] = clave.split('-').map(Number);
  const t = new Date(Date.UTC(a, m - 1, d) + dias * 86400000);
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
}

/* ------------------------------- servidor ------------------------------- */

test('con menos de 5 horas no aparece nada en la colección (sin macetas vacías)', () => {
  const { jardin: j } = jardin.sincronizar(null, [{ lunes: LUNES, horas: 4.9 }], { lunes: MAR, horas: 0 });
  assert.strictEqual(j.coleccion.length, 0);
  assert.deepStrictEqual(j.semanasLiquidadas, [LUNES]);
  assert.strictEqual(j.rachaActual, 0);
});

test('al llegar a 5 horas se guarda una planta con todos sus datos', () => {
  const { jardin: j, nuevos } = jardin.sincronizar(null, [{ lunes: LUNES, horas: 6.5 }], { lunes: MAR, horas: 0 });
  assert.strictEqual(nuevos.length, 1);
  assert.strictEqual(j.coleccion.length, 1);
  const p = j.coleccion[0];
  assert.strictEqual(p.lunes, LUNES);
  assert.strictEqual(p.fin, '2026-11-22');
  assert.strictEqual(p.horas, 6.5);
  assert.strictEqual(p.fechaObtencion, '2026-11-22');
  assert.strictEqual(p.fase, 'brote');
  assert.strictEqual(p.especie, jardin.especieBaseDe(LUNES).id);
  assert.strictEqual(j.rachaActual, 1);
  assert.strictEqual(j.mejorRacha, 1);
});

test('la liquidación es idempotente: recargar o repetir no duplica plantas', () => {
  const semanas = [{ lunes: LUNES, horas: 8 }, { lunes: MAR, horas: 12 }];
  const primero = jardin.sincronizar(null, semanas, { lunes: MIER, horas: 1 });
  const segundo = jardin.sincronizar(primero.jardin, semanas, { lunes: MIER, horas: 1 });
  assert.strictEqual(segundo.nuevos.length, 0);
  assert.strictEqual(segundo.jardin.coleccion.length, 2);
  assert.deepStrictEqual(segundo.jardin.semanasLiquidadas, [LUNES, MAR]);
});

test('cada semana nueva sale una especie base distinta en rotación', () => {
  const base = jardin.ESPECIES.filter((e) => e.categoria === 'base');
  const vistos = new Set();
  for (let i = 0; i < base.length; i++) {
    const lunes = sumarDia(LUNES, 7 * i);
    vistos.add(jardin.especieBaseDe(lunes).id);
  }
  assert.strictEqual(vistos.size, base.length);
});

test('las horas adicionales enriquecen la floración en niveles progresivos', () => {
  assert.strictEqual(jardin.faseDe(0), 'semilla');
  assert.strictEqual(jardin.faseDe(1), 'brote');
  assert.strictEqual(jardin.faseDe(2.5), 'pequena');
  assert.strictEqual(jardin.faseDe(4.5), 'desarrollada');
  assert.strictEqual(jardin.faseDe(5), 'florecida');
  assert.strictEqual(jardin.floracionDe(5), 0);
  assert.strictEqual(jardin.floracionDe(10), 1);
  assert.strictEqual(jardin.floracionDe(20), 2);
  assert.strictEqual(jardin.floracionDe(35), 3);
  assert.strictEqual(jardin.floracionDe(50), 4);
});

test('las plantas especiales se ganan por grandes esfuerzos, con diseño propio', () => {
  const { jardin: j } = jardin.sincronizar(null, [
    { lunes: sumarDia(LUNES, -7), horas: 7 }, // brote (5-9 h)
    { lunes: LUNES, horas: 21 },      // flor-luna (20 h)
    { lunes: MAR, horas: 36 },        // orquidea-estelar (35 h)
    { lunes: MIER, horas: 15 },       // base (racha 3)
    { lunes: JUE, horas: 10 },        // lotus-pastel (racha 4)
    { lunes: VIE, horas: 10 },        // base (racha 5)
  ], { lunes: HOY_LUNES, horas: 0 });
  const porEspecie = new Map(j.coleccion.map((p) => [p.especie, p]));
  assert.ok(porEspecie.has('flor-luna'));
  assert.ok(porEspecie.has('orquidea-estelar'));
  assert.ok(porEspecie.has('lotus-pastel'));
  assert.strictEqual(porEspecie.get('flor-luna').logro, 'semana-20h');
  assert.strictEqual(porEspecie.get('orquidea-estelar').logro, 'semana-35h');
  assert.strictEqual(porEspecie.get('lotus-pastel').logro, 'racha-4');
  // Con la nueva lógica de crecimiento por horas, las fases varían:
  // <5h → omitida (no guarda planta), 5-9→brote, 10-14→pequeña, 15-20→florecida, >20→totalmenteFlorecida
  const fases = j.coleccion.map((p) => p.fase);
  const tieneBrote = fases.includes('brote');
  const tienePequena = fases.includes('pequena');
  const tieneFlorecida = fases.includes('florecida');
  const tieneTotalmenteFlorecida = fases.includes('totalmenteFlorecida');
  // <5h no deben guardar planta (ninguna), así que no debe haber fase 'ninguna' en colección
  const sinNinguna = !fases.includes('ninguna');
  assert.ok(tieneBrote, 'debe haber plantas de fase brote (5-9h)');
  assert.ok(tienePequena, 'debe haber plantas de fase pequeña (10-14h)');
  assert.ok(tieneFlorecida, 'debe haber plantas de fase florecida (15-20h)');
  assert.ok(tieneTotalmenteFlorecida, 'debe haber plantas de fase totalmenteFlorecida (>20h)');
  assert.ok(sinNinguna, 'ninguna planta debe tener fase "ninguna" en la colección');
});

test('los hitos de 100 h acumuladas y rachas largas desbloquean especies exclusivas', () => {
  const semanas = [];
  let lunes = LUNES;
  for (let i = 0; i < 12; i++) {
    semanas.push({ lunes, horas: 10 });
    lunes = sumarDia(lunes, 7);
  }
  const { jardin: j } = jardin.sincronizar(null, semanas, { lunes, horas: 0 });
  const fases = j.coleccion.map((p) => p.fase);
  // Todas las plantas deben tener fase 'pequena' al tener 10 horas (rango 10-14.9h)
  const todasPequeña = fases.every(f => f === 'pequena' || f === 'pequeña');
  assert.ok(todasPequeña, 'todas las plantas deben tener fase "pequeña" con 10h');
  const logros = j.coleccion.map((p) => p.logro).filter(Boolean);
  assert.ok(logros.includes('racha-4'));
  assert.ok(logros.includes('racha-8'));
  assert.ok(logros.includes('horas-100'));
  assert.ok(logros.includes('racha-12'));
  assert.strictEqual(j.mejorRacha, 12);
  assert.strictEqual(j.totalHoras, 120);
});

test('una semana sin 5 h rompe la racha, sin borrar la colección', () => {
  const { jardin: j } = jardin.sincronizar(null, [
    { lunes: LUNES, horas: 6 },
    { lunes: MAR, horas: 2 },
    { lunes: MIER, horas: 5 },
  ], { lunes: JUE, horas: 0 });
  assert.strictEqual(j.coleccion.length, 2);
  assert.strictEqual(j.rachaActual, 1);
  assert.strictEqual(j.mejorRacha, 1);
});

test('el jardín sobrevive a exportar e importar el estado', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jardin-store-'));
  try {
    const store = new Store(dir).inicializar();
    const res = store.sincronizarJardin([{ lunes: LUNES, horas: 22 }], { lunes: MAR, horas: 3 });
    assert.strictEqual(res.nuevos.length, 1);
    const copia = new Store(dir);
    assert.strictEqual(copia.estado.jardin.coleccion.length, 1);
    assert.strictEqual(copia.estado.jardin.coleccion[0].especie, 'flor-luna');
    const idaVuelta = copia.exportar();
    copia.importar(idaVuelta);
    assert.strictEqual(copia.estado.jardin.coleccion[0].horas, 22);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('POST /api/jardin/sincronizar persiste y /api/estado devuelve catálogo y colección', async () => {
  const dirRaiz = fs.mkdtempSync(path.join(os.tmpdir(), 'jardin-api-'));
  fs.mkdirSync(path.join(dirRaiz, 'data', 'cache'), { recursive: true });
  const app = crearServidor({ dirRaiz, dirCache: path.join(dirRaiz, 'data', 'cache'), log: () => {} });
  await new Promise((r) => app.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${app.address().port}`;
  try {
    const peticion = async (ruta, metodo, cuerpo) => {
      const r = await fetch(base + ruta, {
        method: metodo,
        headers: cuerpo ? { 'Content-Type': 'application/json' } : {},
        body: cuerpo ? JSON.stringify(cuerpo) : undefined,
      });
      return r.json();
    };
    const estadoInicial = await peticion('/api/estado', 'GET');
    assert.ok(Array.isArray(estadoInicial.catalogoJardin) && estadoInicial.catalogoJardin.length > 10);
    const res = await peticion('/api/jardin/sincronizar', 'POST', {
      semanas: [{ lunes: LUNES, horas: 7 }],
      actual: { lunes: MAR, horas: 1 },
    });
    assert.strictEqual(res.nuevos.length, 1);
    const estado = await peticion('/api/estado', 'GET');
    assert.strictEqual(estado.jardin.coleccion.length, 1);
    assert.strictEqual(estado.jardin.actual.lunes, MAR);
    assert.strictEqual(estado.jardin.actual.fase, 'brote');
  } finally {
    await new Promise((r) => app.close(r));
    fs.rmSync(dirRaiz, { recursive: true, force: true });
  }
});

/* -------------------------------- cliente ------------------------------- */

test('Hoy muestra la planta protagonista fuera de tarjetas y sin textos ni estadísticas (ya no bajo el bloque de horas)', () => {
  const t = montarCliente(datosBase());
  const html = t.plantaProtagonistaHoyHtml();
  assert.match(html, /jardin-protagonista/);
  assert.match(html, /jardin-sprite-protagonista/);
  assert.match(html, /planta-sprite/);
  for (const prohibido of ['Mi jardín', '5 h', 'Faltan', 'porcentaje', 'progressbar', 'racha', 'plantas', 'Semilla de esta semana', 'data-planta-ficha']) {
    assert.ok(!html.includes(prohibido), `no debe mostrar "${prohibido}" junto a la planta`);
  }
  t.estado.vista = 'hoy';
  t.pintar();
  const hoy = t.doc.querySelector('#vista-hoy').innerHTML;
  // La planta ya no está debajo del bloque de horas en Hoy (ahora está en la barra lateral)
  assert.ok(hoy.indexOf('jardin-protagonista') < 0, 'la planta no debe estar en la vista Hoy debajo de horas');
  // La planta sí debe estar en la barra lateral
  // La planta va justo debajo del apartado de horas, fuera de la caja de la barrita
  assert.ok(!t.barritaHorasAsignaturaLateral(LUNES).includes('planta-sprite'), 'la planta no debe estar dentro de la caja de horas');
  const indexHtml = fs.readFileSync(path.join(RAIZ, 'public', 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('id="lateral-planta"'), 'hueco de la planta fuera de la barrita');
  assert.ok(indexHtml.indexOf('id="barrita-asignaturas"') < indexHtml.indexOf('id="lateral-planta"'), 'la planta va debajo de horas');
});

test('«Jardín» es una sección independiente entre Progreso y Ajustes', () => {
  const html = fs.readFileSync(path.join(RAIZ, 'public', 'index.html'), 'utf8');
  const menu = html.match(/<nav class="menu" id="menu">([\s\S]*?)<\/nav>/)[1];
  const vistas = [...menu.matchAll(/data-vista="([^"]+)"/g)].map((m) => m[1]);
  const iProgreso = vistas.indexOf('progreso');
  const iJardin = vistas.indexOf('jardin');
  const iAjustes = vistas.indexOf('ajustes');
  assert.strictEqual(iJardin, iProgreso + 1);
  assert.strictEqual(iJardin, iAjustes - 1);
  assert.ok(/data-vista="jardin"><span>(?:[^<]*[✿❀🌸🌱]|<svg\b)/.test(menu), 'icono de planta o flor');
  assert.ok(html.includes('id="vista-jardin"'));
  assert.ok(!fs.readFileSync(path.join(RAIZ, 'public', 'app.js'), 'utf8').includes('${bloqueJardinHtml()}'));
});

test('la vista «Jardín» muestra la colección completa con fechas y horas de cada semana', () => {
  const semanas = [
    { lunes: '2026-10-12', horas: 8 },
    { lunes: '2026-10-19', horas: 4 },
    { lunes: LUNES, horas: 12 },
  ];
  const { jardin: j } = jardin.sincronizar(null, semanas, { lunes: MAR, horas: 3 });
  const t = montarCliente(datosBase({ jardin: j }));
  const html = t.jardinColeccionHtml();
  assert.match(html, /Mi jardín/);
  assert.match(html, /data-planta-ficha="2026-10-12"/);
  assert.match(html, /data-planta-ficha="2026-11-16"/);
  assert.ok(!html.includes('data-planta-ficha="2026-10-19"'), 'una semana con menos de 5 h no genera planta');
  assert.match(html, /2 plantas/);
  assert.match(html, /12 h/);
  assert.match(html, /8 h/);
  t.estado.vista = 'jardin';
  t.pintar();
  assert.match(t.doc.querySelector('#vista-jardin').innerHTML, /data-planta-ficha="2026-11-16"/);
});

test('la ficha de una planta muestra especie, semana, horas, fecha e ilustración', () => {
  const { jardin: j } = jardin.sincronizar(null, [{ lunes: LUNES, horas: 9 }], { lunes: MAR, horas: 0 });
  const t = montarCliente(datosBase({ jardin: j }));
  t.abrirFichaJardin(LUNES);
  const form = t.doc.querySelector('#modal-form');
  assert.ok(form.innerHTML.includes(jardin.especieBaseDe(LUNES).nombre));
  assert.match(form.innerHTML, /Semana en la que se consiguió/);
  assert.match(form.innerHTML, /Horas estudiadas esa semana/);
  assert.match(form.innerHTML, /Fecha de obtención/);
  assert.match(form.innerHTML, /9 h/);
  assert.match(form.innerHTML, /planta-sprite/);
  assert.strictEqual(t.doc.querySelector('#modal-fondo').hidden, false);
  assert.strictEqual(t.doc.querySelector('#modal-guardar').hidden, true);
});

test('el SVG pixel art cambia de fase y de forma, y añade detalles con más horas', () => {
  const t = montarCliente(datosBase());
  const sp = jardin.catalogo().find((e) => e.id === 'margarita');
  const semilla = t.plantaSvg({ especie: sp, fase: 'semilla' });
  const brote = t.plantaSvg({ especie: sp, fase: 'brote' });
  const flor = t.plantaSvg({ especie: sp, fase: 'florecida', floracion: 0 });
  const floreada = t.plantaSvg({ especie: sp, fase: 'florecida', floracion: 4 });
  const tulipan = t.plantaSvg({ especie: jardin.catalogo().find((e) => e.id === 'tulipan'), fase: 'florecida' });
  assert.match(semilla, /shape-rendering="crispEdges"/);
  assert.notStrictEqual(semilla, brote);
  assert.notStrictEqual(flor, floreada);
  assert.ok(floreada.length > flor.length, 'más horas deben añadir flores y detalles');
  assert.notStrictEqual(flor, tulipan);
});

test('el catálogo cubre todas las especies pedidas con siluetas, hojas y maceteros distintos', () => {
  const catalogo = jardin.catalogo();
  const ids = new Set(catalogo.map((e) => e.id));
  for (const nombre of [
    'margarita', 'tulipan', 'girasol', 'rosa', 'lavanda', 'cerezo', 'hortensia',
    'lirio', 'pensamiento', 'amapola', 'silvestre', 'monstera', 'echeveria',
    'cactus', 'flor-pastel',
  ]) assert.ok(ids.has(nombre), `falta la especie ${nombre}`);
  assert.ok(catalogo.filter((e) => e.categoria === 'base').length >= 20);
  const formas = new Set(catalogo.map((e) => e.forma));
  const hojas = new Set(catalogo.map((e) => e.hoja));
  const macetas = new Set(catalogo.map((e) => e.maceta));
  assert.ok(formas.size >= 18, 'formas de flor insuficientes');
  assert.ok(hojas.size >= 8, 'tipos de hoja insuficientes');
  assert.ok(macetas.size >= 6, 'maceteros insuficientes');

  const t = montarCliente(datosBase());
  // Quitar la paleta de dos especies con la misma forma no debe hacerlas idénticas
  // cuando cambian de hoja o de macetero: no es un simple recolor.
  const dibujos = catalogo.map((e) => t.plantaSvg({ especie: e, fase: 'florecida' }));
  assert.strictEqual(new Set(dibujos).size, catalogo.length, 'cada especie debe dibujarse distinto');
  const sinPaleta = (svg) => svg.replace(/fill="#[0-9a-f]{3,8}"/gi, 'fill="X"');
  assert.ok(new Set(dibujos.map(sinPaleta)).size >= 20, 'muchas siluetas deben diferir aunque se ignore el color');
});

test('recupera semanas anteriores con sus fechas y horas originales, sin inventar ni duplicar', () => {
  const semanas = [
    { lunes: '2026-09-07', horas: 6 },
    { lunes: '2026-09-14', horas: 4.5 },  // no llega a 5 h
    { lunes: '2026-09-21', horas: 9 },
    { lunes: '2026-09-28', horas: 0 },    // sin datos
  ];
  const primero = jardin.sincronizar(null, semanas, { lunes: '2026-10-05', horas: 2 });
  const segundo = jardin.sincronizar(primero.jardin, semanas, { lunes: '2026-10-05', horas: 2 });
  assert.strictEqual(segundo.nuevos.length, 0);
  assert.deepStrictEqual(segundo.jardin.coleccion.map((p) => [p.lunes, p.horas, p.fechaObtencion, p.especie]), [
    ['2026-09-07', 6, '2026-09-13', jardin.especieBaseDe('2026-09-07').id],
    ['2026-09-21', 9, '2026-09-27', jardin.especieBaseDe('2026-09-21').id],
  ]);
  assert.strictEqual(segundo.jardin.rachaActual, 0, 'la semana sin horas rompe la racha');
});

test('el marchitamiento depende de los días sin aportes y se recupera al estudiar', () => {
  const ahora = FIJO; // viernes 18:00 Madrid
  const clase = (diaClave) => ({
    tipo: 'clase',
    asignaturaId: 'arq',
    inicio: Date.parse(`${diaClave}T09:00:00Z`),
    fin: Date.parse(`${diaClave}T10:00:00Z`),
    asistencia: { estado: 'si' },
  });
  const t = montarCliente(datosBase({ eventos: [clase('2026-11-17')] })); // martes
  assert.strictEqual(t.diasSinAportesJardin(t.losDatos()), 3);
  assert.strictEqual(t.marchitamientoJardin(), 1);

  t.aplicarDatos(datosBase({ eventos: [] }));
  assert.strictEqual(t.diasSinAportesJardin(t.losDatos()), 5);
  assert.strictEqual(t.marchitamientoJardin(), 2);

  t.aplicarDatos(datosBase({ eventos: [clase('2026-11-20')] })); // hoy
  assert.strictEqual(t.diasSinAportesJardin(t.losDatos()), 0);
  assert.strictEqual(t.marchitamientoJardin(), 0);
});

test('sincronizarJardin envía el historial completo y recupera semanas pasadas sin duplicar peticiones', async () => {
  const enviadas = [];
  const lunesAntiguo = '2025-03-03';
  const lunesPasado = '2026-11-09';
  const datos = datosBase({ tareas: [...horasEnSemana(lunesAntiguo, 7), ...horasEnSemana(lunesPasado, 6)] });
  const cache = new Map();
  const elemento = elementoSavano;
  const document = {
    hidden: false,
    body: elemento('body'),
    querySelector(sel) {
      if (!cache.has(sel)) cache.set(sel, elemento(sel));
      return cache.get(sel);
    },
    querySelectorAll() { return []; },
    getElementById(id) { return this.querySelector(`#${id}`); },
    createElement() { return elemento('creado'); },
    addEventListener() {},
  };
  class FechaFija extends Date {
    constructor(...args) { if (args.length === 0) super(FIJO); else super(...args); }
    static now() { return FIJO; }
  }
  const ctx = vm.createContext({
    document, console, Date: FechaFija,
    addEventListener() {}, removeEventListener() {},
    fetch: async (ruta, opciones) => {
      enviadas.push({ ruta, cuerpo: JSON.parse(opciones.body) });
      const j = jardin.sincronizar(null, JSON.parse(opciones.body).semanas, JSON.parse(opciones.body).actual).jardin;
      return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true, jardin: j, nuevos: [] }) };
    },
    setTimeout, clearTimeout, setInterval: () => 0, clearInterval, confirm: () => true,
    FormData: class {}, File: class {}, Blob: class {}, URL, Intl,
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInContext(FUENTE, ctx, { filename: 'app.js' });
  vm.runInContext('globalThis.__t = { aplicarDatos, sincronizarJardin, semanasParaJardin, datosJardin }', ctx);
  ctx.__t.aplicarDatos(datos);
  const filas = ctx.__t.semanasParaJardin(datos);
  assert.ok(filas.some((f) => f.lunes === lunesAntiguo && f.horas >= 5), 'debe incluir el historial antiguo');
  await Promise.all([ctx.__t.sincronizarJardin(), ctx.__t.sincronizarJardin()]);
  assert.strictEqual(enviadas.length, 1);
  assert.strictEqual(enviadas[0].ruta, '/api/jardin/sincronizar');
  const semana = enviadas[0].cuerpo.semanas.find((s) => s.lunes === lunesPasado);
  assert.ok(semana && semana.horas >= 5);
  assert.strictEqual(ctx.__t.datosJardin().coleccion.length, 2);
});
