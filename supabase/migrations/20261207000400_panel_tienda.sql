
-- 04. Catálogo, inventario, conciliación y fotografías. Requiere supabase-navidad-2026.sql.
begin;

create table public.categorias_tienda (
  slug text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{0,59}$'),
  nombre text not null check (length(btrim(nombre)) between 1 and 80)
);
insert into public.categorias_tienda values ('columpios','Columpios');

create table public.productos_tienda (
  id uuid primary key default gen_random_uuid(),
  categoria text not null references public.categorias_tienda(slug),
  nombre text not null check (length(btrim(nombre)) between 1 and 120),
  descripcion text not null default '' check (length(descripcion) <= 3000),
  estado text not null default 'borrador' check (estado in ('borrador','activo','inactivo','archivado')),
  actualizado timestamptz not null default now()
);
create table public.variantes_tienda (
  sku text primary key check (sku ~ '^[a-z0-9][a-z0-9-]{0,79}$'),
  producto_id uuid not null references public.productos_tienda(id),
  nombre text not null check (length(btrim(nombre)) between 1 and 100),
  precio integer not null check (precio between 1 and 10000000),
  promocion integer check (promocion between 1 and precio - 1),
  activa boolean not null default true
);
create index variantes_producto_04 on public.variantes_tienda(producto_id);
create table public.fotos_tienda (
  id uuid primary key,
  producto_id uuid not null references public.productos_tienda(id),
  objeto text not null unique,
  orden integer not null check (orden >= 0)
);
create index fotos_producto_04 on public.fotos_tienda(producto_id,orden);
create table public.config_tienda (
  singleton boolean primary key default true check (singleton),
  despacho_nacional integer not null check (despacho_nacional between 0 and 100000)
);
insert into public.config_tienda(despacho_nacional) values (4000);

alter table public.inventario_tienda
  add column reservado integer not null default 0 check (reservado >= 0),
  add column vendido integer not null default 0 check (vendido >= 0),
  add column minimo integer not null default 0 check (minimo >= 0);
alter table public.compras_tienda
  add column stock_estado text not null default 'reservado'
    check (stock_estado in ('reservado','vendido','liberado','revision')),
  add column conciliado timestamptz,
  add column nota_conciliacion text;
update public.compras_tienda set stock_estado='vendido' where pago_id is not null;
with saldos as (
  select p.sku, sum(p.cantidad) filter (where c.stock_estado='reservado') as reserva,
    sum(p.cantidad) filter (where c.stock_estado='vendido') as venta
  from public.pedidos p join public.compras_tienda c on c.referencia::text=p.referencia
  where p.sku is not null group by p.sku
)
update public.inventario_tienda i set reservado=coalesce(s.reserva,0), vendido=coalesce(s.venta,0)
from saldos s where s.sku=i.sku;

create table public.movimientos_tienda (
  id bigint generated always as identity primary key,
  sku text not null references public.inventario_tienda(sku),
  referencia uuid not null,
  tipo text not null check (tipo in ('ajuste','agotado','venta_externa','reserva','pago','liberacion','pago_tardio')),
  disponible integer not null,
  reservado integer not null,
  vendido integer not null,
  canal text not null check (canal in ('tienda','instagram','facebook','mercado_libre','otro')),
  motivo text not null check (length(btrim(motivo)) between 1 and 250),
  creado timestamptz not null default now(),
  unique (referencia,sku,tipo)
);

