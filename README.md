# Con Amor de Mamá

Tienda online de columpios ergonómicos para bebé, hechos a mano en el sur de Chile ("Con Amor de Mamá"). Construida con Next.js, incluye landing de producto, blog editorial con IA (RAG) y checkout de pago.

## Qué incluye

- **Landing y ficha de producto** — presentación del columpio ergonómico, fotos reales del producto, contacto directo por WhatsApp.
- **Blog editorial** (`app/articulos`) — artículos de crianza y maternidad con diseño tipo revista, filtro por categoría, fecha/tiempo de lectura y relacionados.
- **Buscador con IA** — indexación de contenido con embeddings locales (`@huggingface/transformers`) y Gemini (`@google/generative-ai`), respaldado en Supabase.
- **Checkout de pago** (`app/pago`, `app/api/pago`) — flujo de compra del columpio.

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

Configura `.env.local` con las claves de Supabase y Google Generative AI (no incluidas en este repositorio).
