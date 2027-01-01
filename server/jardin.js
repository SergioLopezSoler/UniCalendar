"use strict";

const HORA_MINIMA = 5;
const ORIGEN_LUNES = "2000-01-03";

const FASES = [
  { id: "semilla", nombre: "Semilla" },
  { id: "brote", nombre: "Brote" },
  { id: "pequena", nombre: "Planta pequeña" },
  { id: "desarrollada", nombre: "Planta desarrollada" },
  { id: "florecida", nombre: "Planta florecida" },
];

const MACETAS = {
  terracota: { forma: "clasica", base: "#c8865a", borde: "#e0a878", luz: "#d99a6c", adorno: "#a46542" },
  esmaltada: { forma: "esmaltada", base: "#8ecae6", borde: "#cdeef9", luz: "#b5e2f2", adorno: "#5fa8d3" },
  cuadrada: { forma: "cuadrada", base: "#e8c4a0", borde: "#f7dfc6", luz: "#f2d4b6", adorno: "#c59b76" },
  clasica: { forma: "clasica", base: "#d69a78", borde: "#f0c4a8", luz: "#e4b294", adorno: "#b37657" },
  redonda: { forma: "redonda", base: "#f2b8c6", borde: "#ffd9e2", luz: "#f9cdd7", adorno: "#d98fa3" },
  alta: { forma: "alta", base: "#b7c9a8", borde: "#d8e6cc", luz: "#cad9bc", adorno: "#8fa67c" },
  cristal: { forma: "cristal", base: "#b8d8ea", borde: "#e2f3fb", luz: "#d1e9f5", adorno: "#8fb8d4" },
};
const MACETA_POR_DEFECTO = MACETAS.terracota;

