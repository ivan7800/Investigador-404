# Investigador 404: Rol Cósmico en Solitario

Aventura retro de investigación y horror cósmico para **un jugador**, hecha en HTML, CSS y JavaScript puro. Funciona offline, guarda la partida en el navegador y no usa servidores, cuentas ni dependencias externas.

> Caso incluido: **El Faro que Recuerda**.

## Qué incluye

- Creación de investigador con 4 arquetipos.
- Sistema propio de tiradas d100.
- Salud, Cordura, Investigación, Ocultismo, Presencia y Suerte.
- Inventario, pistas, diario y registro de tiradas.
- 51 nodos narrativos y 6 finales.
- Guardado automático con `localStorage`.
- Exportar/importar partida en JSON con validación de seguridad.
- Mapa de investigación.
- Ambiente sonoro opcional generado por Web Audio, sin archivos externos.
- PWA offline con `manifest`, `service-worker` e iconos PNG/SVG.
- Interfaz responsive para móvil y escritorio.
- CSP básica en `index.html` para reducir riesgos en GitHub Pages.

## Cómo ejecutarlo

### Opción rápida

Abre `index.html` en el navegador.

### Opción recomendada para probar PWA/offline

Sirve la carpeta con un servidor local:

```bash
python -m http.server 8080
```

Después abre:

```text
http://localhost:8080
```

## Subir a GitHub Pages

1. Crea un repositorio nuevo.
2. Sube todos los archivos de esta carpeta.
3. En GitHub: `Settings` → `Pages`.
4. Source: `Deploy from a branch`.
5. Branch: `main` / `/root`.
6. Guarda y espera el enlace público.

## Estructura

```text
investigador-404-rol-cosmico-solitario/
├─ index.html
├─ styles.css
├─ app.js
├─ data/
│  └─ story.js
├─ assets/
│  ├─ icon.svg
│  ├─ icon-192.png
│  └─ icon-512.png
├─ service-worker.js
├─ manifest.webmanifest
├─ tools/
│  └─ verify-story.js
├─ AUDIT.md
├─ LICENSE
└─ README.md
```

## Auditoría legal / licencia creativa

Este proyecto es una aventura original de horror cósmico. No copia textos, reglas, marcas, tablas ni material protegido de juegos comerciales. El sistema de juego es propio y deliberadamente sencillo.

Evita usar nombres comerciales en el título, en la descripción pública del repositorio o en capturas promocionales. Puedes describirlo como:

> Rol cósmico en solitario, estilo librojuego retro, inspirado en el horror clásico de investigación.

## Verificación técnica

Ejecuta:

```bash
node --check app.js
node --check data/story.js
node --check service-worker.js
node tools/verify-story.js
```

El script revisa archivos esenciales, manifest, service worker, CSP básica, ids HTML, arquetipos, nodos, requisitos, efectos, enlaces narrativos, nodos inalcanzables y finales.

## Ideas para próximas versiones

- Segundo caso jugable.
- Modo semilla aleatoria para pistas y escenas.
- Exportar informe final en PDF.
- Editor visual de aventuras.
- Galería de expedientes del Universo 404.

## Estado

Versión: **1.1.0**  
Estado: **lista para GitHub**
