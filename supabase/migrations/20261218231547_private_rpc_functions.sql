alter function public.reserve_seat(uuid,uuid) set schema private;
alter function public.cancel_reservation(uuid) set schema private;
alter function public.record_location(uuid,double precision,double precision,timestamptz) set schema private;
alter function public.create_route(text,uuid[]) set schema private;

create function public.reserve_seat(trip_id uuid, boarding_stop_id uuid) returns public.reservations
language sql security invoker set search_path = '' as $$ select private.reserve_seat($1,$2) $$;
create function public.cancel_reservation(reservation_id uuid) returns public.reservations
language sql security invoker set search_path = '' as $$ select private.cancel_reservation($1) $$;
create function public.record_location(trip_id uuid, latitude double precision, longitude double precision,
 recorded_at timestamptz) returns public.gps_locations
language sql security invoker set search_path = '' as $$ select private.record_location($1,$2,$3,$4) $$;
create function public.create_route(name text, stop_ids uuid[]) returns public.routes
language sql security invoker set search_path = '' as $$ select private.create_route($1,$2) $$;

revoke all on function public.reserve_seat(uuid,uuid),public.cancel_reservation(uuid),
 public.record_location(uuid,double precision,double precision,timestamptz),public.create_route(text,uuid[]) from public,anon;
grant execute on function public.reserve_seat(uuid,uuid),public.cancel_reservation(uuid),
 public.record_location(uuid,double precision,double precision,timestamptz),public.create_route(text,uuid[]) to authenticated;
