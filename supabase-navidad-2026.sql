-- Navidad 2026. Revisar y ejecutar únicamente en una instancia autorizada.
-- Requiere la tabla pedidos del esquema anterior. No activa ni carga stock.
begin;

create table if not exists public.inventario_tienda (
  sku text primary key,
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'activo', 'archivado')),
  disponible integer not null default 0 check (disponible >= 0)
);

create table if not exists public.compras_tienda (
  referencia uuid primary key,
  huella text not null,
  subtotal integer not null check (subtotal > 0),
  despacho integer not null check (despacho >= 0),
  total integer generated always as (subtotal + despacho) stored,
  moneda text not null default 'CLP' check (moneda = 'CLP'),
  estado text not null default 'reservado',
  vence timestamptz not null,
  preferencia text unique,
  init_point text,
  pago_id text unique,
  ultimo_pago text,
  actualizado_pago timestamptz
);

alter table public.pedidos add column if not exists sku text references public.inventario_tienda(sku);
alter table public.pedidos add column if not exists despacho integer not null default 0 check (despacho >= 0);

alter table public.inventario_tienda enable row level security;
alter table public.compras_tienda enable row level security;
revoke all on public.inventario_tienda, public.compras_tienda from public, anon, authenticated;
grant select on public.inventario_tienda, public.compras_tienda to service_role;
grant insert, update on public.compras_tienda to service_role;
grant update on public.inventario_tienda to service_role;
grant select, insert, update on public.pedidos to service_role;
grant usage, select on sequence public.pedidos_id_seq to service_role;

create or replace function public.reservar_compra_tienda(
  p_referencia uuid, p_huella text, p_items jsonb, p_contacto jsonb,
  p_subtotal integer, p_despacho integer, p_vence timestamptz
) returns jsonb
language plpgsql set search_path = ''
as $$
declare
  compra public.compras_tienda%rowtype;
  linea record;
  filas integer;
  cantidad integer;
  total_lineas integer;
  total_unidades integer;
  desp integer := p_despacho;
begin
  insert into public.compras_tienda (referencia, huella, subtotal, despacho, vence)
    values (p_referencia, p_huella, p_subtotal, p_despacho, p_vence)
    on conflict (referencia) do nothing;
  get diagnostics filas = row_count;
  if filas = 0 then
    select * into strict compra from public.compras_tienda where referencia = p_referencia;
    if compra.huella = p_huella and compra.init_point is not null and compra.pago_id is null
        and compra.vence > now() and compra.estado in ('pendiente', 'rejected', 'cancelled') then
      return jsonb_build_object('estado', 'lista', 'init_point', compra.init_point);
    end if;
    return jsonb_build_object('estado', 'existente');
  end if;

  select count(*), sum(i.cantidad), sum(i.precio * i.cantidad)
    into cantidad, total_unidades, total_lineas
    from jsonb_to_recordset(p_items) as i(sku text, nombre text, cantidad integer, precio integer)
    where i.cantidad between 1 and 20 and i.precio > 0;
  if cantidad is distinct from jsonb_array_length(p_items) or cantidad = 0
      or total_unidades > 20 or total_lineas is distinct from p_subtotal then
    raise exception 'PEDIDO_INVALIDO';
  end if;

  -- El descuento y el registro forman una sola transacción. El UPDATE
  -- reevalúa el stock bajo bloqueo de fila cuando coinciden dos compras.
  for linea in
    select * from jsonb_to_recordset(p_items) as i(sku text, nombre text, cantidad integer, precio integer)
    order by sku
  loop
    update public.inventario_tienda
      set disponible = disponible - linea.cantidad
      where sku = linea.sku and estado = 'activo' and disponible >= linea.cantidad;
    if not found then
      raise exception 'INVENTARIO_NO_DISPONIBLE';
    end if;
    insert into public.pedidos (referencia, sku, diseno, cantidad, nombre, telefono, direccion, comuna, estado, monto, despacho)
    values (p_referencia::text, linea.sku, linea.nombre, linea.cantidad,
      p_contacto->>'nombre', p_contacto->>'telefono', p_contacto->>'direccion', p_contacto->>'comuna',
      'pendiente', linea.precio * linea.cantidad, desp);
    desp := 0;
  end loop;
  return jsonb_build_object('estado', 'nueva');
end;
$$;

create or replace function public.guardar_preferencia_tienda(
  p_referencia uuid, p_preferencia text, p_url text
) returns boolean
language plpgsql set search_path = ''
as $$
begin
  update public.compras_tienda
    set preferencia = p_preferencia, init_point = p_url, estado = 'pendiente'
    where referencia = p_referencia and estado = 'reservado' and preferencia is null;
  return found;
end;
$$;

create or replace function public.aplicar_pago_tienda(
  p_referencia uuid, p_pago text, p_importe integer, p_moneda text,
  p_estado text, p_actualizado timestamptz
) returns text
language plpgsql set search_path = ''
as $$
declare
  compra public.compras_tienda%rowtype;
begin
  select * into compra from public.compras_tienda where referencia = p_referencia for update;
  if not found then return 'sin_reserva'; end if;
  if compra.preferencia is null or compra.total is distinct from p_importe
      or compra.moneda is distinct from p_moneda or p_actualizado is null
      or p_estado not in ('pending','approved','authorized','in_process','in_mediation','rejected','cancelled','refunded','charged_back') then
    return 'inconsistente';
  end if;
  if compra.pago_id is not null and compra.pago_id is distinct from p_pago then
    return 'inconsistente';
  end if;
  if compra.ultimo_pago = p_pago and compra.actualizado_pago >= p_actualizado then
    return 'ya_procesado';
  end if;
  if compra.pago_id is not null
      and not (
        p_estado in ('approved', 'in_mediation', 'refunded', 'charged_back')
        and (compra.estado not in ('refunded', 'charged_back') or p_estado = compra.estado)
      ) then
    return 'ya_procesado';
  end if;
  if p_estado in ('refunded', 'charged_back') and compra.pago_id is null then
    return 'inconsistente';
  end if;

  update public.compras_tienda set estado = p_estado, ultimo_pago = p_pago,
    actualizado_pago = p_actualizado, pago_id = case when p_estado = 'approved' then p_pago else pago_id end
    where referencia = p_referencia;
  update public.pedidos set estado = p_estado, payment_id = p_pago
    where referencia = p_referencia::text and sku is not null;
  if not found then raise exception 'PEDIDO_SIN_LINEAS'; end if;
  return 'aplicado';
exception when unique_violation then
  return 'inconsistente';
end;
$$;

revoke all on function public.reservar_compra_tienda(uuid,text,jsonb,jsonb,integer,integer,timestamptz) from public, anon, authenticated;
revoke all on function public.guardar_preferencia_tienda(uuid,text,text) from public, anon, authenticated;
revoke all on function public.aplicar_pago_tienda(uuid,text,integer,text,text,timestamptz) from public, anon, authenticated;
grant execute on function public.reservar_compra_tienda(uuid,text,jsonb,jsonb,integer,integer,timestamptz) to service_role;
grant execute on function public.guardar_preferencia_tienda(uuid,text,text) to service_role;
grant execute on function public.aplicar_pago_tienda(uuid,text,integer,text,text,timestamptz) to service_role;

commit;
