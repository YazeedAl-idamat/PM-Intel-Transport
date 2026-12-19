create function private.trip_availability() returns table(trip_id uuid, available integer)
language sql stable security definer set search_path = '' as $$
 select t.id, greatest(0,b.capacity - count(r.id)::integer)
 from public.trips t join public.buses b on b.id=t.bus_id
 left join public.reservations r on r.trip_id=t.id and r.status='confirmed'
 where auth.uid() is not null and t.status in ('planned','active')
 group by t.id,b.capacity
$$;
revoke all on function private.trip_availability() from public,anon;
grant execute on function private.trip_availability() to authenticated;
create function public.trip_availability() returns table(trip_id uuid, available integer)
language sql stable security invoker set search_path = '' as $$
 select * from private.trip_availability()
$$;
revoke all on function public.trip_availability() from public,anon;
grant execute on function public.trip_availability() to authenticated;
