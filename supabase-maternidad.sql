-- ════════════════════════════════════════════════════════════════════════
--  Con Amor de Mamá Sur — base de conocimiento de la asistente (pgvector)
--  Ejecutar UNA VEZ en: Supabase → SQL Editor → New query → Run
-- ════════════════════════════════════════════════════════════════════════

-- 1) Activar la extensión de vectores
create extension if not exists vector;

-- 2) Tabla del corpus científico de maternidad
create table if not exists articulos_maternidad (
  id          bigserial primary key,
  ref         text unique,              -- id de la fuente (ej. "MED:12345"), evita duplicados
  tema        text,
  titulo      text not null,
  abstract    text,
  anio        text,
  revista     text,
  autores     text,
  doi         text,
  url         text,
  embedding   vector(768),              -- dimensión usada por el sitio (gemini-embedding-001 @ 768)
  created_at  timestamptz default now()
);

-- 3) Índice HNSW para búsqueda semántica rápida (distancia coseno)
create index if not exists articulos_maternidad_embedding_hnsw
  on articulos_maternidad
  using hnsw (embedding vector_cosine_ops);

-- 4) Función de búsqueda: recibe el embedding de la pregunta y devuelve los más cercanos
create or replace function buscar_maternidad(
  query_embedding vector(768),
  match_count     int default 5
)
returns table (
  ref        text,
  titulo     text,
  abstract   text,
  tema       text,
  anio       text,
  revista    text,
  url        text,
  similarity float
)
language sql stable
as $$
  select
    ref, titulo, abstract, tema, anio, revista, url,
    1 - (embedding <=> query_embedding) as similarity
  from articulos_maternidad
  order by embedding <=> query_embedding
  limit match_count;
$$;

-- 5) Seguridad: los abstracts científicos son públicos → permitir solo lectura
alter table articulos_maternidad enable row level security;

drop policy if exists "lectura publica maternidad" on articulos_maternidad;
create policy "lectura publica maternidad"
  on articulos_maternidad for select
  using (true);

-- La inserción de datos se hace desde el script local con la clave service_role
-- (que omite RLS), así que no necesita política de insert.
