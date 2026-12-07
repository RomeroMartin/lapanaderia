# Pedidos de fiestas, WhatsApp y página de links

Documentación de lo agregado en el PR #23 y la página `/link/`. Todo es HTML + CSS + JS vanilla, sin backend y sin guardar datos del cliente.

## Mapa de archivos

| Archivo | Para qué sirve |
|---|---|
| `pedidos/index.html` | Página `/pedidos/`: estructura, header y footer del sitio |
| `pedidos/pedidos.css` | Estilos propios (prefijo `ped-`). Tema verde: fondo verde, texto crema, detalles dorados |
| `pedidos/pedidos.js` | Productos, precios, lógica del pedido y mensaje de WhatsApp |
| `link/index.html`, `link/link.css` | Página `/link/` (links para Instagram y WhatsApp) |
| `styles.css` | Estilos globales. Incluye `.wa-float` (botón flotante) y las reglas del menú |
| `main.js` | Menú mobile, estado Abierto/Cerrado y ocultamiento de los accesos de fiestas |
| `wrangler.jsonc` | Incluye `"previews": {}` (necesario para las vistas previas de ramas) |

## Pedidos de fiestas (`/pedidos/`)

### Cómo funciona
1. El cliente elige productos (hasta 5 por producto), día y horario de retiro, y completa su nombre.
2. La página arma un mensaje y abre `https://wa.me/5492212044260?text=...`.
3. El cliente toca **Enviar** en WhatsApp y el pedido llega al teléfono de la panadería.
4. La panadería responde con el total y los datos para la seña (50%). No se cobra online.

Si el cliente toca "Enviar" con datos incompletos, la página lo lleva al primer campo que falta y lo marca. También hay un botón **Copiar pedido** por si WhatsApp no abre.

### Qué se edita y dónde
Todo está en el bloque `DATOS PARA EDITAR` al inicio de `pedidos/pedidos.js`:
- `WA`: número de WhatsApp (solo dígitos, con código de país).
- `GRUPOS`: productos, descripción y precio. Un producto con `prox:true` se muestra como "Próximamente" y no se puede agregar. **Para habilitarlo, borrar `prox:true`.**
- `DIAS`: días de retiro y a qué fiesta pertenecen (`f`, se usa en el título del mensaje).
- `FRANJAS`: horarios de retiro (iguales para todos los días).
- `MAX`: máximo de unidades por producto.

Las fechas que se muestran en las tarjetas "Navidad / Año Nuevo" están escritas directo en `pedidos/index.html`.

### Decisiones tomadas
- **Sin fecha tope.** Los pedidos no se cierran solos pasada la fecha límite: la panadería puede extenderla si hay poco volumen. Las fechas del 20/12 y 27/12 son solo informativas.
- **Teléfono opcional.** El mensaje llega desde el WhatsApp del cliente. Si el pedido es para otra persona, puede dejar otro número. Vacío = "Contacto: este mismo WhatsApp". Si lo completa, se valida (8 a 15 dígitos).
- **Sin código de pedido** en el mensaje.
- **Privacidad.** No se guarda nada en servidor. En el navegador solo se recuerda el carrito (productos, día y horario) con `sessionStorage`; nunca nombre ni teléfono.
- **Seguridad.** Lo que escribe el cliente solo va al texto de WhatsApp (`encodeURIComponent`), nunca a `innerHTML`. Nombre, teléfono y notas tienen `maxlength`.
- **Precios.** Manda la lista de la página: el total del mensaje lo calcula el navegador y la panadería lo confirma por WhatsApp.
- **Sin JavaScript** hay un aviso con link directo a WhatsApp.

### Formato del mensaje
```
*PEDIDO DE FIESTAS · NAVIDAD*

*Retiro:* Jue 24/12 · 10hs - 15hs
*A nombre de:* Ana Pérez
*Contacto:* este mismo WhatsApp

*Productos*
• 2 × Panettone de chocolate — $ 70.000

*Total:* $ 70.000
*Seña (50%):* $ 35.000
```

### Fin de temporada
Los accesos a `/pedidos/` (menú, hero, footer, `/link/`) tienen el atributo `data-fiestas` y se ocultan pasado el 31/12/2026. Para cambiarlo, editar `FIESTAS_HASTA` en `main.js`. La página en sí no se borra ni se cierra. Para temporada nueva: actualizar `GRUPOS`, `DIAS`, las tarjetas de fechas y `FIESTAS_HASTA`.

## WhatsApp y horarios
- WhatsApp **221 204-4260** en "Dónde estamos", en el footer y en el botón flotante (abajo a la derecha, solo en el sitio principal, no en `/pedidos/`).
- Horarios reales: **lunes 07:00 a 17:00, martes a domingo 07:00 a 23:00**. Están en `main.js` (`closeAt`, estado Abierto/Cerrado), en los datos estructurados de `index.html` y en varios textos. Si cambian, buscar `17:00` en el repo.

## Página de links (`/link/`)
Página mobile para la bio de Instagram y otros perfiles: logo, estado Abierto/Cerrado y botones a pedidos de fiestas, WhatsApp, cómo llegar y la web, más una sección "Parte de Green Garden" con su logo y su web. No lleva botón de Instagram (el link vive ahí). Para agregar o quitar un botón, editar `link/index.html`. El botón de pedidos se oculta solo con `data-fiestas`. No está en el `sitemap.xml` a propósito.

## Probar y publicar
- Local: `python3 -m http.server 8000` y abrir `http://localhost:8000/pedidos/`.
- Cada merge a `main` se publica solo (Cloudflare Workers Builds).
- Vista previa de ramas: requiere `"previews": {}` en `wrangler.jsonc`. Sin eso el build de ramas falla con "missing a `previews` block". La URL aparece en el comentario de Cloudflare en el PR o en el panel (Workers → lapanaderia → Previews).

## Página 404
`404.html` se muestra cuando se abre una URL que no existe. Se activa con `"not_found_handling": "404-page"` en `wrangler.jsonc` (sin eso Cloudflare devuelve su error por defecto). Usa `/styles.css` con rutas absolutas para verse bien en cualquier ruta, y tiene `noindex`.
