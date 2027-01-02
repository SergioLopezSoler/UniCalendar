'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const RAIZ = path.join(__dirname, '..');
const JS = fs.readFileSync(path.join(RAIZ, 'public', 'app.js'), 'utf8');
const HTML = fs.readFileSync(path.join(RAIZ, 'public', 'index.html'), 'utf8');
const CSS = fs.readFileSync(path.join(RAIZ, 'public', 'styles.css'), 'utf8');

/** Evalúa solo el bloque de la guía con el estado mínimo que necesita. */
function cargarGuia(config = {}, tareas = [], eventos = []) {
  const inicio = JS.indexOf('/* ---------------------------------------------------------------- guía de inicio */');
  assert.ok(inicio > 0, 'no encuentro el bloque de la guía en app.js');
  const bloque = JS.slice(inicio);
  const estado = {
    datos: {
      config,
      tareas,
      eventos,
      fuentes: { ual: { usados: 0 }, google: { usados: 0 } },
    },
  };
  const abiertas = [];
  const contexto = {
    estado,
    asignaturas: () => config.asignaturas || [],
    esc: (s) => String(s ?? ''),
    document: { querySelector: () => ({ tagName: 'DIV' }) },
    localStorage: { getItem: () => null, setItem: () => {} },
    Math,
    Number,
    String,
    Boolean,
    Object,
    Array,
  };
  vm.createContext(contexto);
  vm.runInContext(
    bloque + '\n'
    + 'abrirGuia = function(paso) { this.__abiertas.push(paso); };\n'
    + 'this.__abiertas = [];\n'
    + 'this.apiGuia = { GUIA_PASOS, guia, guiaProgreso, guiaHechos, guiaContenido, guiaInstruccionesIcal, guiaPie, maybeAbrirGuiaInicial };',
    contexto,
  );
  return {
    ...contexto.apiGuia,
    // Las estructuras creadas dentro del vm tienen otro prototipo: las copiamos
    // al realm del test para poder compararlas con assert.deepStrictEqual.
    GUIA_PASOS: [...contexto.apiGuia.GUIA_PASOS.map((p) => ({ ...p }))],
    get abiertas() { return [...contexto.__abiertas]; },
  };
}

test('el HTML monta el recorrido completo y un botón de acceso visible', () => {
  assert.match(HTML, /id="guia-fondo"/, 'falta el fondo de la guía');
  assert.match(HTML, /id="guia-pasos"/, 'falta la lista de pasos');
  assert.match(HTML, /id="guia-cuerpo"/, 'falta el cuerpo de la guía');
  assert.match(HTML, /id="guia-pie"/, 'falta el pie con los botones');
  assert.match(HTML, /data-abrir-guia/, 'falta el botón para volver a abrir la guía');
  assert.match(HTML, /id="guia-cerrar"/, 'falta el botón de cerrar');
});

test('la guía tiene pasos desde bienvenida hasta todo listo, con ✓ por cada uno', () => {
  const g = cargarGuia();
  assert.deepStrictEqual(g.GUIA_PASOS.map((p) => p.id), [
    'bienvenida', 'nombre', 'asignaturas', 'sacar-ical', 'pegar-ical', 'plan', 'listo',
  ]);
  assert.strictEqual([...g.guiaHechos()].length, g.GUIA_PASOS.length);
});

test('la guía explica cómo sacar el iCal en campus, Google, Outlook y Moodle', () => {
  const g = cargarGuia();
  for (const fuente of ['campus', 'google', 'outlook', 'moodle']) {
    const texto = g.guiaInstruccionesIcal(fuente);
    assert.ok(texto.length > 200, `las instrucciones de ${fuente} están demasiado vacías`);
    assert.match(texto, /<ol class="guia-lista">/, `${fuente} debe dar pasos numerados`);
  }
  assert.match(g.guiaInstruccionesIcal('campus'), /webcal:\/\//, 'debe explicar el formato webcal://');
  assert.match(g.guiaInstruccionesIcal('google'), /URL secreta en iCal/);
  assert.match(g.guiaInstruccionesIcal('outlook'), /Publicar calendario/);
  assert.match(g.guiaInstruccionesIcal('moodle'), /iCalendar/);
});

test('el paso de conectar ofrece los dos campos y comprueba el enlace', () => {
  const g = cargarGuia();
  const html = g.guiaContenido('pegar-ical');
  assert.match(html, /id="guia-ual-url"/);
  assert.match(html, /id="guia-google-url"/);
  assert.match(html, /id="guia-probar"/);
  assert.match(html, /webcal:\/\//);
});

test('la guía nunca propone nube, tokens ni publicar datos fuera del equipo', () => {
  const g = cargarGuia();
  const todo = g.GUIA_PASOS.map((p) => g.guiaContenido(p.id)).join('\n')
    + ['campus', 'google', 'outlook', 'moodle'].map((f) => g.guiaInstruccionesIcal(f)).join('\n');
  assert.doesNotMatch(todo, /Supabase|Cloudflare|wrangler|tokenAcceso|--instantanea|instantánea/i);
  assert.match(g.guiaContenido('bienvenida'), /Todo se queda en este ordenador/);
});

test('el progreso de la guía refleja lo que ya está configurado', () => {
  const vacia = cargarGuia({});
  assert.deepStrictEqual({ ...vacia.guiaProgreso() }, { nombre: false, asignaturas: false, ical: false, plan: false });
  const lista = cargarGuia({
    institucion: 'Grado en Informática',
    ualUrl: 'https://horario.ual.es/horario.ics',
    asignaturas: [{ id: 'a1', nombre: 'EDA', activa: true }],
  }, [{ id: 't1' }]);
  assert.deepStrictEqual({ ...lista.guiaProgreso() }, { nombre: true, asignaturas: true, ical: true, plan: true });
  assert.ok([...lista.guiaHechos()].every(Boolean));
});

test('solo se abre sola en una instalación virgen', () => {
  const vacia = cargarGuia({});
  vacia.maybeAbrirGuiaInicial();
  assert.deepStrictEqual(vacia.abiertas, [0], 'en una instalación nueva debe abrir en el primer paso');

  const configurada = cargarGuia({ institucion: 'Mi carrera' });
  configurada.maybeAbrirGuiaInicial();
  assert.deepStrictEqual(configurada.abiertas, [], 'no debe interrumpir a quien ya tiene datos');
});

test('las animaciones son completas y respetan movimiento reducido', () => {
  for (const nombre of [
    'uc-entrar-vista', 'uc-entrar-hijo', 'uc-pulso-suave', 'uc-brillo',
    'uc-barra-brillo', 'uc-toast-entrar', 'uc-toast-salir', 'uc-modal-entrar',
    'uc-guia-entrar', 'uc-paso-delante', 'uc-paso-atras', 'uc-check-pop', 'uc-flotar',
  ]) {
    assert.match(CSS, new RegExp(`@keyframes\\s+${nombre}\\b`), `falta la animación ${nombre}`);
  }
  assert.match(CSS, /prefers-reduced-motion:\s*reduce/);
  assert.match(JS, /vistaPintada/, 'las vistas solo deben animar al cambiar, no en cada repintado');
});
