-- Misión 06: campaña editable y catálogo de fotografías reales.
-- No carga stock: todos los diseños nuevos quedan pendientes de confirmación.
begin;

alter table public.config_tienda
  add column if not exists campania text not null default 'Navidad 2026'
    check (length(btrim(campania)) between 1 and 80),
  add column if not exists promocion_activa boolean not null default true,
  add column if not exists mensaje_promocional text not null default '¡Esta Navidad, regala momentos de felicidad! Descubre nuestros columpios infantiles hechos a mano'
    check (length(btrim(mensaje_promocional)) between 1 and 240),
  add column if not exists productos_destacados text[] not null default '{}';

update public.config_tienda
set campania='Navidad 2026',
    promocion_activa=true,
    mensaje_promocional='¡Esta Navidad, regala momentos de felicidad! Descubre nuestros columpios infantiles hechos a mano'
where singleton;

update public.productos_tienda
set estado='archivado', actualizado=now()
where categoria='columpios'
  and estado <> 'archivado'
  and lower(nombre) not in ('dinosaurios','unicornios pastel');

insert into public.categorias_tienda(slug,nombre)
values ('columpios','Columpios')
on conflict (slug) do nothing;

do $$
declare
  fila record;
  producto uuid;
begin
  for fila in select * from (values
    ('fauna-chilena','Fauna chilena'),
    ('fauna-marina','Fauna marina')
  ) as nuevos(sku,nombre) loop
    select v.producto_id into producto
    from public.variantes_tienda v where v.sku=fila.sku;
    if producto is null then
      insert into public.productos_tienda(categoria,nombre,descripcion,estado)
      values ('columpios',fila.nombre,'Columpio infantil ergonómico tipo sillón. Fotografías reales pendientes de cargar al almacenamiento del catálogo.','borrador')
      returning id into producto;
      insert into public.variantes_tienda(sku,producto_id,nombre,precio,promocion,activa)
      values (fila.sku,producto,'Única',36900,null,true);
      insert into public.inventario_tienda(sku,estado)
      values (fila.sku,'pendiente') on conflict (sku) do nothing;
    end if;
  end loop;
end $$;

create or replace function public.catalogo_publico_v4() returns jsonb
language sql stable set search_path='' as $$
  select jsonb_build_object(
    'despacho',c.despacho_nacional,
    'campania',c.campania,
    'promocionActiva',c.promocion_activa,
    'mensajePromocional',c.mensaje_promocional,
    'productosDestacados',to_jsonb(c.productos_destacados),
    'productos',coalesce((
      select jsonb_agg(jsonb_build_object('sku',v.sku,'productoId',p.id,'nombre',
        case when v.nombre='Única' then p.nombre else p.nombre || ' · ' || v.nombre end,
        'categoria',p.categoria,'descripcion',p.descripcion,'precio',coalesce(v.promocion,v.precio),'regular',v.precio,
        'estado',case when i.disponible>0 then 'disponible' else 'agotado' end,
        'fotos',coalesce((select jsonb_agg('/api/fotos/' || f.id::text order by f.orden,f.id)
          from public.fotos_tienda f where f.producto_id=p.id),'[]'::jsonb))
      order by (v.sku=any(c.productos_destacados)) desc,p.nombre,v.nombre,v.sku)
      from public.productos_tienda p join public.variantes_tienda v on v.producto_id=p.id
      join public.inventario_tienda i on i.sku=v.sku
      where p.estado='activo' and v.activa),'[]'::jsonb))
  from public.config_tienda c where c.singleton
$$;

create or replace function public.panel_tienda_v4() returns jsonb
language sql stable set search_path='' as $$
  select jsonb_build_object(
    'resumen', jsonb_build_object(
      'activos',(select count(*) from public.productos_tienda where estado='activo'),
      'disponibles',(select coalesce(sum(disponible),0) from public.inventario_tienda),
      'reservadas',(select coalesce(sum(reservado),0) from public.inventario_tienda),
      'vendidas',(select coalesce(sum(vendido),0) from public.inventario_tienda),
      'pendientes',(select count(*) from (select referencia from public.pedidos group by referencia having bool_or(estado in ('pendiente','pending','authorized','in_process'))) pendientes),
      'pagados',(select count(distinct referencia) from public.pedidos where estado='approved'),
      'ventas',(select count(distinct referencia) from public.movimientos_tienda where tipo='venta_externa') +(select count(distinct referencia) from public.pedidos where estado='approved'),
      'alertas',(select count(*) from public.inventario_tienda i join public.variantes_tienda v on v.sku=i.sku join public.productos_tienda p on p.id=v.producto_id where p.estado='activo' and v.activa and i.disponible<=i.minimo)),
    'categorias',coalesce((select jsonb_agg(to_jsonb(c) order by nombre) from public.categorias_tienda c),'[]'::jsonb),
    'productos',coalesce((select jsonb_agg(to_jsonb(p) || jsonb_build_object(
      'variantes',coalesce((select jsonb_agg(to_jsonb(v) || to_jsonb(i) - 'estado' order by v.nombre,v.sku) from public.variantes_tienda v join public.inventario_tienda i on i.sku=v.sku where v.producto_id=p.id),'[]'::jsonb),
      'fotos',coalesce((select jsonb_agg(jsonb_build_object('id',f.id) order by f.orden,f.id) from public.fotos_tienda f where f.producto_id=p.id),'[]'::jsonb)) order by p.nombre,p.id) from public.productos_tienda p),'[]'::jsonb),
    'movimientos',coalesce((select jsonb_agg(to_jsonb(m) order by m.id desc) from (select * from public.movimientos_tienda order by id desc limit 100) m),'[]'::jsonb),
    'reservas',coalesce((select jsonb_agg(to_jsonb(r) order by r.vence) from (select referencia,estado,stock_estado,vence,conciliado,nota_conciliacion from public.compras_tienda where (stock_estado='reservado' and vence<=now()) or stock_estado='revision' order by conciliado nulls first,vence limit 100) r),'[]'::jsonb),
    'despacho',(select despacho_nacional from public.config_tienda where singleton),
    'campania',(select campania from public.config_tienda where singleton),
    'promocionActiva',(select promocion_activa from public.config_tienda where singleton),
    'mensajePromocional',(select mensaje_promocional from public.config_tienda where singleton),
    'productosDestacados',(select to_jsonb(productos_destacados) from public.config_tienda where singleton)
  )
$$;

commit;