const ESPECIES_BASE = [
  { id: "margarita", nombre: "Margarita", categoria: "base", forma: "radial", hoja: "redonda", maceta: "terracota", descripcion: "Pétalos blancos como la luz de la mañana y un corazón dorado.", paleta: { tallo: "#4d9a52", hoja: "#6fc46b", hojaClara: "#9be08a", petalo: "#fffaf0", petalo2: "#e9f0ff", centro: "#fbbf24", acento: "#fde68a" } },
  { id: "tulipan", nombre: "Tulipán", categoria: "base", forma: "copa", hoja: "larga", maceta: "esmaltada", descripcion: "Una copa rosada que se abre despacio con las horas de estudio.", paleta: { tallo: "#3f9651", hoja: "#5fc46a", hojaClara: "#8ee38d", petalo: "#fb7185", petalo2: "#fda4af", centro: "#ffe4e6", acento: "#fecdd3" } },
  { id: "girasol", nombre: "Girasol", categoria: "base", forma: "girasol", hoja: "aserrada", maceta: "cuadrada", descripcion: "Alto y robusto, siempre buscando el sol de la tarde.", paleta: { tallo: "#3e8a3f", hoja: "#62b34e", hojaClara: "#8ed363", petalo: "#facc15", petalo2: "#fde047", centro: "#7c4a21", acento: "#fbbf24" } },
  { id: "rosa", nombre: "Rosa", categoria: "base", forma: "espiral", hoja: "aserrada", maceta: "esmaltada", descripcion: "Pétalos enrollados con paciencia, uno por cada hora dedicada.", paleta: { tallo: "#3d8b4b", hoja: "#5eb96a", hojaClara: "#8bd892", petalo: "#f472b6", petalo2: "#f9a8d4", centro: "#be185d", acento: "#fbcfe8" } },
  { id: "lavanda", nombre: "Lavanda", categoria: "base", forma: "espiga", hoja: "aguja", maceta: "clasica", descripcion: "Espigas lilas que perfuman el jardín al atardecer.", paleta: { tallo: "#5d9a63", hoja: "#86b98a", hojaClara: "#b2d6b0", petalo: "#a78bfa", petalo2: "#c4b5fd", centro: "#7c3aed", acento: "#ddd6fe" } },
  { id: "cerezo", nombre: "Flor de cerezo", categoria: "base", forma: "rama", hoja: "helecho", maceta: "terracota", descripcion: "Una pequeña rama de sakura que florece en nubes rosas.", paleta: { tallo: "#8b5e4c", hoja: "#7dbf7e", hojaClara: "#a8dda0", petalo: "#fbcfe8", petalo2: "#f9a8d4", centro: "#f472b6", acento: "#fff1f2" } },
  { id: "hortensia", nombre: "Hortensia", categoria: "base", forma: "hortensia", hoja: "corazon", maceta: "redonda", descripcion: "Una nube redonda de florecillas azul pastel.", paleta: { tallo: "#4a9362", hoja: "#63bd7a", hojaClara: "#92dda1", petalo: "#93c5fd", petalo2: "#bfdbfe", centro: "#fde68a", acento: "#dbeafe" } },
  { id: "lirio", nombre: "Lirio azul", categoria: "base", forma: "campana", hoja: "larga", maceta: "alta", descripcion: "Campanas azules que suenan en silencio.", paleta: { tallo: "#489664", hoja: "#6dc48a", hojaClara: "#9ae0ae", petalo: "#60a5fa", petalo2: "#93c5fd", centro: "#fde68a", acento: "#dbeafe" } },
  { id: "pensamiento", nombre: "Pensamiento", categoria: "base", forma: "pensamiento", hoja: "corazon", maceta: "esmaltada", descripcion: "Carita de terciopelo lila y amarillo.", paleta: { tallo: "#4e9a58", hoja: "#70c479", hojaClara: "#9ee0a3", petalo: "#8b5cf6", petalo2: "#c4b5fd", centro: "#fbbf24", acento: "#3b1d4e" } },
  { id: "amapola", nombre: "Amapola", categoria: "base", forma: "amapola", hoja: "aserrada", maceta: "clasica", descripcion: "Naranja encendida con el centro oscuro.", paleta: { tallo: "#68a054", hoja: "#8ec06b", hojaClara: "#b6d98c", petalo: "#fb923c", petalo2: "#fdba74", centro: "#3f2a1d", acento: "#fed7aa" } },
  { id: "silvestre", nombre: "Flores silvestres", categoria: "base", forma: "silvestre", hoja: "helecho", maceta: "terracota", descripcion: "Un ramillete libre de florecillas.", paleta: { tallo: "#6aa055", hoja: "#8cc26b", hojaClara: "#b5db8d", petalo: "#fff8e7", petalo2: "#fde68a", centro: "#f59e0b", acento: "#fbcfe8" } },
  { id: "monstera", nombre: "Planta tropical", categoria: "base", forma: "tropical", hoja: "palma", maceta: "cuadrada", descripcion: "Hojas grandes con hendiduras y una flor exótica.", paleta: { tallo: "#2f8a5b", hoja: "#3cb371", hojaClara: "#6ed79a", petalo: "#fda4af", petalo2: "#fecdd3", centro: "#fde047", acento: "#f9a8d4" } },
  { id: "echeveria", nombre: "Suculenta", categoria: "base", forma: "suculenta", hoja: "suculenta", maceta: "redonda", descripcion: "Una roseta de hojas gruesas verde menta.", paleta: { tallo: "#4f9d82", hoja: "#7fd1b0", hojaClara: "#b3ebd0", petalo: "#fda4af", petalo2: "#fbcfe8", centro: "#fde68a", acento: "#fff1f2" } },
  { id: "cactus", nombre: "Cactus florido", categoria: "base", forma: "cactus", hoja: "aguja", maceta: "terracota", descripcion: "Resistente y tierno, con una flor pastel en la copa.", paleta: { tallo: "#4fa06b", hoja: "#69ba7f", hojaClara: "#9bd8a9", petalo: "#fda4af", petalo2: "#fecdd3", centro: "#fde047", acento: "#f9a8d4" } },
  { id: "dalia", nombre: "Dalia", categoria: "base", forma: "dalia", hoja: "aserrada", maceta: "alta", descripcion: "Capas y capas de pétalos fucsias.", paleta: { tallo: "#438d52", hoja: "#65bd6a", hojaClara: "#95dc95", petalo: "#e879f9", petalo2: "#f0abfc", centro: "#fde047", acento: "#f5d0fe" } },
  { id: "violeta", nombre: "Violeta", categoria: "base", forma: "grupo", hoja: "corazon", maceta: "clasica", descripcion: "Racimillo humilde de florecillas moradas.", paleta: { tallo: "#4f9b5a", hoja: "#74c27a", hojaClara: "#a4dda6", petalo: "#8b5cf6", petalo2: "#c4b5fd", centro: "#fde047", acento: "#ede9fe" } },
  { id: "orquidea", nombre: "Orquídea fantástica", categoria: "base", forma: "orquidea", hoja: "larga", maceta: "esmaltada", descripcion: "Dos alas rosas y un labio lila.", paleta: { tallo: "#4c9a5e", hoja: "#6fc782", hojaClara: "#a3e2ab", petalo: "#f0abfc", petalo2: "#fbcfe8", centro: "#a855f7", acento: "#fef08a" } },
  { id: "nenufar", nombre: "Nenúfar pastel", categoria: "base", forma: "loto", hoja: "redonda", maceta: "cristal", descripcion: "Una flor flotante de pétalos azul pastel.", paleta: { tallo: "#48977a", hoja: "#68c0a0", hojaClara: "#9ddcc0", petalo: "#bae6fd", petalo2: "#e0f2fe", centro: "#fbbf24", acento: "#fbcfe8" } },
  { id: "clavel", nombre: "Clavel pastel", categoria: "base", forma: "dalia", hoja: "aguja", maceta: "cuadrada", descripcion: "Pétalos rizados color coral.", paleta: { tallo: "#4a9957", hoja: "#72c178", hojaClara: "#a5e0a6", petalo: "#fda4af", petalo2: "#fecdd3", centro: "#fb7185", acento: "#fff1f2" } },
  { id: "begonia", nombre: "Begonia", categoria: "base", forma: "campana", hoja: "corazon", maceta: "redonda", descripcion: "Campanillas rosadas que cuelgan.", paleta: { tallo: "#4a9668", hoja: "#68c184", hojaClara: "#9be0ae", petalo: "#fb7185", petalo2: "#fecdd3", centro: "#fde047", acento: "#fff1f2" } },
  { id: "petunia", nombre: "Petunia", categoria: "base", forma: "copa", hoja: "oval", maceta: "alta", descripcion: "Trompetas lilas de borde ondulado.", paleta: { tallo: "#4b995a", hoja: "#70c47a", hojaClara: "#a0dfa5", petalo: "#c084fc", petalo2: "#e9d5ff", centro: "#fde047", acento: "#f5d0fe" } },
  { id: "calendula", nombre: "Caléndula", categoria: "base", forma: "radial", hoja: "aserrada", maceta: "terracota", descripcion: "Pétalos naranja cálido abiertos de par en par.", paleta: { tallo: "#559655", hoja: "#7cc06a", hojaClara: "#a8de8c", petalo: "#fbbf24", petalo2: "#fde68a", centro: "#b45309", acento: "#fed7aa" } },
  { id: "lila", nombre: "Lila", categoria: "base", forma: "hortensia", hoja: "oval", maceta: "clasica", descripcion: "Racimos perfumados de florecillas lilas.", paleta: { tallo: "#5b9463", hoja: "#7bbb82", hojaClara: "#a8dca9", petalo: "#c4b5fd", petalo2: "#ddd6fe", centro: "#fef08a", acento: "#ede9fe" } },
  { id: "flor-pastel", nombre: "Flor pastel", categoria: "base", forma: "aurora", hoja: "corazon", maceta: "cristal", descripcion: "Una flor fantástica de colores pastel.", paleta: { tallo: "#5aa37e", hoja: "#80cfa4", hojaClara: "#b5e9c8", petalo: "#fbcfe8", petalo2: "#bae6fd", centro: "#fde68a", acento: "#fef08a" } },
];

