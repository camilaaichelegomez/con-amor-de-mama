
-- 05. Conecta el catálogo editable a la reserva transaccional y al pago.
begin;
alter table public.compras_tienda add column primera_verificacion timestamptz;

create or replace function public.reservar_compra_tienda(
  p_referencia uuid,p_huella text,p_items jsonb,p_contacto jsonb,p_subtotal integer,p_despacho integer,p_vence timestamptz
) returns jsonb language plpgsql set search_path='' as $$
declare compra public.compras_tienda%rowtype; linea record; precio_actual integer; filas integer;
  cantidad integer; total_lineas integer; unidades integer; desp integer:=p_despacho; comuna text; envio integer;
begin
  insert into public.compras_tienda(referencia,huella,subtotal,despacho,vence)
    values(p_referencia,p_huella,p_subtotal,p_despacho,p_vence) on conflict(referencia) do nothing;
  get diagnostics filas=row_count;
  if filas=0 then
    select * into strict compra from public.compras_tienda where referencia=p_referencia;
    if compra.huella=p_huella and compra.init_point is not null and compra.pago_id is null
      and compra.stock_estado='reservado' and compra.vence>now() and compra.estado in ('pendiente','rejected','cancelled') then
      return jsonb_build_object('estado','lista','init_point',compra.init_point);
    end if;
    return jsonb_build_object('estado','existente');
  end if;
  select count(distinct i.sku),sum(i.cantidad),sum(i.precio*i.cantidad) into cantidad,unidades,total_lineas
    from jsonb_to_recordset(p_items) as i(sku text,nombre text,cantidad integer,precio integer)
    where i.cantidad between 1 and 20 and i.precio>0;
  if cantidad is distinct from jsonb_array_length(p_items) or cantidad=0 or unidades>20
    or p_subtotal is distinct from total_lineas or p_vence<=now() then raise exception 'PEDIDO_INVALIDO'; end if;
  comuna:=regexp_replace(btrim(translate(lower(normalize(p_contacto->>'comuna', NFC)),'áéíóúü','aeiouu')),'\s+',' ','g');
  if comuna='la union' then envio:=0;
  else
    if unidades>1 then raise exception 'DESPACHO_MULTIPLE_PENDIENTE'; end if;
    select despacho_nacional into strict envio from public.config_tienda where singleton for share;
  end if;
  if p_despacho is distinct from envio then raise exception 'PRECIO_CAMBIO'; end if;
  for linea in select * from jsonb_to_recordset(p_items) as i(sku text,nombre text,cantidad integer,precio integer) order by sku loop
    select coalesce(v.promocion,v.precio) into precio_actual from public.variantes_tienda v
      join public.productos_tienda p on p.id=v.producto_id where v.sku=linea.sku and v.activa and p.estado='activo'
      for share of p,v;
    if not found then raise exception 'INVENTARIO_NO_DISPONIBLE'; end if;
    if linea.precio<>precio_actual then raise exception 'PRECIO_CAMBIO'; end if;
    update public.inventario_tienda set disponible=disponible-linea.cantidad,reservado=reservado+linea.cantidad
      where sku=linea.sku and disponible>=linea.cantidad;
    if not found then raise exception 'INVENTARIO_NO_DISPONIBLE'; end if;
    insert into public.pedidos(referencia,sku,diseno,cantidad,nombre,telefono,direccion,comuna,estado,monto,despacho)
    values(p_referencia::text,linea.sku,linea.nombre,linea.cantidad,p_contacto->>'nombre',p_contacto->>'telefono',
      p_contacto->>'direccion',p_contacto->>'comuna','pendiente',linea.precio*linea.cantidad,desp);
    insert into public.movimientos_tienda(sku,referencia,tipo,disponible,reservado,vendido,canal,motivo)
    values(linea.sku,p_referencia,'reserva',-linea.cantidad,linea.cantidad,0,'tienda','Reserva de checkout');
    desp:=0;
  end loop;
  return jsonb_build_object('estado','nueva');
end $$;

create or replace function public.guardar_preferencia_tienda(
  p_referencia uuid,p_preferencia text,p_url text
) returns boolean language plpgsql set search_path='' as $$
begin
  update public.compras_tienda set preferencia=p_preferencia,init_point=p_url,estado='pendiente'
  where referencia=p_referencia and estado='reservado' and stock_estado='reservado' and vence>now() and preferencia is null;
  return found;
end $$;

