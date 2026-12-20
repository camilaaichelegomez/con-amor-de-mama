# Con Amor de Mamá Sur

## Panel administrativo · Misión 04

El panel vive en `/admin`. Su navegación incluye Resumen, Productos, Inventario, Pedidos y Configuración comercial. Usa la autenticación HTTP Basic del proyecto y verifica la autorización en las rutas de escritura. En producción se debe usar el origen HTTPS configurado. La clave de servicio de Supabase solo se carga en el servidor.

### Operación

- En Productos puedes crear categorías y productos, editar su descripción, activar, desactivar o archivar, y administrar variantes con un SKU permanente y precios regular y promocional. El precio vigente se aplica al catálogo, al asistente y al checkout. Un producto archivado deja de aparecer públicamente y conserva sus fotos, variantes y pedidos.
- Carga fotografías desde el campo de archivos del producto guardado. La primera imagen es la principal. Puedes moverlas o reemplazarlas. Se conserva la proporción y se optimiza una copia JPEG de hasta 1.600 píxeles por lado, sin ampliar imágenes pequeñas. El servidor retira los metadatos de las copias. Si el decodificador no admite una foto HEIC, carga una copia JPEG.
- En Inventario elige una variante y registra un ajuste, el agotamiento o una venta externa. Cada operación guarda el canal, motivo, fecha y cambios de unidades. Puedes fijar el umbral de alerta y consultar los 100 movimientos recientes. El historial completo permanece en la base.
- El inventario separa unidades disponibles, reservadas y vendidas. Checkout y ajustes manuales comparten el mismo saldo y son atómicos. Los pedidos conservan los nombres e importes del momento de la compra. Se mantienen el panel de pedidos y la exportación CSV.
- Configuración comercial modifica la tarifa para el despacho nacional de una unidad. La entrega en La Unión sigue siendo gratuita. El despacho nacional de varias unidades queda bloqueado, incluso si hay una variable antigua de modalidad.

### Reservas vencidas

En Inventario, el botón **Verificar en Mercado Pago** consulta los pagos de la referencia y exige resultados completos. Un pago aprobado se aplica con idempotencia. Los pagos pendientes, las respuestas incompletas y los estados dudosos conservan la reserva. El stock de una reserva que tuvo un pago aprobado no se repone automáticamente.

La liberación exige el vencimiento de la preferencia cuando hay una registrada, 24 horas de margen y dos verificaciones sin pagos activos separadas por al menos una hora. La revisión se inicia desde el panel. Un pago aprobado tardío debita unidades disponibles solo si alcanzan para todo el pedido. Si ya se vendieron, la reserva pasa a revisión y queda registrada sin saldo negativo.

