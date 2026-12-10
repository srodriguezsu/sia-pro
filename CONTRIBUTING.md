# Contribuir a SIA UNAL Pro

¡Gracias por querer ayudar! Esta guía resume cómo trabajar en el proyecto.

## Preparar el entorno

```bash
git clone https://github.com/srodriguezsu/sia-pro.git
cd sia-pro
npm install
npm run build
```

Carga la carpeta `dist/` en `chrome://extensions/` con el modo de desarrollador activado ("Cargar descomprimida"). Tras cada `npm run build`, recarga la extensión y refresca la página del SIA.

## Dónde está cada cosa

| Carpeta | Contenido |
| --- | --- |
| `src/domain/` | Lógica pura: promedios, PAPA, avance, horarios. Sin acceso al DOM. |
| `src/scraper/` y `src/utils/selectors.js` | Lectura de las páginas del SIA. |
| `src/ui/` | Paneles y botones que la extensión inyecta. |
| `public/css/` | Estilos. |
| `public/manifest.json` | Manifiesto MV3. |

## Flujo de trabajo

1. Abre un issue (o comenta en uno existente) para acordar el cambio.
2. Crea una rama desde `master`.
3. Haz commits pequeños y descriptivos, en español, con prefijos tipo `feat:`, `fix:`, `docs:`.
4. Prueba el cambio en el SIA real con tu cuenta.
5. Abre un pull request explicando qué cambia y cómo lo probaste.

## Privacidad

- La extensión **no envía datos académicos a ningún servidor**: todo queda en el `localStorage` del navegador. No agregues código que cambie esto.
- Nunca subas capturas, HTML guardado o archivos CSV con datos reales (notas, nombres, documentos) al repositorio, a issues ni a pull requests. Tápalos o usa datos inventados.
