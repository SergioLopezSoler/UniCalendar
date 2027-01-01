<div align="center">

# UniCalender

**Calendario local y personalizable para organizar tu semana de estudio.**

[![License: MIT](https://img.shields.io/badge/License-MIT-2ea44f)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Tests](https://img.shields.io/badge/tests-node--test-1f6feb)](#scripts)

</div>

---

UniCalender es **100 % local**: un servidor Node.js y un frontend en HTML/CSS/JS sin dependencias externas. No hay cuentas, sincronización en la nube ni servicios de terceros. Tus datos se guardan solo en tu equipo.

## Funciones

- **Calendario semanal, mensual y anual** con vista clara de lo que tienes cada día.
- **Asignaturas personalizables**: nombre, color, semestre y temas/partes.
- **Seguimiento de estudio**: horas, metas semanales y progreso por asignatura.
- **Tareas, exámenes y notas** para organizar el trabajo pendiente.
- **Gimnasio / rutina semanal**: bloques horarios configurables por día y por semana.
- **Jardín**: crece semana a semana con las horas de estudio; especies, macetas, rachas y logros.
- **Apariencia**: temas claro/oscuro, paletas de color (azul, bosque, lavanda, obsidiana), tipografía renovada y logo propio.
- **Importación por iCal (opcional)**: conecta una URL pública de horario o un calendario de Google por URL iCal.
- **App de escritorio para Windows**: ventana propia (WebView2), sin navegador.

## Inicio rápido

### Opción A: aplicación de Windows (sin instalar Node.js)

1. Descarga `UniCalender-win-x64.zip` desde la pestaña **Releases** de este repositorio.
2. Descomprímela en una carpeta.
3. Abre `UniCalender.exe`.

Es un único ejecutable: el servidor local va embebido y se extrae automáticamente al primer arranque. Los datos se guardan en `%APPDATA%\UniCalender`. Modo portable: si creas una carpeta `data` junto al `.exe`, los datos se guardan ahí. Requiere Microsoft Edge WebView2.

### Opción B: descargar el ZIP

1. Descarga el código desde **Code → Download ZIP** en este repositorio.
2. Descomprime la carpeta e instala [Node.js](https://nodejs.org/) 18 o superior.
3. Entra en la carpeta y ejecuta:

   ```bash
   npm start
   ```

   En Windows también puedes ejecutar `iniciar.ps1` con PowerShell.

4. Abre en el navegador: http://localhost:4271

### Opción C: clonar con Git

Clona este repositorio y, dentro de la carpeta descargada, ejecuta `npm start`.

## Configuración inicial

```bash
npm run setup
```

El asistente crea `data/config.json` con tu institución (opcional), puerto, zona horaria, meta de horas y feeds iCal opcionales. No sobrescribe nada sin preguntar.

> La app lee la configuración desde `data/config.json`. `config.example.json` es solo una plantilla de referencia.

Al arrancar, la app crea la carpeta `data/` para guardar tu estado. **`data/` y `config.json` están ignorados por git** para evitar subir información personal.

## Personalización

Todo se puede adaptar desde la propia app (o desde `config.json`):

- **Asignaturas**: añade las tuyas con nombre, abreviatura, color y semestre.
- **Horario / calendario**: importa un feed iCal o trabaja en local sin feeds.
- **Metas de estudio**: define tu objetivo de horas semanales.
- **Gimnasio**: configura franjas y días a tu rutina (vacío por defecto).
- **Tareas, notas y jardín**: se guardan localmente en `data/`.
- **Apariencia**: cambia entre modo claro/oscuro y paletas de color desde los ajustes o el botón de tema.

### Ejemplo de configuración

`config.example.json` incluye una base limpia:

```json
{
  "institucion": "",
  "puerto": 4271,
  "modoVentana": "app",
  "navegador": "",
  "zona": "Europe/Madrid",
  "refrescoMinutos": 30,
  "ualUrl": "",
  "googleIcalUrl": "",
  "horasAsignaturas": null,
  "metaHorasSemana": 40,
  "asignaturas": []
}
```

## Aplicación de escritorio (Windows)

La app de escritorio usa una ventana nativa (WebView2) y un servidor local interno. No necesita Node.js instalado.

Para compilarla:

```bash
npm run build:exe
```

Salida en `dist/`:

- `UniCalender.exe` — único ejecutable: incluye la ventana propia (WebView2) y el servidor local embebido.

Requiere Node.js 20+ y .NET 8 SDK para compilar. El servidor se extrae al primer arranque en `%APPDATA%\UniCalender\runtime` (o `data\runtime` en modo portable) y se reemplaza solo si cambia de versión.

## Scripts

- `npm start` — inicia y abre la app.
- `npm run start:server` — inicia solo el servidor.
- `npm test` — ejecuta los tests (`node --test`).
- `npm run setup` — asistente de configuración inicial.
- `npm run build:exe` — genera la app de escritorio en `dist/` (Windows).
- `npm run commit-diario -- "mensaje"` — crea un commit **local** (nunca hace push).

En Windows también hay scripts de conveniencia: `iniciar.ps1`, `iniciar-oculto.vbs` e instaladores para inicio automático.

## Estructura del proyecto

```text
UniCalender/
├── desktop/             # Host de escritorio (WebView2 / .NET 8)
├── public/              # Frontend (HTML, CSS, JS)
├── scripts/             # Setup, build y utilidades
├── server/              # Backend Node.js (API, feeds iCal, jardín, planificación, avisos, store)
├── test/                # Tests (node:test)
├── config.example.json
├── package.json
└── README.md
```

## Privacidad

- Sin cuentas, sin nube y sin telemetría: los feeds iCal son opcionales y se guardan solo en tu equipo.
- El estado local se guarda en `data/` o `%APPDATA%\UniCalender` en modo app.
- Revisa tu `config.json` antes de compartir nada: los feeds iCal pueden contener URLs privadas.

## Tecnologías

- **Node.js** (sin dependencias externas en runtime)
- **JavaScript** (frontend vanilla)
- **HTML / CSS**
- Tests con el runner nativo de Node (`node --test`)

## Licencia

Este proyecto está bajo licencia [MIT](./LICENSE).