-- Los 9 diseños recuperados quedan en borrador salvo si ya tenían inventario activo.
-- Las 12 entradas antiguas se conservan archivadas. No se cargan cantidades.
do $$
declare fila record; producto uuid; estado_actual text;
begin
  for fila in select * from (values
    ('bosque-chileno','Bosque chileno',false),('dinosaurios','Dinosaurios',false),
    ('oceano-encantado','Océano encantado',false),('unicornios-pastel','Unicornios pastel',false),
    ('unicornios-fucsia','Unicornios fucsia',false),('lunas-y-estrellas','Lunas y estrellas',false),
    ('elefantitos-verde','Elefantitos verde',false),('elefantitos-rosa','Elefantitos rosa',false),
    ('elefantitos-pastel','Elefantitos pastel',false),
    ('elefantes-mezclilla','Elefantes Mezclilla',true),('elefantes-rosa','Elefantes Rosa',true),
    ('elefantes-verde','Elefantes Verde',true),('estrellas-cafe','Estrellas Café',true),
    ('estrellas-turquesa','Estrellas Turquesa',true),('nubes-gris','Nubes Gris',true),
    ('nubes-rosa','Nubes Rosa',true),('perritos-azul','Perritos Azul',true),
    ('perritos-mezclilla','Perritos Mezclilla',true),('sandia','Sandía',true),
    ('unicornio-rosa','Unicornio Rosa',true),('unicornio-verde','Unicornio Verde',true)
  ) as t(sku,nombre,archivado) loop
    select estado into estado_actual from public.inventario_tienda where sku=fila.sku;
    insert into public.productos_tienda(categoria,nombre,descripcion,estado)
    values ('columpios',fila.nombre,'Columpio infantil ergonómico tipo sillón. Completamente acolchado, con base flexible.',
      case when fila.archivado then 'archivado' when estado_actual='activo' then 'activo' else 'borrador' end)
    returning id into producto;
    insert into public.variantes_tienda values (fila.sku,producto,'Única',36900,null,true);
    insert into public.inventario_tienda(sku,estado) values(fila.sku,case when fila.archivado then 'archivado' else 'pendiente' end)
      on conflict(sku) do nothing;
  end loop;
end $$;

create function public.guardar_producto_v4(p_id uuid, p_datos jsonb) returns uuid
language plpgsql set search_path='' as $$
declare producto uuid := coalesce(p_id,gen_random_uuid()); fila record; nuevo_sku text;
begin
  if p_id is not null then
    perform 1 from public.productos_tienda where id=producto for update;
    if not found then raise exception 'PRODUCTO_NO_EXISTE'; end if;
  end if;
  insert into public.categorias_tienda(slug,nombre) values(p_datos->>'categoria',p_datos->>'categoriaNombre')
    on conflict(slug) do nothing;
  insert into public.productos_tienda(id,categoria,nombre,descripcion,estado)
    values(producto,p_datos->>'categoria',p_datos->>'nombre',p_datos->>'descripcion',p_datos->>'estado')
    on conflict(id) do update set categoria=excluded.categoria,nombre=excluded.nombre,
      descripcion=excluded.descripcion,estado=excluded.estado,actualizado=now();
  if jsonb_array_length(p_datos->'variantes') not between 1 and 30 then raise exception 'VARIANTES_INVALIDAS'; end if;
  for fila in select * from jsonb_to_recordset(p_datos->'variantes')
    as v(sku text,nombre text,precio integer,promocion integer,activa boolean) order by sku nulls last
  loop
    if fila.sku is null then
      nuevo_sku := 'sku-' || gen_random_uuid()::text;
      insert into public.variantes_tienda values(nuevo_sku,producto,fila.nombre,fila.precio,fila.promocion,fila.activa);
      insert into public.inventario_tienda(sku) values(nuevo_sku);
    else
      update public.variantes_tienda set nombre=fila.nombre,precio=fila.precio,promocion=fila.promocion,activa=fila.activa
        where sku=fila.sku and producto_id=producto;
      if not found then raise exception 'VARIANTE_NO_EXISTE'; end if;
    end if;
  end loop;
  return producto;
end $$;

create function public.foto_producto_v4(p_producto uuid,p_foto uuid,p_objeto text,p_reemplazo boolean) returns text
language plpgsql set search_path='' as $$
declare anterior text;
begin
  perform 1 from public.productos_tienda where id=p_producto for update;
  if not found then raise exception 'PRODUCTO_NO_EXISTE'; end if;
  if p_reemplazo then
    select objeto into strict anterior from public.fotos_tienda where producto_id=p_producto and id=p_foto;
    update public.fotos_tienda set objeto=p_objeto where id=p_foto;
    return anterior;
  end if;
  if (select count(*) from public.fotos_tienda where producto_id=p_producto)>=12 then raise exception 'LIMITE_FOTOS'; end if;
  insert into public.fotos_tienda(id,producto_id,objeto,orden)
    select p_foto,p_producto,p_objeto,coalesce(max(orden)+1,0) from public.fotos_tienda where producto_id=p_producto;
  return null;