[API de preferencias y búsqueda de pagos](https://www.mercadopago.cl/developers/en/reference/online-payments/checkout-pro-preferences/overview)

### Migraciones e imágenes

Para un entorno aislado nuevo, aplica `supabase-pedidos.sql`, `supabase-navidad-2026.sql` y las migraciones de `supabase/migrations/` en orden. Conservan los pedidos y saldos previos; no cargan cantidades iniciales. El bucket `catalogo-tienda-v4` es privado. Una política restrictiva bloquea operaciones directas de `anon` y `authenticated`. El servidor permite leer fotos de productos publicados y autoriza fotos privadas para el panel.

[Políticas de Supabase Storage](https://supabase.com/docs/guides/storage/security/access-control)

### Validación y vista local

La prueba usa PostgreSQL en memoria, un doble local de Supabase Storage y un doble de Mercado Pago. Las pruebas ejercitan el navegador móvil, creación y edición, promociones, fotos, ajustes y ventas externas, la última unidad bajo solicitudes concurrentes, conciliación, permisos y pedidos históricos. No se conectaron servicios de producción.

La vista previa usa una base local persistente separada y archivos locales para las fotos que se suban desde ese panel. Parte con los productos del proyecto y sin cantidades ficticias. En la vista previa, Mercado Pago está desactivado. Las bitácoras, los scripts de prueba y los datos locales están en `.git/admin-tienda-v4/`.

Siguen pendientes la incorporación de las fotos y existencias reales, la confirmación del despacho de varias unidades y una validación con Supabase Storage y Checkout Pro de prueba antes de habilitar ventas.


## Historial de la Misión 03

Las secciones siguientes registran el estado al terminar la fase comercial anterior.

## Navidad 2026

`navidad-2026` parte del commit de recuperación `0c59e8b5e0d72880fb682b9e27a1e4a82279e13b`. Ese commit está respaldado en `recuperacion-vercel` en GitHub. Los cambios comerciales de Navidad se revisan localmente. [Respaldo de la recuperación](https://github.com/camilaaichelegomez/con-amor-de-mama/tree/recuperacion-vercel)

## Precios y compra

- El columpio cuesta **$36.900 CLP**. La entrega a domicilio en La Unión es gratuita. Para una unidad en el resto de Chile, el despacho cuesta **$4.000** y el total es **$40.900**.
- `lib/producto.ts` contiene las condiciones y características confirmadas. `lib/compra.ts` calcula el pedido. El formulario muestra la cotización de servidor que el checkout vuelve a calcular antes de reservar y generar una preferencia de Mercado Pago.
- Para varias unidades fuera de La Unión, el pago queda detenido mientras `DESPACHO_MULTIPLE` esté vacío. Admite `pedido` o `unidad` en el servidor. Los dos modos se probaron con datos ficticios. La modalidad comercial sigue por confirmar.
- El carrito se conserva al abandonar o cancelar el pago. En la misma pestaña, si se repite la misma selección y los mismos datos, se puede retomar la preferencia vigente sin descontar otra reserva. La sesión guarda un identificador y una huella del intento, sin guardar los campos del formulario en texto.

## Catálogo y fotografías

Los nombres se editan en `data/catalogo-navidad.json`. Mantén estable el `sku` de cada diseño, porque también identifica sus fotos, stock y pedidos. El catálogo de Navidad tiene los nueve diseños solicitados. Los doce diseños anteriores y sus fotografías se conservan archivados. El catálogo usa únicamente las fotografías incorporadas a las carpetas del proyecto.

| Diseño | Carpeta dentro de `public/catalogo/` |
| --- | --- |
| Bosque chileno | `bosque-chileno/` |
| Dinosaurios | `dinosaurios/` |
| Océano encantado | `oceano-encantado/` |
| Unicornios pastel | `unicornios-pastel/` |
| Unicornios fucsia | `unicornios-fucsia/` |
| Lunas y estrellas | `lunas-y-estrellas/` |
| Elefantitos verde | `elefantitos-verde/` |
| Elefantitos rosa | `elefantitos-rosa/` |
| Elefantitos pastel | `elefantitos-pastel/` |

Guarda la fotografía principal de cada diseño como `principal.jpg` y una segunda vista como `detalle.jpg`, si la tienes. Conserva el archivo fotográfico original. La ficha muestra cada foto completa y habrá que volver a compilar después de incorporar fotografías a esta versión. Las tarjetas sin una imagen presentan el estado «Fotografía pendiente».

La disponibilidad de compra depende de `inventario_tienda`. Un diseño sin fila activa queda por confirmar, y una fila activa con cero unidades figura como agotada. La migración crea la estructura sin insertar cantidades reales.

## Arquitectura y próxima administración

- Next.js App Router, React y TypeScript reutilizan la portada, fichas, artículos, asistente y rutas de pago recuperadas. Los productos tienen un identificador estable, nombre, categoría, descripción, precio y fotos. El registro del pedido guarda su nombre y precio al comprar.
- `supabase-navidad-2026.sql` agrega disponibilidad y reservas transaccionales sobre el esquema `supabase-pedidos.sql`. El servidor reserva y registra el pedido antes de contactar Mercado Pago. El webhook valida la firma y concilia el identificador, referencia, importe, moneda y estado con los datos almacenados. La operación es idempotente y mantiene el estado ante notificaciones repetidas o fuera de orden. [Notificaciones de Checkout Pro](https://www.mercadopago.cl/developers/en/docs/checkout-pro-preferences/payment-notifications)
- El panel y el CSV conservan autenticación HTTP Basic mediante `proxy.ts` y verifican la autorización en la ruta. La exportación usa `lib/csv.ts` para neutralizar fórmulas y se entrega sin caché compartida.
- El asistente responde las preguntas comerciales con la ficha vigente y mantiene Vertex AI y la biblioteca científica para crianza. Se conserva el artículo del columpio, corregido. Su entrada vectorial anterior queda fuera de la recuperación de texto hasta volver a indexarla. Los demás artículos e índices siguen disponibles.
- Para el panel futuro, la estructura admite llevar los metadatos de producto a una tabla vinculada por `sku`, con gestión de imágenes, precio, stock y estados. Las promociones se pueden modelar con vigencia y reglas calculadas en el servidor. El mismo esquema puede alojar otras categorías infantiles. Esta fase conserva el panel de pedidos y prepara ese modelo.

## Configuración

| Variable | Uso |
| --- | --- |
| `TIENDA_ORIGEN` | Origen HTTPS de la tienda fuera del entorno local. Se usa para el retorno del checkout y el webhook. |
| `MERCADOPAGO_ACCESS_TOKEN` | Credencial de servidor para preferencias y consulta de pagos. |
| `MERCADOPAGO_WEBHOOK_SECRET` | Firma secreta de las notificaciones de la aplicación de Mercado Pago. |
| `DESPACHO_MULTIPLE` | Modalidad privada pendiente de confirmación. |
| `ADMIN_PASSWORD` | Contraseña de las rutas administrativas. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` | Conexión de servidor para inventario, reservas y pedidos. |
| `SUPABASE_ANON_KEY` | Clave de lectura opcional para la biblioteca científica. |
| `GOOGLE_VERTEX_CREDENTIALS` | JSON de cuenta de servicio de Vertex AI. |
| `GOOGLE_VERTEX_PROJECT_ID`, `GOOGLE_VERTEX_LOCATION` | Proyecto y región opcionales para Vertex AI. |
| `GEMINI_API_KEY`, `MAX_POR_TEMA` | Variables de scripts de carga histórica y descarga del corpus. |

## Validación local

Con Node.js 24 y las dependencias del lockfile, se ejecutaron `next typegen`, TypeScript sin emisión, `npm run lint` y `npm run build`. TypeScript y Webpack aprobaron. ESLint aprobó con tres advertencias preexistentes.

Las pruebas usaron PostgreSQL en memoria y un servidor local que simuló Mercado Pago. Comprobaron la experiencia móvil, los dos destinos de despacho, la coincidencia de importes, la última unidad bajo solicitudes concurrentes, el registro obligatorio del pedido, las firmas, las notificaciones repetidas, el acceso administrativo, el CSV y la respuesta comercial de la asistente. La evidencia local está en `.git/navidad-2026-validacion/`.

## Pendientes antes de publicar

1. Incorporar las fotos reales y confirmar el stock de cada diseño.
2. Confirmar cómo aplicar los $4.000 cuando el despacho nacional incluye más de una unidad.
3. Configurar y validar las integraciones en instancias de prueba autorizadas. La migración se ejecutó solo en la base aislada. Las preferencias vencen a los 30 minutos. Las reservas sin conciliación se conservan para evitar sobreventa y requieren una revisión de pagos pendientes antes de devolver unidades al stock. Definir esa revisión operativa antes de habilitar compras reales.
4. Completar el panel de catálogo y actualizar el índice del artículo de producto cuando corresponda.

El respaldo de GitHub se limitó a `recuperacion-vercel`. Antes del respaldo se comprobó el remoto, se revisó su commit y se verificó que el repositorio no registraba workflows ni webhooks, y que el proyecto Vercel estaba desvinculado de Git. `master`, el despliegue publicado y la base de producción se conservaron intactos.

## Procedencia

La versión anterior se recuperó del despliegue `dpl_835CMB3FUAkGZQHWSW29cHtVJwJk`, asociado al SHA `49b887c319e4fcaf8231055123f925039c801696`. Los 132 archivos originales se verificaron por SHA-1. El manifiesto y los originales modificados durante aquella recuperación siguen en `.git/recuperacion-vercel/`. [Despliegue publicado](https://vercel.com/camilaaichelegomezs-projects/conamordemamasur/835CMB3FUAkGZQHWSW29cHtVJwJk)

## Revisión móvil

En `/admin?tab=productos`, pulsa **Crear producto** y luego **Guardar borrador**. Puedes cerrar la ficha y retomarla desde **Buscar o editar productos**. El borrador queda fuera del catálogo. Una vez guardado puedes añadir fotos y ajustar el stock desde la misma ficha. **Publicar en la tienda** activa el producto después de guardar sus cambios.

**Galería** admite varias imágenes. **Cámara** solicita la cámara trasera cuando el navegador del teléfono admite captura directa. Puedes añadir fotos después de guardar el borrador. Antes de enviar, las fotos grandes se reducen en el dispositivo cuando son compatibles; el servidor vuelve a limitar sus dimensiones sin deformarlas. Si una copia HEIC no se puede procesar, el panel indica que se elija una copia JPEG. La carga es secuencial, muestra el progreso y permite reintentar únicamente las fotos pendientes.

### Vista privada de revisión

El proyecto de Vercel `conamordemama-pruebas-movil` está separado de la tienda publicada. En Vercel Preview se configura `PRUEBAS_PRIVADAS=1` y una contraseña `ADMIN_PASSWORD` propia. Ese modo exige autenticación también para la vista pública del catálogo y sus imágenes, evita la indexación y desactiva las rutas de pago y conciliación con Mercado Pago.

Las migraciones se aplican únicamente en la instancia nueva de Supabase, con su bucket privado para imágenes. El servidor admite `SUPABASE_SERVICE_KEY` y el nombre `SUPABASE_SERVICE_ROLE_KEY` de la integración nativa. La cuenta Preview no comparte pedidos, inventario, imágenes ni credenciales con producción. Los comandos de preparación se guardan en `.git/mobile-preview-v5/`.

Se verificó el flujo de borrador, carga múltiple, cámara por selector simulado, stock, publicación y tienda con un navegador de 390 píxeles y latencia simulada. La apertura de la cámara y el acceso desde la red celular se comprueban posteriormente en un teléfono real.

## Misión 06

Se conserva la identidad visual restaurada: rosa, celeste, Fredoka, Nunito, ilustraciones infantiles, tarjetas sticker y botones redondeados. No se modificaron los componentes funcionales del carrito, inventario, reservas, pedidos, Mercado Pago, Supabase, biblioteca ni asistente.

La carpeta columpios en stock se inspeccionó visualmente. Se identificaron cuatro estampados: Dinosaurios, Fauna chilena, Fauna marina y Unicornios pastel. Se conservaron todos los originales, incluidos los dos videos. Se generaron 11 copias JPEG optimizadas, con corrección de orientación y máximo de 1.600 píxeles, en public/catalogo/; las copias se usan solo como galería local de confirmación y no representan stock.

El catálogo local muestra únicamente esos cuatro diseños. Los diseños antiguos sin disponibilidad confirmada quedan archivados en la migración supabase/migrations/20261208000100_mision06_campana_catalogo.sql. Los diseños nuevos se crean como borradores y sin cantidades iniciales; deben recibir sus fotografías mediante el panel y Supabase Storage cuando se confirme cada producto.

La promoción editable parte con el mensaje «¡Esta Navidad, regala momentos de felicidad! Descubre nuestros columpios infantiles hechos a mano». La configuración permite editar campaña, mensaje, activación y productos destacados. La comunicación comercial indica $36.900, despacho nacional de una unidad por $4.000, entrega GRATIS en La Unión y anclaje de techo no incluido. La modalidad para varias unidades sigue pendiente.

Meta Pixel queda preparado mediante NEXT_PUBLIC_META_PIXEL_ID y permanece inactivo si la variable no existe. La implementación registra PageView y deja disponibles ViewContent y AddToCart, pero no se debe activar hasta confirmar el identificador y revisar privacidad.

### Bloqueos antes de publicar

1. Confirmar qué diseños tienen stock real y cargar sus fotos al producto correspondiente desde el panel.
2. Aplicar la migración nueva en la base aislada de Supabase y comprobar permisos del bucket privado.
3. Configurar una vista privada HTTPS con PRUEBAS_PRIVADAS=1 y una contraseña nueva, sin credenciales de producción.
4. Validar Mercado Pago en entorno de prueba y confirmar la modalidad de despacho de varias unidades.

## Estado real de cierre - 2026-12-20

La rama de trabajo es `navidad-2026`. Este checkout no contiene archivos `.env` ni tiene configuradas las variables de Supabase, Mercado Pago o `PRUEBAS_PRIVADAS`; tampoco tiene Supabase CLI enlazada. Por lo tanto, no se aplicaron migraciones a una instancia remota durante esta etapa y no se modifico produccion.

La validacion local registrada en `.git/navidad-2026-validacion/` aprobo TypeScript, lint, build, flujo movil simulado, catalogo, reservas, inventario, ventas externas, concurrencia de stock, conciliacion, firmas e idempotencia del webhook usando dobles locales. Esa evidencia no sustituye una prueba contra Supabase Storage y Mercado Pago sandbox.

Se incorporo la estructura editorial de libros en `supabase/migrations/20261210000100_catalogo_libros.sql`, junto con los campos de administracion y la ruta `/libros`. Los libros con enlace Amazon no se agregan al carrito. La venta directa editorial permanece pendiente: no habilitarla hasta definir y probar despacho fisico, entrega digital y pedidos mixtos.

Pendientes de lanzamiento:

1. Crear o confirmar una instancia Supabase aislada, aplicar en orden los scripts base y las migraciones, y comprobar el bucket privado `catalogo-tienda-v4`.
2. Configurar un Preview privado con `PRUEBAS_PRIVADAS=1` y una contrasena nueva. Las rutas `/propuestas/*` y `/revision-fotos` no deben quedar publicas sin esa proteccion.
3. Probar desde un telefono real la carga de productos, libros, portadas, muestras y fotografias.
4. Probar Mercado Pago sandbox, webhook, pagos rechazados/cancelados, liberacion de reservas y falta de stock.
5. Definir los estados editoriales privado, proximo lanzamiento y disponible, y las condiciones de entrega de libros.
6. Confirmar stock y fotografias reales de columpios antes de activar ventas.

No se deben subir claves, archivos `.env`, contrasenas, credenciales de servicio ni datos de prueba. Antes de publicar, crear un respaldo etiquetado de esta rama y conservar un procedimiento de reversión al commit anterior.
