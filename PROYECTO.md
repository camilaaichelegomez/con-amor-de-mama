# Con Amor de Mamá Sur

## Recuperación

La tienda se recuperó en la rama local `recuperacion-vercel` a partir de `master` en `865b00b9ab08d7c3aeb6f03a3f89ad340563d0cc` y del código fuente del despliegue `dpl_835CMB3FUAkGZQHWSW29cHtVJwJk`, asociado a `49b887c319e4fcaf8231055123f925039c801696`. [Repositorio de origen](https://github.com/camilaaichelegomez/con-amor-de-mama) · [Despliegue de origen](https://vercel.com/camilaaichelegomezs-projects/conamordemamasur/835CMB3FUAkGZQHWSW29cHtVJwJk)

Se comprobaron los 132 archivos de código y recursos que Vercel conserva bajo `src/` contra su SHA-1. Se reutilizaron 97 archivos idénticos de GitHub y se descargaron 35 de Vercel. Todos están completos. El manifiesto y los originales de los dos archivos ajustados están en `.git/recuperacion-vercel/`. Los cinco archivos generados y la configuración local de desarrollo también quedaron respaldados allí. Las siete capturas de `_shots/` se conservan en el directorio local y están excluidas por `.gitignore`.

Se conservó `.gitignore` de GitHub. `components/BotonPagar.tsx`, presente en la versión anterior, salió del árbol recuperado porque el despliegue ya usa el carrito y no tiene referencias a ese componente.

## Arquitectura y comprobación

| Área | Implementación | Resultado local |
| --- | --- | --- |
| Tienda y recursos | Next.js 16 App Router, React 19, TypeScript y Tailwind. Fotografías y diseños en `public/`, con las imágenes originales en `columpios en stock/`. Enlaces comerciales a WhatsApp. | Portada, producto, fotos de muestra y enlaces de WhatsApp comprobados. |
| Carrito y envío | `lib/cart-context.tsx` guarda el carrito en `localStorage`. `/carrito` abre el formulario de nombre, teléfono, dirección y comuna. | Dos diseños distintos, conservación tras recarga y envío probados en navegador. |
| Mercado Pago y pedidos | `POST /api/pago` guarda una fila por diseño en Supabase con una referencia común y solicita una sola preferencia. `POST /api/pago/webhook` consulta el pago y actualiza las filas vinculadas. | Preferencia, redirección, dos pedidos pendientes y actualización por webhook verificados con servicios simulados. |
| Panel y CSV | `/admin/pedidos` y `/admin/pedidos/exportar` consultan la tabla `pedidos`. `middleware.ts` exige autenticación HTTP Basic. | Ambas rutas devolvieron 401 con credenciales ausentes o inválidas y 503 sin contraseña configurada. Con credenciales locales válidas, se probó la lectura y exportación de dos pedidos ficticios. |
| Asistente | `/asistente` llama a `POST /api/agente`, que recupera contexto y usa Gemini mediante Vertex AI. | Interfaz y enlace a fuentes probados con respuesta simulada. La API rechazó preguntas vacías y señaló la falta de credenciales. Vertex AI no se invocó. |
| Biblioteca y artículos | Seis artículos en Markdown. Corpus de Europe PMC con 2.106 estudios, índice científico de 2.106 registros e índice de artículos de 26 registros. Los vectores tienen 384 dimensiones. `lib/rag.ts` usa el índice local y, con Supabase configurado, consulta `buscar_maternidad` para los estudios. | Índices íntegros, dependencias de embeddings cargadas y listado y detalle de artículo comprobados. |

## Variables de entorno

| Variable | Uso |
| --- | --- |
| `ADMIN_PASSWORD` | Contraseña del panel y CSV. El usuario está definido en `middleware.ts`. |
| `MERCADOPAGO_ACCESS_TOKEN` | Token de servidor para crear preferencias y consultar pagos. |
| `SUPABASE_URL` | URL de la instancia de Supabase. |
| `SUPABASE_SERVICE_KEY` | Clave de servidor para operar sobre `pedidos`. |
| `SUPABASE_ANON_KEY` | Clave opcional de lectura para el índice científico. |
| `GOOGLE_VERTEX_CREDENTIALS` | JSON de la cuenta de servicio de Google Cloud para Vertex AI. |
| `GOOGLE_VERTEX_PROJECT_ID` | ID opcional. Por defecto se lee de la cuenta de servicio. |
| `GOOGLE_VERTEX_LOCATION` | Región opcional. Por defecto `us-central1`. |
| `GEMINI_API_KEY` | Variable del script histórico `scripts/subir-supabase.mjs`. El asistente actual usa Vertex AI. |
| `MAX_POR_TEMA` | Límite opcional para la descarga del corpus. |

Las credenciales se proporcionan al servidor mediante su entorno. La prueba usó valores ficticios en memoria. `supabase-pedidos.sql` habilita RLS y `supabase-maternidad.sql` define el índice vectorial. Los scripts SQL y los de carga de datos quedaron sin ejecutar.

## Ejecutar y validar

Con Node.js 24 y npm, desde la raíz del proyecto:

```sh
npm ci --ignore-scripts
npx next typegen
npx tsc --noEmit --incremental false
npm run lint
npm run build
npm run start -- --hostname 127.0.0.1
```

TypeScript aprobó. ESLint aprobó con tres advertencias de variables sin usar. El build de producción con Webpack aprobó. Se comprobaron once rutas y recursos públicos, además del panel, CSV y las APIs con datos de prueba. Los resultados locales están en `.git/recuperacion-vercel/validacion/`.

## Ajustes de validación

- `lib/cart-context.tsx` lee el carrito persistido mediante una microtarea después de montar el componente. Se conserva el primer render y la persistencia. El ajuste resuelve el error de lint por actualización síncrona en el efecto.
- `package.json` usa Webpack en `dev` y `build`. Turbopack fallaba al resolver la fuente Fredoka en este equipo. Webpack compila con las fuentes originales. [Guía de Next.js 16](https://nextjs.org/docs/app/guides/upgrading/version-16#turbopack-by-default)

## Estado y pendientes

- La revisión del árbol de Git no detectó claves, contraseñas, tokens ni archivos de datos de clientes. Los pedidos usados en pruebas eran ficticios. Se cotejaron las fotos JPEG y no se encontraron etiquetas EXIF de GPS.
- Queda pendiente una prueba conectada a Vertex AI y a instancias de prueba de Mercado Pago y Supabase. El webhook original consulta cada pago mediante la API, pero carece de verificación de firma. La exportación original escapa separadores y comillas, pero carece de neutralización de fórmulas. El checkout original puede continuar si falla la inserción de un pedido. Estos puntos se preservaron durante la recuperación.
- El dominio público respondió HTTP 200 y continúa asociado al despliegue `dpl_835CMB3FUAkGZQHWSW29cHtVJwJk`. `master` local y remoto permanecen en `865b00b9ab08d7c3aeb6f03a3f89ad340563d0cc`. No se realizó push, merge, despliegue ni compra real.
- La configuración consultada de `conamordemamasur` no tiene un repositorio Git conectado. Un push a la rama recuperada no activaría un despliegue de este proyecto en su configuración actual. La publicación posterior requiere revisar de nuevo esa configuración.