end $$;

create function public.ordenar_fotos_v4(p_producto uuid,p_fotos uuid[]) returns boolean
language plpgsql set search_path='' as $$
begin
  perform 1 from public.productos_tienda where id=p_producto for update;
  if not found then return false; end if;
  if cardinality(p_fotos)<>(select count(*) from public.fotos_tienda where producto_id=p_producto)
    or cardinality(p_fotos)<>(select count(distinct id) from unnest(p_fotos) as ids(id))
    or exists(select 1 from unnest(p_fotos) as ids(id) where not exists(
      select 1 from public.fotos_tienda f where f.id=ids.id and f.producto_id=p_producto)) then return false; end if;
  update public.fotos_tienda f set orden=pos.ordinalidad-1
    from unnest(p_fotos) with ordinality as pos(id,ordinalidad) where f.id=pos.id and f.producto_id=p_producto;
  return true;
end $$;

create function public.movimiento_manual_v4(p_sku text,p_ref uuid,p_tipo text,p_cantidad integer,p_canal text,p_motivo text,p_minimo integer) returns boolean
language plpgsql set search_path='' as $$
declare saldo public.inventario_tienda%rowtype; delta integer; venta integer := 0;
begin
  if p_tipo not in ('ajuste','agotado','venta_externa') or p_cantidad is null or abs(p_cantidad::bigint)>100000
    or (p_tipo='venta_externa' and (p_cantidad<=0 or p_canal='tienda')) or p_minimo is null or p_minimo not between 0 and 100000
    then raise exception 'MOVIMIENTO_INVALIDO'; end if;
  select * into saldo from public.inventario_tienda where sku=p_sku for update;
  if not found then raise exception 'VARIANTE_NO_EXISTE'; end if;
  if exists(select 1 from public.movimientos_tienda where referencia=p_ref and sku=p_sku and tipo=p_tipo) then return false; end if;
  delta:=case p_tipo when 'agotado' then -saldo.disponible when 'venta_externa' then -p_cantidad else p_cantidad end;
  if p_tipo='venta_externa' then venta:=p_cantidad; end if;
  if saldo.disponible+delta<0 then raise exception 'INVENTARIO_NO_DISPONIBLE'; end if;
  update public.inventario_tienda set disponible=disponible+delta,vendido=vendido+venta,minimo=p_minimo where sku=p_sku;
  insert into public.movimientos_tienda(sku,referencia,tipo,disponible,reservado,vendido,canal,motivo)
    values(p_sku,p_ref,p_tipo,delta,0,venta,p_canal,p_motivo);
  return true;
end $$;

create function public.catalogo_publico_v4() returns jsonb
language sql stable set search_path='' as $$
  select jsonb_build_object('despacho',c.despacho_nacional,'productos',coalesce((
    select jsonb_agg(jsonb_build_object('sku',v.sku,'productoId',p.id,'nombre',
      case when v.nombre='Única' then p.nombre else p.nombre || ' · ' || v.nombre end,
      'categoria',p.categoria,'descripcion',p.descripcion,'precio',coalesce(v.promocion,v.precio),'regular',v.precio,
      'estado',case when i.disponible>0 then 'disponible' else 'agotado' end,
      'fotos',coalesce((select jsonb_agg('/api/fotos/' || f.id::text order by f.orden,f.id)
        from public.fotos_tienda f where f.producto_id=p.id),'[]'::jsonb)) order by p.nombre,v.nombre,v.sku)
    from public.productos_tienda p join public.variantes_tienda v on v.producto_id=p.id
    join public.inventario_tienda i on i.sku=v.sku
    where p.estado='activo' and v.activa),'[]'::jsonb))
  from public.config_tienda c where c.singleton
$$;

