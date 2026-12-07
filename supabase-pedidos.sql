-- ════════════════════════════════════════════════════════════════════════
--  Con Amor de Mamá Sur — pedidos pagados con Mercado Pago
--  Ejecutar UNA VEZ en: Supabase → SQL Editor → New query → Run
-- ════════════════════════════════════════════════════════════════════════

-- Una fila por diseño del carrito; varias filas pueden compartir la misma
-- "referencia" cuando el pedido tiene mas de un diseño (por eso no es unique).
create table if not exists pedidos (
  id          bigserial primary key,
  referencia  text not null,            -- external_reference de Mercado Pago
  diseno      text not null,
  cantidad    integer not null default 1,
  nombre      text not null,
  telefono    text not null,
  direccion   text not null,
  comuna      text not null,
  estado      text not null default 'pendiente',  -- pendiente | approved | rejected | ...
  payment_id  text,
  monto       integer,
  created_at  timestamptz default now()
);

create index if not exists pedidos_referencia_idx on pedidos (referencia);

-- Datos de clientas (nombre, teléfono, dirección) → privados. Sin políticas
-- de lectura/escritura pública: solo el servidor con la clave service_role
-- (que ignora RLS) puede leer o escribir esta tabla.
alter table pedidos enable row level security;
