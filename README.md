# Página de venta de Rodaje

Sitio estático: se sube la carpeta tal cual a cualquier alojamiento.

- **Número de WhatsApp, precios y mensajes:** `config.js`. Mientras falte el número, la página no muestra botones de WhatsApp.
- **Muestra:** `assets/sample.mp4`, `assets/sample-guide.pdf`, y sus imágenes. Si cambia el video, actualiza el texto y los segundos (`data-at`) en `index.html`.
- **Dirección:** https://d13g0arj.github.io/rodaje-web/. Si cambia, actualízala en `index.html` (`canonical`, `og:url` y `og:image`).
- **Animaciones:** `motion.js` (GSAP y ScrollTrigger, en `assets/vendor`). Con "reducir movimiento" activado, la página se muestra quieta.
- **Cinta 3D de la portada:** `src/ribbon.js` (Three.js). Solo si la cambias: `npm install` y `npm run build`, que genera `assets/ribbon.js`. Sus cuadros están en `assets/frames.webp`.
