create function private.validate_trip_driver() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 if new.driver_id is not null and not exists(
  select 1 from public.profiles where id=new.driver_id and role='driver'
 ) then
  raise sqlstate '23514' using message='Assigned user must be a driver';
 end if;
 return new;
end $$;
revoke all on function private.validate_trip_driver() from public;
create trigger validate_trip_driver before insert or update of driver_id on public.trips
for each row execute function private.validate_trip_driver();
grant update(status,driver_id,departure_at) on public.trips to authenticated;
create policy admin_update_trips on public.trips for update to authenticated
 using(private.is_admin()) with check(private.is_admin());
