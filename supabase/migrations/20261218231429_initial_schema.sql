create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 role text not null default 'student' check (role in ('student','driver','admin'))
);
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 insert into public.profiles(id) values(new.id);
 return new;
end $$;
revoke all on function private.handle_new_user() from public;
create trigger on_auth_user_created after insert on auth.users
for each row execute function private.handle_new_user();

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

create table public.buses (
 id uuid primary key default gen_random_uuid(),
 bus_number text not null unique,
 capacity integer not null check (capacity between 1 and 200)
);
create table public.stops (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 latitude double precision check (latitude between -90 and 90),
 longitude double precision check (longitude between -180 and 180)
);
create table public.routes (
 id uuid primary key default gen_random_uuid(),
 name text not null unique
);
create table public.route_stops (
 route_id uuid not null references public.routes(id) on delete cascade,
 stop_id uuid not null references public.stops(id),
 stop_order integer not null check (stop_order >= 0),
 primary key(route_id,stop_id), unique(route_id,stop_order)
);
create table public.trips (
 id uuid primary key default gen_random_uuid(),
 route_id uuid not null references public.routes(id),
 bus_id uuid not null references public.buses(id),
 driver_id uuid references public.profiles(id),
 departure_at timestamptz not null,
 status text not null default 'planned' check(status in ('planned','active','completed','cancelled'))
);
create table public.reservations (
 id uuid primary key default gen_random_uuid(),
 trip_id uuid not null references public.trips(id),
 student_id uuid not null references public.profiles(id),
 boarding_stop_id uuid not null references public.stops(id),
 status text not null default 'confirmed' check(status in ('confirmed','cancelled')),
 created_at timestamptz not null default now()
);
create unique index one_confirmed_reservation on public.reservations(trip_id,student_id) where status = 'confirmed';
create index reservations_trip_status on public.reservations(trip_id,status);
create index reservations_student on public.reservations(student_id);
create index trips_driver on public.trips(driver_id);
create table public.gps_locations (
 id uuid primary key default gen_random_uuid(),
 trip_id uuid not null references public.trips(id),
 latitude double precision not null check(latitude between -90 and 90),
 longitude double precision not null check(longitude between -180 and 180),
 recorded_at timestamptz not null,
 received_at timestamptz not null default now()
);
create index gps_trip_time on public.gps_locations(trip_id,recorded_at desc);

alter table public.profiles enable row level security;
alter table public.buses enable row level security;
alter table public.stops enable row level security;
alter table public.routes enable row level security;
alter table public.route_stops enable row level security;
alter table public.trips enable row level security;
alter table public.reservations enable row level security;
alter table public.gps_locations enable row level security;

revoke all on public.profiles,public.buses,public.stops,public.routes,public.route_stops,
 public.trips,public.reservations,public.gps_locations from anon,authenticated;
grant select on public.profiles,public.buses,public.stops,public.routes,public.route_stops,
 public.trips,public.reservations,public.gps_locations to authenticated;
grant insert on public.buses,public.stops,public.trips to authenticated;
create policy own_profile on public.profiles for select to authenticated
 using(id = auth.uid() or private.is_admin());
create policy read_buses on public.buses for select to authenticated using(true);
create policy read_stops on public.stops for select to authenticated using(true);
create policy read_routes on public.routes for select to authenticated using(true);
create policy read_route_stops on public.route_stops for select to authenticated using(true);
create policy read_trips on public.trips for select to authenticated using(true);
create policy read_locations on public.gps_locations for select to authenticated using(true);
create policy read_own_reservations on public.reservations for select to authenticated
 using(student_id = auth.uid() or private.is_admin());
create policy admin_buses on public.buses for insert to authenticated with check(private.is_admin());
create policy admin_stops on public.stops for insert to authenticated with check(private.is_admin());
create policy admin_trips on public.trips for insert to authenticated with check(private.is_admin());

create function public.reserve_seat(trip_id uuid, boarding_stop_id uuid) returns public.reservations
language plpgsql security definer set search_path = '' as $$
declare trip public.trips; cap integer; result public.reservations;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and role='student') then
  raise sqlstate '42501' using message='Student authentication required';
 end if;
 select * into trip from public.trips where id=$1 for update;
 if not found or trip.status not in ('planned','active') then
  raise sqlstate '22023' using message='Trip unavailable';
 end if;
 if not exists(select 1 from public.route_stops rs where rs.route_id=trip.route_id and rs.stop_id=$2
   and rs.stop_order < (select max(s.stop_order) from public.route_stops s where s.route_id=trip.route_id)) then
  raise sqlstate '22023' using message='Invalid boarding stop';
 end if;
 select capacity into cap from public.buses where id=trip.bus_id;
 if (select count(*) from public.reservations r where r.trip_id=$1 and r.status='confirmed') >= cap then
  raise sqlstate '23505' using message='Trip is full';
 end if;
 insert into public.reservations(trip_id,student_id,boarding_stop_id)
 values($1,auth.uid(),$2) returning * into result;
 return result;
end $$;

create function public.cancel_reservation(reservation_id uuid) returns public.reservations
language plpgsql security definer set search_path = '' as $$
declare result public.reservations;
begin
 update public.reservations set status='cancelled'
 where id=$1 and student_id=auth.uid() and status='confirmed' returning * into result;
 if not found then raise sqlstate '42501' using message='Reservation unavailable'; end if;
 return result;
end $$;

create function public.record_location(trip_id uuid, latitude double precision, longitude double precision,
 recorded_at timestamptz) returns public.gps_locations
language plpgsql security definer set search_path = '' as $$
declare result public.gps_locations;
begin
 if auth.uid() is null or not exists(select 1 from public.trips t join public.profiles p on p.id=t.driver_id
 where t.id=$1 and t.driver_id=auth.uid() and p.role='driver' and t.status='active') then
  raise sqlstate '42501' using message='Assigned active driver required';
 end if;
 insert into public.gps_locations(trip_id,latitude,longitude,recorded_at)
 values($1,$2,$3,$4) returning * into result;
 return result;
end $$;

create function public.create_route(name text, stop_ids uuid[]) returns public.routes
language plpgsql security definer set search_path = '' as $$
declare result public.routes;
begin
 if not private.is_admin() then raise sqlstate '42501' using message='Administrator required'; end if;
 if cardinality($2) < 2 or cardinality($2) <> (select count(distinct x) from unnest($2) x) then
  raise sqlstate '22023' using message='At least two distinct stops required';
 end if;
 insert into public.routes(name) values($1) returning * into result;
 insert into public.route_stops(route_id,stop_id,stop_order)
 select result.id,x,(ordinality-1)::integer from unnest($2) with ordinality as s(x,ordinality);
 return result;
end $$;

revoke all on function public.reserve_seat(uuid,uuid),public.cancel_reservation(uuid),
 public.record_location(uuid,double precision,double precision,timestamptz),public.create_route(text,uuid[]) from public,anon;
grant execute on function public.reserve_seat(uuid,uuid),public.cancel_reservation(uuid),
 public.record_location(uuid,double precision,double precision,timestamptz),public.create_route(text,uuid[]) to authenticated;
