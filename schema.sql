-- Crystal People (Lite) — run in Supabase SQL editor

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  role text not null check (role in ('manager', 'employee')),
  title text,
  created_at timestamptz not null default now()
);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references users(id) on delete cascade,
  manager_id uuid not null references users(id),
  period date not null,  -- first day of the reviewed month
  output_quality smallint not null check (output_quality between 1 and 5),
  attendance smallint not null check (attendance between 1 and 5),
  teamwork smallint not null check (teamwork between 1 and 5),
  comment text not null,
  ai_tags jsonb,         -- { tags: [], sentiment: '' }
  created_at timestamptz not null default now(),
  unique (employee_id, period)
);

create table if not exists ai_summaries (
  employee_id uuid not null references users(id) on delete cascade,
  kind text not null check (kind in ('brief', 'growth')),
  input_hash text not null,
  content jsonb not null,
  created_at timestamptz not null default now(),
  primary key (employee_id, kind)
);

create index if not exists reviews_employee_period_idx on reviews (employee_id, period desc);

-- Access happens only through server routes with the service role key.
alter table users enable row level security;
alter table reviews enable row level security;
alter table ai_summaries enable row level security;

-- Seed: 2 managers + 20 employees (fictional)
insert into users (name, email, role, title) values
  ('Meera Iyer',     'meera.iyer@crystal.demo',     'manager',  'Operations Manager'),
  ('Rahul Khanna',   'rahul.khanna@crystal.demo',   'manager',  'Logistics Manager'),
  ('Aarav Sharma',   'aarav.sharma@crystal.demo',   'employee', 'Warehouse Supervisor'),
  ('Diya Patel',     'diya.patel@crystal.demo',     'employee', 'Cold Chain Analyst'),
  ('Kabir Singh',    'kabir.singh@crystal.demo',    'employee', 'Fleet Coordinator'),
  ('Ananya Das',     'ananya.das@crystal.demo',     'employee', 'Quality Inspector'),
  ('Vihaan Mehta',   'vihaan.mehta@crystal.demo',   'employee', 'Dispatch Executive'),
  ('Ishita Roy',     'ishita.roy@crystal.demo',     'employee', 'Inventory Executive'),
  ('Arjun Nair',     'arjun.nair@crystal.demo',     'employee', 'Route Planner'),
  ('Saanvi Gupta',   'saanvi.gupta@crystal.demo',   'employee', 'Customer Support Lead'),
  ('Reyansh Joshi',  'reyansh.joshi@crystal.demo',  'employee', 'Maintenance Technician'),
  ('Myra Kapoor',    'myra.kapoor@crystal.demo',    'employee', 'Compliance Officer'),
  ('Advait Verma',   'advait.verma@crystal.demo',   'employee', 'Warehouse Associate'),
  ('Kiara Bose',     'kiara.bose@crystal.demo',     'employee', 'Procurement Executive'),
  ('Ayaan Malhotra', 'ayaan.malhotra@crystal.demo', 'employee', 'Temperature Monitoring Specialist'),
  ('Navya Reddy',    'navya.reddy@crystal.demo',    'employee', 'Billing Executive'),
  ('Dev Chatterjee', 'dev.chatterjee@crystal.demo', 'employee', 'Loading Supervisor'),
  ('Tara Menon',     'tara.menon@crystal.demo',     'employee', 'Vendor Coordinator'),
  ('Rohan Bhatt',    'rohan.bhatt@crystal.demo',    'employee', 'Safety Officer'),
  ('Pari Saxena',    'pari.saxena@crystal.demo',    'employee', 'Data Entry Operator'),
  ('Yash Agarwal',   'yash.agarwal@crystal.demo',   'employee', 'Last-mile Coordinator'),
  ('Zoya Khan',      'zoya.khan@crystal.demo',      'employee', 'HR Executive')
on conflict (email) do nothing;
