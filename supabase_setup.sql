-- Supabase SQL Editor에서 실행

create table properties (
  id uuid default gen_random_uuid() primary key,
  title text,
  address text,
  road_address text,
  lat decimal(10, 7),
  lng decimal(10, 7),
  deal_type text not null default '전세',
  price integer,
  deposit integer,
  monthly_rent integer,
  area decimal(6, 2),
  floor integer,
  total_floors integer,
  features text[] default '{}',
  notes text,
  link text,
  status text not null default 'viewing',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Realtime 활성화
alter publication supabase_realtime add table properties;

-- RLS: 전체 허용 (가족만 쓰는 비공개 앱)
alter table properties enable row level security;
create policy "Allow all" on properties
  for all using (true) with check (true);