create or replace function public.aplicar_pago_tienda(
  p_referencia uuid,p_pago text,p_importe integer,p_moneda text,p_estado text,p_actualizado timestamptz
) returns text language plpgsql set search_path='' as $$
declare compra public.compras_tienda%rowtype; linea record; faltantes boolean; saldo_anterior text;
begin
  select * into compra from public.compras_tienda where referencia=p_referencia for update;
  if not found then return 'sin_reserva'; end if;
  if compra.total is distinct from p_importe or compra.moneda is distinct from p_moneda or p_actualizado is null
    or p_estado not in ('pending','approved','authorized','in_process','in_mediation','rejected','cancelled','refunded','charged_back')
    then return 'inconsistente'; end if;
  if compra.pago_id is not null and compra.pago_id is distinct from p_pago then return 'inconsistente'; end if;
  if compra.ultimo_pago=p_pago and compra.actualizado_pago>=p_actualizado
    and not (compra.stock_estado='revision' and p_estado='approved') then return 'ya_procesado'; end if;
  if compra.pago_id is not null and not (
    p_estado in ('approved','in_mediation','refunded','charged_back')
    and (compra.estado not in ('refunded','charged_back') or p_estado=compra.estado)
  ) then return 'ya_procesado'; end if;
  if p_estado in ('refunded','charged_back') and compra.pago_id is null then return 'inconsistente'; end if;

  saldo_anterior:=compra.stock_estado;
  if p_estado='approved' and saldo_anterior<>'vendido' then
    if saldo_anterior in ('liberado','revision') then
      perform 1 from public.inventario_tienda i where i.sku in (
        select p.sku from public.pedidos p where p.referencia=p_referencia::text and p.sku is not null)
        order by i.sku for update;
      select exists(select 1 from public.inventario_tienda i join (
        select sku,sum(cantidad) unidades from public.pedidos where referencia=p_referencia::text and sku is not null group by sku
      ) p on p.sku=i.sku where i.disponible<p.unidades) into faltantes;
      if faltantes then
        update public.compras_tienda set stock_estado='revision',estado='revision_pago_tardio',pago_id=p_pago,
          ultimo_pago=p_pago,actualizado_pago=p_actualizado,nota_conciliacion='Pago aprobado tardío; stock insuficiente'
          where referencia=p_referencia;
        update public.pedidos set estado='revision_pago_tardio',payment_id=p_pago
          where referencia=p_referencia::text and sku is not null;
        return 'revision';
      end if;
    end if;
    for linea in select sku,sum(cantidad)::integer cantidad from public.pedidos
      where referencia=p_referencia::text and sku is not null group by sku order by sku
    loop
      update public.inventario_tienda set
        disponible=disponible-case when saldo_anterior='reservado' then 0 else linea.cantidad end,
        reservado=reservado-case when saldo_anterior='reservado' then linea.cantidad else 0 end,
        vendido=vendido+linea.cantidad where sku=linea.sku;
      insert into public.movimientos_tienda(sku,referencia,tipo,disponible,reservado,vendido,canal,motivo)
      values(linea.sku,p_referencia,case when saldo_anterior='reservado' then 'pago' else 'pago_tardio' end,
        case when saldo_anterior='reservado' then 0 else -linea.cantidad end,
        case when saldo_anterior='reservado' then -linea.cantidad else 0 end,linea.cantidad,'tienda','Pago aprobado verificado');
    end loop;
    if not found then raise exception 'PEDIDO_SIN_LINEAS'; end if;
    compra.stock_estado:='vendido';
  end if;
  update public.compras_tienda set estado=p_estado,stock_estado=compra.stock_estado,ultimo_pago=p_pago,
    actualizado_pago=p_actualizado,pago_id=case when p_estado='approved' then p_pago else pago_id end,
    primera_verificacion=null where referencia=p_referencia;
  update public.pedidos set estado=p_estado,payment_id=p_pago where referencia=p_referencia::text and sku is not null;
  if not found then raise exception 'PEDIDO_SIN_LINEAS'; end if;
  return 'aplicado';
exception when unique_violation then return 'inconsistente';
end $$;

create function public.conciliar_reserva_v4(p_referencia uuid,p_inicio timestamptz,p_terminal boolean,p_nota text)
returns text language plpgsql set search_path='' as $$
declare compra public.compras_tienda%rowtype; linea record;
begin
  select * into compra from public.compras_tienda where referencia=p_referencia for update;
  if not found then return 'sin_reserva'; end if;
  if compra.stock_estado<>'reservado' or compra.pago_id is not null then return compra.stock_estado; end if;
  update public.compras_tienda set conciliado=now(),nota_conciliacion=left(p_nota,250)
    where referencia=p_referencia;
  -- Solo el servidor registra evidencia de Mercado Pago. Si apareció un webhook
  -- más reciente, o un intento no terminal, se requiere una consulta nueva.
  if not p_terminal or p_inicio is null or p_inicio<now()-interval '5 minutes'
    or compra.actualizado_pago>p_inicio or compra.estado in ('pending','authorized','in_process','in_mediation')
    or compra.vence>now()-interval '24 hours' then
    update public.compras_tienda set primera_verificacion=null where referencia=p_referencia;
    return 'retenida';
  end if;
  if compra.primera_verificacion is null then
    update public.compras_tienda set primera_verificacion=now() where referencia=p_referencia;
    return 'requiere_segunda_verificacion';
  end if;
  if compra.primera_verificacion>now()-interval '1 hour' then return 'requiere_segunda_verificacion'; end if;
  for linea in select sku,sum(cantidad)::integer cantidad from public.pedidos
    where referencia=p_referencia::text and sku is not null group by sku order by sku
  loop
    update public.inventario_tienda set disponible=disponible+linea.cantidad,reservado=reservado-linea.cantidad where sku=linea.sku;
    insert into public.movimientos_tienda(sku,referencia,tipo,disponible,reservado,vendido,canal,motivo)
      values(linea.sku,p_referencia,'liberacion',linea.cantidad,-linea.cantidad,0,'tienda','Vencida y conciliada con Mercado Pago');
  end loop;
  if not found then raise exception 'PEDIDO_SIN_LINEAS'; end if;
  update public.compras_tienda set estado='reserva_liberada',stock_estado='liberado' where referencia=p_referencia;
  update public.pedidos set estado='reserva_liberada' where referencia=p_referencia::text and sku is not null;
  return 'liberado';
end $$;
revoke all on function public.conciliar_reserva_v4(uuid,timestamptz,boolean,text) from public,anon,authenticated;
grant execute on function public.conciliar_reserva_v4(uuid,timestamptz,boolean,text) to service_role;
commit;
