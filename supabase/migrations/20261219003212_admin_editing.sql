create or replace function private.reserve_seat(trip_id uuid, boarding_stop_id uuid) returns public.reservations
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
 select capacity into cap from public.buses where id=trip.bus_id for share;
 if (select count(*) from public.reservations r where r.trip_id=$1 and r.status='confirmed') >= cap then
  raise sqlstate '23505' using message='Trip is full';
 end if;
 insert into public.reservations(trip_id,student_id,boarding_stop_id)
 values($1,auth.uid(),$2) returning * into result;
 return result;
end $$;

create function private.guard_bus_capacity() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 if new.capacity < old.capacity and exists (
  select 1 from public.trips t join public.reservations r on r.trip_id=t.id
  where t.bus_id=old.id and t.status in ('planned','active') and r.status='confirmed'
  group by t.id having count(*) > new.capacity
 ) then
  raise sqlstate '23514' using message='Capacity is below confirmed reservations';
 end if;
 return new;
end $$;
revoke all on function private.guard_bus_capacity() from public;
create trigger guard_bus_capacity before update of capacity on public.buses
for each row execute function private.guard_bus_capacity();

grant update on public.buses,public.stops,public.routes to authenticated;
create policy admin_update_buses on public.buses for update to authenticated
 using(private.is_admin()) with check(private.is_admin());
create policy admin_update_stops on public.stops for update to authenticated
 using(private.is_admin()) with check(private.is_admin());
create policy admin_update_routes on public.routes for update to authenticated
 using(private.is_admin()) with check(private.is_admin());
