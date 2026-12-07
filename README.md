# Con Amor de Mamá

Tienda online de columpios ergonómicos para bebé, hechos a mano en el sur de Chile ("Con Amor de Mamá"). Construida con Next.js, incluye landing de producto, blog editorial con IA (RAG) y checkout de pago.

## Qué incluye

- **Landing y ficha de producto** — presentación del columpio ergonómico, fotos reales del producto, contacto directo por WhatsApp.
- **Blog editorial** (`app/articulos`) — artículos de crianza y maternidad con diseño tipo revista, filtro por categoría, fecha/tiempo de lectura y relacionados.
- **Buscador con IA** — indexación de contenido con embeddings locales (`@huggingface/transformers`) y Gemini (`@google/generative-ai`), respaldado en Supabase.
- **Checkout de pago** (`app/pago`, `app/api/pago`) — flujo de compra del columpio con Mercado Pago; pide datos de envío antes de pagar y los guarda en Supabase (tabla `pedidos`).
- **Panel de pedidos** (`/admin/pedidos`) — protegido con usuario/contraseña, muestra cada pedido con nombre, teléfono y dirección para saber a dónde despachar.

## Stack

- Next.js + TypeScript
- Tailwind (paleta terracota/crema, tipografías Fraunces + Source Sans 3)
- Supabase (persistencia de índice de contenido)
- Google Generative AI (Gemini) para búsqueda semántica

## Scripts

```bash
npm run dev              # entorno de desarrollo
npm run indexar          # indexa el contenido del blog
npm run fuentes          # obtiene el corpus de fuentes
npm run indexar-corpus   # indexa el corpus completo
npm run subir-supabase   # sube el índice a Supabase
```

## Variables de entorno

Configura `.env.local` con las claves de Supabase, Google Generative AI y Mercado Pago (no incluidas en este repositorio):

```
GEMINI_API_KEY=
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_KEY=
MERCADOPAGO_ACCESS_TOKEN=   # Access Token de https://www.mercadopago.cl/developers/panel/app
ADMIN_PASSWORD=             # protege /admin/pedidos (usuario fijo: camila)
```

Sin `MERCADOPAGO_ACCESS_TOKEN`, el botón "Pagar ahora" muestra un error controlado en vez de romper la página. Sin `ADMIN_PASSWORD`, `/admin/pedidos` queda bloqueado (falla cerrado). Agrega ambas variables en Vercel → Settings → Environment Variables para que funcionen en producción.

Antes de usar el checkout, corre una vez `supabase-pedidos.sql` en Supabase → SQL Editor para crear la tabla `pedidos`.
