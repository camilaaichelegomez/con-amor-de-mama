-- Metadatos editoriales para libros y cuentos. No crea libros ni stock.
begin;

alter table public.productos_tienda
  add column if not exists tipo text not null default 'producto'
    check (tipo in ('producto','libro')),
  add column if not exists autor text not null default '' check (length(autor) <= 240),
  add column if not exists publico_recomendado text not null default '' check (length(publico_recomendado) <= 240),
  add column if not exists paginas_muestra text[] not null default '{}',
  add column if not exists formato text not null default '' check (length(formato) <= 80),
  add column if not exists amazon_url text not null default '' check (length(amazon_url) <= 1000),
  add column if not exists venta_directa boolean not null default false;

create index if not exists productos_tienda_tipo_estado on public.productos_tienda(tipo, estado);

commit;
