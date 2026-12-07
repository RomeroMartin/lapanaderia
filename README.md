# La Panadería de Green Garden

Sitio estático (HTML + CSS + JS vanilla), sin build.

```
index.html
pedidos/{index.html,pedidos.css,pedidos.js}  ← pedidos de fiestas (arma el pedido y lo envía por WhatsApp)
link/{index.html,link.css}  ← página de links para redes (/link/)
styles.css
main.js
assets/{img,fonts}
robots.txt  _headers
wrangler.jsonc     ← config de Cloudflare Workers
.assetsignore      ← archivos del repo que no se publican
```

## Probar en local
```
python3 -m http.server 8000
```

## Deploy (Cloudflare Workers)
Cada merge a `main` se publica automáticamente (Workers Builds, repo vinculado en Cloudflare).
Conectar este repo en un proyecto de Cloudflare Workers. Comando de deploy: `npx wrangler deploy` (sin build). El `name` de `wrangler.jsonc` debe coincidir con el nombre del proyecto.

## Imágenes
Siempre en formato `.webp` dentro de `assets/img/`.

## Pedidos de fiestas
Documentación completa en [`docs/pedidos-y-links.md`](docs/pedidos-y-links.md).

- Precios, productos, días y horarios: bloque «DATOS PARA EDITAR» al inicio de `pedidos/pedidos.js`. Para habilitar un producto «Próximamente», borrar `prox:true`.
- El pedido no tiene fecha tope. Los accesos del menú (`data-fiestas`) se ocultan pasado `FIESTAS_HASTA` en `main.js`.
- No se guarda nada en servidor: el pedido viaja en el mensaje de WhatsApp. En el navegador solo se recuerda el carrito (sessionStorage).