create function public.panel_tienda_v4() returns jsonb
language sql stable set search_path='' as $$
  select jsonb_build_object(
    'resumen', jsonb_build_object(
      'activos',(select count(*) from public.productos_tienda where estado='activo'),
      'disponibles',(select coalesce(sum(disponible),0) from public.inventario_tienda),
      'reservadas',(select coalesce(sum(reservado),0) from public.inventario_tienda),
      'vendidas',(select coalesce(sum(vendido),0) from public.inventario_tienda),
      'pendientes',(select count(*) from (select referencia from public.pedidos
        group by referencia having bool_or(estado in ('pendiente','pending','authorized','in_process'))) pendientes),
      'pagados',(select count(distinct referencia) from public.pedidos where estado='approved'),
      'ventas',(select count(distinct referencia) from public.movimientos_tienda where tipo='venta_externa')
        +(select count(distinct referencia) from public.pedidos where estado='approved'),
      'alertas',(select count(*) from public.inventario_tienda i join public.variantes_tienda v on v.sku=i.sku
        join public.productos_tienda p on p.id=v.producto_id where p.estado='activo' and v.activa and i.disponible<=i.minimo)),
    'categorias',coalesce((select jsonb_agg(to_jsonb(c) order by nombre) from public.categorias_tienda c),'[]'::jsonb),
    'productos',coalesce((select jsonb_agg(to_jsonb(p) || jsonb_build_object(
      'variantes',coalesce((select jsonb_agg(to_jsonb(v) || to_jsonb(i) - 'estado' order by v.nombre,v.sku)
        from public.variantes_tienda v join public.inventario_tienda i on i.sku=v.sku where v.producto_id=p.id),'[]'::jsonb),
      'fotos',coalesce((select jsonb_agg(jsonb_build_object('id',f.id) order by f.orden,f.id)
        from public.fotos_tienda f where f.producto_id=p.id),'[]'::jsonb)) order by p.nombre,p.id)
      from public.productos_tienda p),'[]'::jsonb),
    'movimientos',coalesce((select jsonb_agg(to_jsonb(m) order by m.id desc) from
      (select * from public.movimientos_tienda order by id desc limit 100) m),'[]'::jsonb),
    'reservas',coalesce((select jsonb_agg(to_jsonb(r) order by r.vence) from
      (select referencia,estado,stock_estado,vence,conciliado,nota_conciliacion
       from public.compras_tienda where (stock_estado='reservado' and vence<=now()) or stock_estado='revision'
       order by conciliado nulls first,vence limit 100) r),'[]'::jsonb),
    'despacho',(select despacho_nacional from public.config_tienda where singleton))
$$;

-- Las operaciones sensibles se cierran a PostgREST público aunque existan grants por defecto.
do $$
declare nombre text; firma regprocedure;
begin
  foreach nombre in array array['categorias_tienda','productos_tienda','variantes_tienda','fotos_tienda','config_tienda','movimientos_tienda'] loop
    execute format('alter table public.%I enable row level security',nombre);
    execute format('revoke all on public.%I from public, anon, authenticated',nombre);
    execute format('grant select,insert,update on public.%I to service_role',nombre);
  end loop;
  foreach firma in array array[
    'public.guardar_producto_v4(uuid,jsonb)'::regprocedure,'public.foto_producto_v4(uuid,uuid,text,boolean)'::regprocedure,
    'public.ordenar_fotos_v4(uuid,uuid[])'::regprocedure,'public.movimiento_manual_v4(text,uuid,text,integer,text,text,integer)'::regprocedure,
    'public.catalogo_publico_v4()'::regprocedure,'public.panel_tienda_v4()'::regprocedure] loop
    execute format('revoke all on function %s from public, anon, authenticated',firma);
    execute format('grant execute on function %s to service_role',firma);
  end loop;
end $$;
grant usage,select on sequence public.movimientos_tienda_id_seq to service_role;
grant insert on public.inventario_tienda to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values('catalogo-tienda-v4','catalogo-tienda-v4',false,4000000,array['image/jpeg'])
  on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,
    allowed_mime_types=excluded.allowed_mime_types;
create policy catalogo_tienda_v4_solo_servidor on storage.objects as restrictive for all to anon,authenticated
  using (bucket_id <> 'catalogo-tienda-v4') with check (bucket_id <> 'catalogo-tienda-v4');

commit;
