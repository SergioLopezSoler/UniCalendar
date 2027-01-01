<div align="center">

# UniCalendar

**Calendario de estudio 100 % local: sin cuentas, sin nube y sin instalar nada para usarlo.**

[![Descargar para Windows](https://img.shields.io/badge/Descargar-Windows%20(.exe)-0ea5e9?style=for-the-badge&logo=windows&logoColor=white)](../../releases/latest)

[Descargar última versión](../../releases/latest) · [Todas las versiones](../../releases) · [Licencia MIT](./LICENSE)

</div>

---

## Descargar la app

### Windows — un solo archivo, sin instalar Node.js

1. Pulsa el botón **Descargar para Windows** (o abre [Releases](../../releases/latest)) y descarga `UniCalender-win-x64.zip`.
2. Descomprime el ZIP en la carpeta que quieras.
3. Abre **`UniCalender.exe`**.

Dentro hay **un único ejecutable**: el servidor local va embebido y se extrae solo la primera vez. No hay instalador, no se pide Node.js y no se crea ninguna cuenta.

- Los datos se guardan en `%APPDATA%\UniCalender`. Para llevarlo en un USB, crea una carpeta `data` junto al `.exe` y se usa esa carpeta (modo portable).
- Requiere Microsoft Edge WebView2: ya viene incluido en Windows 11; en Windows 10 la app te ofrece el enlace para instalarlo.

### Desde el código fuente (Windows, macOS o Linux)

Necesitas [Node.js](https://nodejs.org/) 18 o superior:

```bash
npm start
```

Abre `http://localhost:4271`. También puedes descargar el código con **Code → Download ZIP** y ejecutar `iniciar.ps1` en Windows, o clonar este repositorio y hacer `npm start` dentro de la carpeta.

---

## Qué incluye

- **Calendario semanal, mensual y anual**, con exámenes, horas de clase y pequeños objetivos con fecha límite marcados sobre el día.
- **Asignaturas personalizables**: nombre, color, semestre, temas y partes.
- **Estudio**: horas por asignatura, metas semanales, horas restantes hasta una fecha, progreso y notas por criterios.
- **Tareas y mini-objetivos**: prioridades, fechas, repasos y panel de objetivos pequeños.
- **Jardín**: crece semana a semana según las horas estudiadas, con especies, macetas, rachas y logros.
- **Rutina semanal / gimnasio**, modo enfoque y buscador rápido (`Ctrl+K`).
- **Apariencia**: tema claro/oscuro, paletas (azul, bosque, lavanda, obsidiana), tipografía y logo propios.
- **iCal opcional**: conecta un horario público o Google Calendar por URL; todo funciona igual sin feeds.

## Privacidad

Todo se queda en tu equipo: no hay cuentas, sincronización en la nube, telemetría ni dependencias externas en tiempo de ejecución. El estado vive en `data/` (o `%APPDATA%\UniCalender` en la app de Windows), y tanto `data/` como `config.json` están ignorados por git para que no se suban por accidente.

Si configuras feeds iCal, revisa tu `config.json` antes de compartirlo: esas URLs pueden ser privadas.

## Configuración

La app se configura desde su propia interfaz o editando `data/config.json` (creado al arrancar). `config.example.json` es la plantilla de referencia:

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

También puedes usar `npm run setup` para elegir puerto, zona horaria y feeds con un asistente.

## Compilar la app de Windows

Si quieres generar tú el `.exe` (solo Windows, Node.js 20+ y .NET 8 SDK):

```bash
npm run build:exe
```

Genera `dist/UniCalender.exe`, que ya incluye el servidor embebido. El servidor se extrae en `%APPDATA%\UniCalender\runtime` (o `data\runtime` en modo portable) y solo se reemplaza si cambia de versión.

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm start` | Arranca el servidor y abre la app |
| `npm run start:server` | Arranca solo el servidor |
| `npm run setup` | Asistente de configuración inicial |
| `npm test` | Ejecuta los tests (`node --test`) |
| `npm run build:exe` | Compila el `.exe` de Windows en `dist/` |

En Windows también hay scripts de conveniencia: `iniciar.ps1`, `iniciar-oculto.vbs` e instaladores para arrancar al iniciar sesión.

## Estructura

```text
UniCalendar/
├── desktop/             # Host de escritorio (WebView2 / .NET 8)
├── public/              # Frontend (HTML, CSS, JS)
├── scripts/             # Setup, build y utilidades
├── server/              # Backend Node.js (API, iCal, jardín, planificación, avisos, store)
├── test/                # Tests (node:test)
├── config.example.json
├── package.json
└── README.md
```

## Licencia

[MIT](./LICENSE)