const ESPECIES_ESPECIALES = [
  { id: "flor-luna", nombre: "Flor de luna", categoria: "especial", forma: "luna", hoja: "larga", maceta: "cristal", descripcion: "Solo aparece tras una semana de 20 horas o más.", paleta: { tallo: "#4b8a9c", hoja: "#74b8bf", hojaClara: "#a9dce0", petalo: "#e0f2fe", petalo2: "#bae6fd", centro: "#fde68a", acento: "#fef9c3" } },
  { id: "orquidea-estelar", nombre: "Orquídea estelar", categoria: "especial", forma: "estrella", hoja: "larga", maceta: "esmaltada", descripcion: "Recompensa a una semana extraordinaria de 35 horas o más.", paleta: { tallo: "#5b7fa3", hoja: "#83a9c9", hojaClara: "#b6d4ea", petalo: "#c4b5fd", petalo2: "#e9d5ff", centro: "#fde047", acento: "#fef08a" } },
  { id: "lotus-pastel", nombre: "Loto pastel", categoria: "especial", forma: "loto", hoja: "redonda", maceta: "esmaltada", descripcion: "Cuatro semanas seguidas cuidando tu jardín lo hacen florecer.", paleta: { tallo: "#4e9c7a", hoja: "#74c49c", hojaClara: "#a8e0be", petalo: "#fbcfe8", petalo2: "#fde68a", centro: "#fbbf24", acento: "#e0f2fe" } },
  { id: "flor-cristal", nombre: "Flor de cristal", categoria: "especial", forma: "cristal", hoja: "aguja", maceta: "cristal", descripcion: "Ocho semanas consecutivas.", paleta: { tallo: "#5c93b8", hoja: "#8ac2d8", hojaClara: "#bde7f2", petalo: "#a5f3fc", petalo2: "#e0f2fe", centro: "#f0abfc", acento: "#ffffff" } },
  { id: "flor-aurora", nombre: "Flor de aurora", categoria: "especial", forma: "aurora", hoja: "helecho", maceta: "alta", descripcion: "Cien horas acumuladas.", paleta: { tallo: "#469c78", hoja: "#6fc9a1", hojaClara: "#a5e5c4", petalo: "#86efac", petalo2: "#f9a8d4", centro: "#fde047", acento: "#c4b5fd" } },
  { id: "flor-estrella", nombre: "Flor de estrellas", categoria: "especial", forma: "estrella", hoja: "aserrada", maceta: "cuadrada", descripcion: "Doce semanas seguidas.", paleta: { tallo: "#5f8c6d", hoja: "#87bc94", hojaClara: "#b7dfbd", petalo: "#fde047", petalo2: "#fef08a", centro: "#f472b6", acento: "#fffbeb" } },
  { id: "jardin-celeste", nombre: "Jard?n celeste", categoria: "especial", forma: "luna", hoja: "palma", maceta: "cristal", descripcion: "Doscientas cincuenta horas de estudio.", paleta: { tallo: "#4b6fa8", hoja: "#7798c9", hojaClara: "#a9c3e8", petalo: "#818cf8", petalo2: "#c7d2fe", centro: "#fde68a", acento: "#fbcfe8" } },
];

