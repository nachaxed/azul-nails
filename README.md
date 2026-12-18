# Azul Nails Studio — Web Oficial (`@nailsazul2026`)

Landing page de servicios, portfolio, experiencias y reserva de turnos por **WhatsApp + Bizum / Pago en el estudio** lista para publicar en 2 minutos con costo **0 €**.

## Cómo personalizar antes de publicar

### 1. Cambiar las fotos por las reales de Azul
Reemplazá los archivos en `assets/images/` manteniendo los mismos nombres:

- `hero-nails.jpg` — Foto principal de portada (horizontal).
- `work-french-glitter.jpg` — Set francesa con brillito.
- `work-burgundy-gems.jpg` — Set borgoña con pedrería.
- `work-acrylic-nude.jpg` — Set acrílico nude.
- `work-festive-red.jpg` — Set rojo festivo / nail art.
- `studio-desk.jpg` — Foto de la mesa de trabajo / espacio en Peluquería Aquario.
- `before-nails.jpg` y `after-nails.jpg` — Par de fotos para el comparador **Así llegó / Así se fue**.

### 2. Editar precios, servicios o textos
Todo está centralizado en [`js/data.js`](js/data.js):
- Teléfono de WhatsApp / Bizum (`phoneDisplay`, `phoneRaw`, `bizumNumber`)
- Servicios, precios en `€`, duración y badges (`services`)
- Extras opcionales (`extras`)
- Trabajos del portfolio (`portfolio`)
- Experiencias / reseñas iniciales (`initialReviews`)
- Franjas horarias (`timeSlots`)

## Cómo publicarla gratis (para poner el link en Instagram)

No necesita servidor ni base de datos:
1. **Netlify Drop** (la más rápida): entrá a [app.netlify.com/drop](https://app.netlify.com/drop) y arrastrá la carpeta `azul_nails` completa. En 10 segundos te da un link HTTPS listo para pegar en la bio de `@nailsazul2026`.
2. **Cloudflare Pages** o **Vercel**: conectá un repo de GitHub con esta carpeta y se actualiza automáticamente cada vez que cambies un precio o foto.