const ESPECIES = [...ESPECIES_BASE, ...ESPECIES_ESPECIALES];
const POR_ID = new Map(ESPECIES.map((e) => [e.id, e]));

const LOGROS = [
  { id: "semana-20h", nombre: "Semana de 20 horas", especie: "flor-luna", cond: ({ horas }) => horas >= 20 },
  { id: "semana-35h", nombre: "Semana de 35 horas", especie: "orquidea-estelar", cond: ({ horas }) => horas >= 35 },
  { id: "racha-4", nombre: "Racha de 4 semanas", especie: "lotus-pastel", cond: ({ racha }) => racha >= 4 },
  { id: "racha-8", nombre: "Racha de 8 semanas", especie: "flor-cristal", cond: ({ racha }) => racha >= 8 },
  { id: "racha-12", nombre: "Racha de 12 semanas", especie: "flor-estrella", cond: ({ racha }) => racha >= 12 },
  { id: "horas-100", nombre: "100 horas acumuladas", especie: "flor-aurora", cond: ({ totalHoras }) => totalHoras >= 100 },
  { id: "horas-250", nombre: "250 horas acumuladas", especie: "jardin-celeste", cond: ({ totalHoras }) => totalHoras >= 250 },
];

function esLunes(clave) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(clave || ""))) return false;
  const [a, m, d] = clave.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d)).getUTCDay() === 1;
}
function sumarClaves(clave, dias) {
  const [a, m, d] = clave.split("-").map(Number);
  const t = new Date(Date.UTC(a, m - 1, d) + dias * 86400000);
  return t.getUTCFullYear() + "-" + String(t.getUTCMonth() + 1).padStart(2, "0") + "-" + String(t.getUTCDate()).padStart(2, "0");
}
function normalizarHoras(horas) {
  const n = Number(horas);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.round(n * 10) / 10;
}
function jardinVacio() {
  return { version: 1, coleccion: [], semanasLiquidadas: [], rachaActual: 0, mejorRacha: 0, recordHorasSemana: 0, totalHoras: 0, logros: [], ultimaSemana: null, actual: null };
}
function faseDe(horas) {
  const h = normalizarHoras(horas);
  if (h < 1) return "semilla";
  if (h < 2.5) return "brote";
  if (h < 4.5) return "pequena";
  if (h < 5) return "desarrollada";
  return "florecida";
}
function floracionDe(horas) {
  const h = normalizarHoras(horas);
  if (h < 10) return 0;
  if (h < 20) return 1;
  if (h < 35) return 2;
  if (h < 50) return 3;
  return 4;
}
function crecerPorHoras(horas) {
  const h = normalizarHoras(horas);
  if (h < HORA_MINIMA) return { fase: "ninguna", tamanoRelativo: 0, tieneDetalle: false, claseExtra: "" };
  if (h < 10) return { fase: "brote", tamanoRelativo: 0.3, tieneDetalle: false, claseExtra: "" };
  if (h < 15) return { fase: "pequena", tamanoRelativo: 0.6, tieneDetalle: false, claseExtra: "" };
  if (h <= 20) return { fase: "florecida", tamanoRelativo: 0.9, tieneDetalle: true, claseExtra: "con-detalle" };
  const progreso = Math.min(1.2, 0.9 + (h - 20) / 100 * 0.3);
  return { fase: "totalmenteFlorecida", tamanoRelativo: progreso, tieneDetalle: true, claseExtra: "con-brillo" };
}
function especieBaseDe(lunes) {
  const [a, m, d] = String(lunes || '').split('-').map((n) => parseInt(n, 10) || 0);
  const ms = Date.UTC(a, m - 1, d);
  const base = Date.UTC(2000, 0, 3); // lunes origen
  const semanas = Math.round((ms - base) / (7 * 86400000));
  const idx = ((semanas % ESPECIES_BASE.length) + ESPECIES_BASE.length) % ESPECIES_BASE.length;
  return ESPECIES_BASE[idx];
}
function normalizarJardin(crudo) {
  const base = jardinVacio();
  const j = crudo && typeof crudo === "object" ? crudo : {};
  const vistos = new Set();
  base.coleccion = (Array.isArray(j.coleccion) ? j.coleccion : [])
    .filter((p) => p && esLunes(p.lunes) && POR_ID.has(p.especie))
    .map((p) => {
      const especie = POR_ID.get(p.especie);
      const horas = normalizarHoras(p.horas);
      const vis = crecerPorHoras(horas);
      return {
        lunes: p.lunes,
        fin: esLunes(p.lunes) ? sumarClaves(p.lunes, 6) : p.fin,
        especie: p.especie,
        nombre: p.nombre || especie.nombre,
        horas,
        fechaObtencion: p.fechaObtencion || (esLunes(p.lunes) ? sumarClaves(p.lunes, 6) : p.lunes),
        fase: p.fase || (vis.fase === 'ninguna' ? 'brote' : vis.fase),
        floracion: p.floracion !== undefined ? Math.max(0, Math.min(4, Number(p.floracion))) : floracionDe(horas),
        tamanoRelativo: p.tamanoRelativo !== undefined ? Number(p.tamanoRelativo) : vis.tamanoRelativo,
        tieneDetalle: p.tieneDetalle !== undefined ? Boolean(p.tieneDetalle) : vis.tieneDetalle,
        claseExtra: p.claseExtra || vis.claseExtra || '',
        logro: p.logro || null,
        logroNombre: p.logroNombre || null,
      };
    })
    .filter((p) => { if (vistos.has(p.lunes)) return false; vistos.add(p.lunes); return true; })
    .sort((a, b) => a.lunes.localeCompare(b.lunes));

  base.semanasLiquidadas = [...new Set((Array.isArray(j.semanasLiquidadas) ? j.semanasLiquidadas : []).filter(esLunes))].sort();
  base.rachaActual = Math.max(0, Math.round(Number(j.rachaActual) || 0));
  base.mejorRacha = Math.max(base.rachaActual, Math.round(Number(j.mejorRacha) || 0));
  base.recordHorasSemana = normalizarHoras(j.recordHorasSemana);
  base.totalHoras = normalizarHoras(j.totalHoras);
  base.logros = [...new Set((Array.isArray(j.logros) ? j.logros : []).filter((x) => LOGROS.some((l) => l.id === x)))];
  base.ultimaSemana = esLunes(j.ultimaSemana) ? j.ultimaSemana : (base.semanasLiquidadas.at(-1) || null);
  if (j.actual && esLunes(j.actual.lunes) && POR_ID.has(j.actual.especie)) {
    const horas = normalizarHoras(j.actual.horas);
    base.actual = {
      lunes: j.actual.lunes,
      especie: j.actual.especie,
      horas,
      fase: j.actual.fase || faseDe(horas),
      floracion: Math.max(0, Math.min(4, Math.round(Number(j.actual.floracion) || floracionDe(horas)))),
    };
  }
  return base;
}
function sincronizar(jardinCrudo, semanas, actual) {
  if (semanas === undefined) semanas = [];
  if (actual === undefined) actual = null;
  const jardin = normalizarJardin(jardinCrudo);
  const lunesActual = actual && esLunes(actual.lunes) ? actual.lunes : null;
  const horasActual = normalizarHoras(actual && actual.horas);
  const nuevos = [];

  if (lunesActual) {
    const especie = especieBaseDe(lunesActual);
    jardin.actual = { lunes: lunesActual, especie: especie.id, horas: horasActual, fase: faseDe(horasActual), floracion: floracionDe(horasActual) };
  }

  const cerradas = (Array.isArray(semanas) ? semanas : [])
    .filter((s) => s && esLunes(s.lunes) && lunesActual && s.lunes < lunesActual && !jardin.semanasLiquidadas.includes(s.lunes))
    .sort((a, b) => a.lunes.localeCompare(b.lunes));

  for (const semana of cerradas) {
    const horas = normalizarHoras(semana.horas);
    jardin.semanasLiquidadas.push(semana.lunes);
    jardin.ultimaSemana = semana.lunes;
    if (horas < HORA_MINIMA) { jardin.rachaActual = 0; continue; }

    const racha = jardin.rachaActual + 1;
    const totalHoras = Math.round((jardin.totalHoras + horas) * 10) / 10;
    const logro = LOGROS.find((l) => !jardin.logros.includes(l.id) && l.cond({ horas, racha, totalHoras }));
    const especie = logro ? POR_ID.get(logro.especie) : especieBaseDe(semana.lunes);
    const vis = crecerPorHoras(horas);
    const planta = {
      lunes: semana.lunes,
      fin: sumarClaves(semana.lunes, 6),
      especie: especie.id,
      nombre: especie.nombre,
      horas,
      fechaObtencion: sumarClaves(semana.lunes, 6),
      fase: vis.fase === 'ninguna' ? 'brote' : vis.fase,
      floracion: floracionDe(horas),
      tamanoRelativo: vis.tamanoRelativo,
      tieneDetalle: vis.tieneDetalle,
      claseExtra: vis.claseExtra,
      logro: logro ? logro.id : null,
      logroNombre: logro ? logro.nombre : null,
    };
    jardin.coleccion.push(planta);
    nuevos.push(planta);
    if (logro) jardin.logros.push(logro.id);
    jardin.rachaActual = racha;
    jardin.mejorRacha = Math.max(jardin.mejorRacha, racha);
    jardin.recordHorasSemana = Math.max(jardin.recordHorasSemana, horas);
    jardin.totalHoras = totalHoras;
  }

  jardin.semanasLiquidadas.sort();
  return { jardin, nuevos };
}
function faseTexto(fase) {
  const mapa = { ninguna: "Sin planta", semilla: "Semilla", brote: "Brote", pequena: "Planta pequeña", desarrollada: "Planta desarrollada", florecida: "Planta florecida", totalmenteFlorecida: "Totalmente florecida" };
  return mapa[fase] || fase;
}
function catalogo() {
  return ESPECIES.map((e) => ({
    id: e.id,
    nombre: e.nombre,
    categoria: e.categoria,
    forma: e.forma,
    hoja: e.hoja,
    maceta: e.maceta,
    descripcion: e.descripcion,
    paleta: e.paleta ? { ...e.paleta } : undefined,
  }));
}

module.exports = {
  HORA_MINIMA,
  FASES,
  ESPECIES,
  ESPECIES_BASE,
  ESPECIES_ESPECIALES,
  LOGROS,
  jardinVacio,
  normalizarJardin,
  sincronizar,
  faseDe,
  floracionDe,
  crecerPorHoras,
  faseTexto,
  catalogo,
  especieBaseDe,
};
